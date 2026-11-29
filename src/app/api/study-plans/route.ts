import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { StudyPlan, StudyPlanSubject } from '@/types/database';

const DATA_DIR = path.join(process.cwd(), 'data');
const STUDY_PLANS_FILE = path.join(DATA_DIR, 'study_plans.json');

function getLocalPlans(): StudyPlan[] {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(STUDY_PLANS_FILE)) {
      return JSON.parse(fs.readFileSync(STUDY_PLANS_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('Error reading local study plans:', e);
  }
  return [];
}

function saveLocalPlans(data: StudyPlan[]) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STUDY_PLANS_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    console.error('Error saving local study plans:', e);
  }
}

function getSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !serviceRoleKey) return null;
  return createClient(supabaseUrl, serviceRoleKey);
}

// GET: Fetch study plans for a user
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  const dateFilter = searchParams.get('date'); // 'today', YYYY-MM-DD, or 'all'

  if (!userId) {
    return NextResponse.json({ success: false, error: 'User ID is required' }, { status: 400 });
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const supabase = getSupabase();

  if (supabase) {
    try {
      let query = supabase
        .from('study_plans')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (dateFilter && dateFilter !== 'all') {
        const targetDate = dateFilter === 'today' ? todayStr : dateFilter;
        query = query.eq('plan_date', targetDate);
      }

      const { data, error } = await query;
      if (!error && Array.isArray(data)) {
        return NextResponse.json({ success: true, plans: data });
      }
    } catch (err) {
      console.warn('Supabase study_plans query error, falling back to local storage:', err);
    }
  }

  // Fallback to local storage
  const all = getLocalPlans();
  let userPlans = all.filter(p => p.user_id === userId);

  if (dateFilter && dateFilter !== 'all') {
    const targetDate = dateFilter === 'today' ? todayStr : dateFilter;
    userPlans = userPlans.filter(p => p.plan_date === targetDate);
  }

  userPlans.sort((a, b) => new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime());

  return NextResponse.json({ success: true, plans: userPlans });
}

// POST: Create a new study plan
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { user_id, title, subject = 'General', target_time, plan_date } = body;

    if (!user_id || !title || !title.trim()) {
      return NextResponse.json({ success: false, error: 'User ID and Title are required' }, { status: 400 });
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const newPlan: StudyPlan = {
      id: crypto.randomUUID(),
      user_id,
      title: title.trim(),
      subject: (['Physics', 'Chemistry', 'Botany', 'Zoology', 'General'].includes(subject) ? subject : 'General') as StudyPlanSubject,
      target_time: target_time?.trim() || null,
      plan_date: plan_date || todayStr,
      is_completed: false,
      created_at: new Date().toISOString(),
    };

    const supabase = getSupabase();
    if (supabase) {
      try {
        const { data, error } = await supabase.from('study_plans').insert([newPlan]).select().single();
        if (!error && data) {
          // Also persist to local for redundancy
          const local = getLocalPlans();
          local.unshift(data);
          saveLocalPlans(local);
          return NextResponse.json({ success: true, plan: data });
        }
      } catch (err) {
        console.warn('Supabase study_plans insert error, saving locally:', err);
      }
    }

    // Save locally
    const local = getLocalPlans();
    local.unshift(newPlan);
    saveLocalPlans(local);

    return NextResponse.json({ success: true, plan: newPlan });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error?.message || 'Server error' }, { status: 500 });
  }
}

// PUT: Update an existing study plan (e.g. toggle complete, edit title/subject/time)
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, user_id, title, subject, target_time, plan_date, is_completed } = body;

    if (!id || !user_id) {
      return NextResponse.json({ success: false, error: 'ID and User ID are required' }, { status: 400 });
    }

    const updates: Partial<StudyPlan> = {};
    if (title !== undefined) updates.title = title.trim();
    if (subject !== undefined) updates.subject = subject as StudyPlanSubject;
    if (target_time !== undefined) updates.target_time = target_time ? target_time.trim() : null;
    if (plan_date !== undefined) updates.plan_date = plan_date;
    if (is_completed !== undefined) updates.is_completed = Boolean(is_completed);

    const supabase = getSupabase();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('study_plans')
          .update(updates)
          .eq('id', id)
          .eq('user_id', user_id)
          .select()
          .single();

        if (!error && data) {
          const local = getLocalPlans();
          const idx = local.findIndex(p => p.id === id);
          if (idx !== -1) {
            local[idx] = { ...local[idx], ...data };
            saveLocalPlans(local);
          }
          return NextResponse.json({ success: true, plan: data });
        }
      } catch (err) {
        console.warn('Supabase study_plans update error, updating locally:', err);
      }
    }

    // Update locally
    const local = getLocalPlans();
    const idx = local.findIndex(p => p.id === id && p.user_id === user_id);
    if (idx !== -1) {
      local[idx] = { ...local[idx], ...updates };
      saveLocalPlans(local);
      return NextResponse.json({ success: true, plan: local[idx] });
    }

    return NextResponse.json({ success: false, error: 'Study plan not found' }, { status: 404 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error?.message || 'Server error' }, { status: 500 });
  }
}

// DELETE: Delete a study plan
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const userId = searchParams.get('userId');

    if (!id || !userId) {
      return NextResponse.json({ success: false, error: 'ID and User ID are required' }, { status: 400 });
    }

    const supabase = getSupabase();
    if (supabase) {
      try {
        const { error } = await supabase
          .from('study_plans')
          .delete()
          .eq('id', id)
          .eq('user_id', userId);

        if (!error) {
          const local = getLocalPlans().filter(p => p.id !== id);
          saveLocalPlans(local);
          return NextResponse.json({ success: true });
        }
      } catch (err) {
        console.warn('Supabase study_plans delete error, deleting locally:', err);
      }
    }

    const local = getLocalPlans().filter(p => p.id !== id);
    saveLocalPlans(local);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error?.message || 'Server error' }, { status: 500 });
  }
}
