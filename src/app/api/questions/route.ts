import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// Helper to clean bracket prefixes like [Rotational Motion • Q123]
function cleanQuestion(q: any) {
  if (!q || !q.question_text) return q;
  return {
    ...q,
    question_text: q.question_text.replace(/^(\*\*\[.*?\]\*\*|\*\*\[.*?\]|\[.*?\])\s*/, '').trim(),
  };
}

// In-memory deduplicator for safe API output
function deduplicateList(items: any[]): any[] {
  const seen = new Set<string>();
  const out = [];
  for (const item of items) {
    if (!item || !item.question_text) continue;
    const cleaned = cleanQuestion(item);
    const norm = cleaned.question_text.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    out.push(cleaned);
  }
  return out;
}

// Helper to get local questions fallback
function getLocalQuestions(): any[] {
  try {
    const jsonPath = path.join(process.cwd(), 'data', 'seed_questions_all.json');
    if (fs.existsSync(jsonPath)) {
      return JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    }
  } catch (e) {
    console.error('Error reading local seed questions:', e);
  }
  return [];
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const subject = searchParams.get('subject');
  const chapter = searchParams.get('chapter');
  const difficulty = searchParams.get('difficulty');
  const is_pyq = searchParams.get('is_pyq');
  const mode_type = searchParams.get('mode_type');
  const exclude_story = searchParams.get('exclude_story');
  const page = parseInt(searchParams.get('page') || '1', 10);
  const pageSize = parseInt(searchParams.get('pageSize') || '50', 10);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // ACTION: Fetch Distinct Chapters by Subject
  if (action === 'chapters') {
    if (supabaseUrl && serviceRoleKey) {
      try {
        const supabase = createClient(supabaseUrl, serviceRoleKey);
        let q = supabase.from('questions').select('chapter, subject');
        if (subject && subject !== 'All') {
          q = q.eq('subject', subject);
        }
        const { data, error } = await q;
        if (!error && data && data.length > 0) {
          const chapters = Array.from(new Set(data.map(d => d.chapter))).filter(Boolean).sort();
          return NextResponse.json({ success: true, chapters: ['All Chapters', ...chapters] });
        }
      } catch (e) {
        console.warn('Supabase distinct chapter query failed, using fallback:', e);
      }
    }

    // Fallback chapters from local dataset
    const local = getLocalQuestions();
    const filtered = (subject && subject !== 'All') ? local.filter(q => q.subject === subject) : local;
    const chapters = Array.from(new Set(filtered.map(q => q.chapter))).filter(Boolean).sort();
    return NextResponse.json({ success: true, chapters: ['All Chapters', ...chapters] });
  }

  // STANDARD: Fetch Questions with Filters
  if (supabaseUrl && serviceRoleKey) {
    try {
      const supabase = createClient(supabaseUrl, serviceRoleKey);
      let query = supabase.from('questions').select('*', { count: 'exact' });

      if (subject && subject !== 'All') {
        query = query.eq('subject', subject);
      }
      if (chapter && chapter !== 'All Chapters') {
        query = query.eq('chapter', chapter);
      }
      if (difficulty && difficulty !== 'All') {
        query = query.eq('difficulty', difficulty);
      }
      if (is_pyq === 'true') {
        query = query.eq('is_pyq', true);
      }
      if (mode_type && mode_type !== 'all') {
        query = query.eq('mode_type', mode_type);
      }
      if (exclude_story === 'true' && subject !== 'Botany' && subject !== 'Zoology') {
        query = query.neq('mode_type', 'story_based');
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, count, error } = await query
        .order('id', { ascending: true })
        .range(from, to);

      if (!error && data && data.length > 0) {
        const cleanData = deduplicateList(data);
        return NextResponse.json({
          success: true,
          questions: cleanData,
          totalCount: count || cleanData.length,
          page,
          totalPages: Math.ceil((count || cleanData.length) / pageSize),
        });
      }
    } catch (e) {
      console.warn('Supabase question query failed, falling back to local dataset:', e);
    }
  }

  // Fallback to local 1,800 question database
  let list = getLocalQuestions();
  if (subject && subject !== 'All') {
    list = list.filter(q => q.subject === subject);
  }
  if (chapter && chapter !== 'All Chapters') {
    list = list.filter(q => q.chapter === chapter);
  }
  if (difficulty && difficulty !== 'All') {
    list = list.filter(q => q.difficulty === difficulty);
  }
  if (is_pyq === 'true') {
    list = list.filter(q => q.is_pyq === true);
  }
  if (mode_type && mode_type !== 'all') {
    list = list.filter(q => q.mode_type === mode_type);
  }
  if (exclude_story === 'true') {
    list = list.filter(q => q.mode_type !== 'story_based');
  }

  const totalCount = list.length;
  const from = (page - 1) * pageSize;
  const paginated = list.slice(from, from + pageSize);

  return NextResponse.json({
    success: true,
    questions: paginated,
    totalCount,
    page,
    totalPages: Math.ceil(totalCount / pageSize) || 1,
  });
}
