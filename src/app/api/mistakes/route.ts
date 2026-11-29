import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const MISTAKES_FILE = path.join(DATA_DIR, 'user_mistakes.json');

function getLocalMistakes(): any[] {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(MISTAKES_FILE)) {
      return JSON.parse(fs.readFileSync(MISTAKES_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('Error reading local mistakes:', e);
  }
  return [];
}

function saveLocalMistakes(data: any[]) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(MISTAKES_FILE, JSON.stringify(data.slice(0, 5000), null, 2), 'utf8');
  } catch (e) {
    console.error('Error saving local mistakes:', e);
  }
}

function getSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (supabaseUrl && serviceRoleKey) {
    return createClient(supabaseUrl, serviceRoleKey);
  }
  return null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId') || 'student-guest';
  const subject = searchParams.get('subject');
  const status = searchParams.get('status'); // 'all' | 'pending' | 'mastered'

  const supabase = getSupabaseClient();
  let mistakesList: any[] = [];
  let isFromSupabase = false;

  // 1. Try Supabase mistakes table joined with questions
  if (supabase) {
    try {
      const { data: dbMistakes, error: mError } = await supabase
        .from('mistakes')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });

      if (!mError && Array.isArray(dbMistakes) && dbMistakes.length > 0) {
        const qIds = dbMistakes.map(m => m.question_id);
        const { data: qData, error: qError } = await supabase
          .from('questions')
          .select('*')
          .in('id', qIds);

        const questionMap = new Map<string, any>();
        if (!qError && Array.isArray(qData)) {
          qData.forEach(q => questionMap.set(q.id, q));
        }

        mistakesList = dbMistakes.map(m => {
          const q = questionMap.get(m.question_id);
          return {
            id: m.id,
            user_id: m.user_id,
            question_id: m.question_id,
            selected_option: m.selected_option,
            source: m.source || 'practice',
            wrong_count: m.wrong_count || 1,
            is_resolved: Boolean(m.is_resolved),
            is_mastered: Boolean(m.is_resolved),
            subject: q?.subject || 'Physics',
            chapter: q?.chapter || 'General',
            question_snapshot: q || null,
            updated_at: m.updated_at || new Date().toISOString(),
            created_at: m.created_at || m.updated_at || new Date().toISOString(),
          };
        });

        isFromSupabase = true;
      }
    } catch (dbErr) {
      console.warn('Supabase mistakes GET error:', dbErr);
    }
  }

  // 2. Fallback to local cache if Supabase has no data yet
  if (!isFromSupabase || mistakesList.length === 0) {
    const local = getLocalMistakes().filter(m => !userId || m.user_id === userId);
    if (local.length > 0) {
      mistakesList = local.map(m => ({
        ...m,
        is_resolved: Boolean(m.is_mastered || m.is_resolved),
      }));
    }
  }

  // Filter by subject
  if (subject && subject !== 'All') {
    mistakesList = mistakesList.filter(m => m.subject === subject || m.question_snapshot?.subject === subject);
  }

  // Filter by status
  if (status === 'pending') {
    mistakesList = mistakesList.filter(m => !m.is_resolved);
  } else if (status === 'mastered') {
    mistakesList = mistakesList.filter(m => m.is_resolved);
  }

  const totalMistakes = mistakesList.length;
  const masteredCount = mistakesList.filter(m => m.is_resolved).length;
  const pendingCount = totalMistakes - masteredCount;

  return NextResponse.json({
    success: true,
    mistakes: mistakesList,
    stats: {
      totalMistakes,
      masteredCount,
      pendingCount,
    },
  });
}

// Upsert Mistake or Update Status (e.g. Mark as Mastered)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      userId = 'student-guest',
      questionId,
      question,
      selectedOption,
      source = 'practice',
      isReattempt = false,
      isResolved = false,
    } = body;

    if (!questionId) {
      return NextResponse.json({ success: false, error: 'Missing questionId' }, { status: 400 });
    }

    const supabase = getSupabaseClient();
    const localMistakes = getLocalMistakes();
    const existingIndex = localMistakes.findIndex(m => m.user_id === userId && m.question_id === questionId);

    const isCorrect = selectedOption !== undefined && question?.correct_option !== undefined
      ? selectedOption === question.correct_option
      : false;

    const shouldResolve = isResolved || (isReattempt && isCorrect);

    // 1. Persist to Supabase mistakes table
    if (supabase) {
      try {
        const { data: existing, error: checkErr } = await supabase
          .from('mistakes')
          .select('*')
          .eq('user_id', userId)
          .eq('question_id', questionId)
          .maybeSingle();

        if (existing && !checkErr) {
          // Update existing
          const newWrongCount = shouldResolve ? existing.wrong_count : (existing.wrong_count || 1) + 1;
          await supabase
            .from('mistakes')
            .update({
              selected_option: selectedOption !== undefined ? String(selectedOption) : existing.selected_option,
              wrong_count: newWrongCount,
              is_resolved: shouldResolve,
              updated_at: new Date().toISOString(),
            })
            .eq('id', existing.id);
        } else {
          // Insert new row
          await supabase.from('mistakes').insert({
            user_id: userId,
            question_id: questionId,
            selected_option: selectedOption !== undefined ? String(selectedOption) : null,
            source,
            wrong_count: 1,
            is_resolved: shouldResolve,
            updated_at: new Date().toISOString(),
          });
        }
      } catch (dbErr) {
        console.warn('Supabase mistake upsert warning:', dbErr);
      }
    }

    // 2. Keep local JSON fallback in sync
    if (existingIndex >= 0) {
      const m = localMistakes[existingIndex];
      if (shouldResolve) {
        m.is_mastered = true;
        m.is_resolved = true;
      } else {
        m.wrong_count = (m.wrong_count || 1) + 1;
        m.is_mastered = false;
        m.is_resolved = false;
      }
      m.selected_option = selectedOption !== undefined ? String(selectedOption) : m.selected_option;
      m.last_attempted_at = new Date().toISOString();
      m.updated_at = new Date().toISOString();
      localMistakes[existingIndex] = m;
      saveLocalMistakes(localMistakes);

      return NextResponse.json({ success: true, mistake: m, isCorrect });
    } else {
      const newEntry = {
        id: 'mstk-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
        user_id: userId,
        question_id: questionId,
        subject: question?.subject || 'Physics',
        chapter: question?.chapter || 'General',
        question_snapshot: question,
        selected_option: selectedOption !== undefined ? String(selectedOption) : null,
        source,
        wrong_count: 1,
        is_mastered: shouldResolve,
        is_resolved: shouldResolve,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        last_attempted_at: new Date().toISOString(),
      };
      localMistakes.unshift(newEntry);
      saveLocalMistakes(localMistakes);

      return NextResponse.json({ success: true, mistake: newEntry, isCorrect });
    }
  } catch (error: any) {
    console.error('Mistake POST error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// Remove Mistake from Notebook
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const questionId = searchParams.get('questionId');
    const userId = searchParams.get('userId') || 'student-guest';

    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        let query = supabase.from('mistakes').delete().eq('user_id', userId);
        if (id) query = query.eq('id', id);
        if (questionId) query = query.eq('question_id', questionId);
        await query;
      } catch (dbErr) {
        console.warn('Supabase mistake delete warning:', dbErr);
      }
    }

    let mistakes = getLocalMistakes();
    mistakes = mistakes.filter(m => {
      if (m.user_id !== userId) return true;
      if (id && m.id === id) return false;
      if (questionId && m.question_id === questionId) return false;
      return true;
    });

    saveLocalMistakes(mistakes);
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
