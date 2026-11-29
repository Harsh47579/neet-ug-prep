import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const ATTEMPTS_FILE = path.join(DATA_DIR, 'practice_attempts_history.json');
const MISTAKES_FILE = path.join(DATA_DIR, 'user_mistakes.json');

function getLocalHistory(): any[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(ATTEMPTS_FILE)) {
      return JSON.parse(fs.readFileSync(ATTEMPTS_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('Error reading local attempts history:', e);
  }
  return [];
}

function saveLocalHistory(records: any[]) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(ATTEMPTS_FILE, JSON.stringify(records.slice(0, 5000), null, 2), 'utf8');
  } catch (e) {
    console.error('Error saving local attempts history:', e);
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

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      userId,
      questionId,
      subject,
      chapter,
      selectedOption,
      correctOption,
      isCorrect,
      mode = 'practice',
      timeSpentSeconds = 0,
      questionSnapshot = null,
    } = body;

    if (!questionId || selectedOption === undefined) {
      return NextResponse.json({ success: false, error: 'Missing required question fields' }, { status: 400 });
    }

    const newRecord = {
      id: 'pa-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      user_id: userId || 'student-guest',
      question_id: questionId,
      subject: subject || 'Physics',
      chapter: chapter || 'General',
      selected_option: selectedOption,
      correct_option: correctOption,
      is_correct: Boolean(isCorrect),
      mode,
      time_spent_seconds: timeSpentSeconds,
      question_snapshot: questionSnapshot,
      created_at: new Date().toISOString(),
    };

    // 1. Try to persist to Supabase if table exists
    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        await supabase.from('practice_attempts').upsert({
          user_id: userId,
          question_id: String(questionId),
          subject: subject || 'Physics',
          chapter: chapter || 'General',
          selected_option: String(selectedOption),
          correct_option: correctOption,
          is_correct: Boolean(isCorrect),
          mode,
          time_spent_seconds: timeSpentSeconds,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id,question_id' });
      } catch (dbErr) {
        // Table might not exist yet before migration, silently continue to local cache
      }
    }

    // 2. Persist to local JSON history (deduplicated by user_id + question_id)
    const history = getLocalHistory();
    const existingIdx = history.findIndex(h => h.user_id === (userId || 'student-guest') && h.question_id === questionId);
    if (existingIdx >= 0) {
      history[existingIdx] = { ...history[existingIdx], ...newRecord, updated_at: new Date().toISOString() };
    } else {
      history.unshift(newRecord);
    }
    saveLocalHistory(history);

    // 3. Calculate updated user statistics
    const userAttempts = history.filter(h => h.user_id === (userId || 'student-guest'));
    const totalAttempted = userAttempts.length;
    const totalCorrect = userAttempts.filter(h => h.is_correct).length;
    const totalWrong = totalAttempted - totalCorrect;
    const netScore = (totalCorrect * 4) - (totalWrong * 1);
    const accuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100 * 10) / 10 : 0;

    return NextResponse.json({
      success: true,
      savedRecord: newRecord,
      stats: {
        totalAttempted,
        totalCorrect,
        totalWrong,
        netScore,
        accuracy,
      },
    });
  } catch (error: any) {
    console.error('Error saving practice attempt:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId') || 'student-guest';
  const subject = searchParams.get('subject');
  const chapter = searchParams.get('chapter');
  const questionIds = searchParams.get('questionIds');

  let history: any[] = [];
  const supabase = getSupabaseClient();

  // Try Supabase first if available
  if (supabase) {
    try {
      let query = supabase
        .from('practice_attempts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (subject && subject !== 'All') {
        query = query.eq('subject', subject);
      }
      if (chapter && chapter !== 'All Chapters') {
        query = query.eq('chapter', chapter);
      }
      if (questionIds) {
        const ids = questionIds.split(',').map(s => s.trim()).filter(Boolean);
        if (ids.length > 0) {
          query = query.in('question_id', ids);
        }
      }

      const { data, error } = await query;
      if (!error && Array.isArray(data) && data.length > 0) {
        history = data;
      }
    } catch (e) {
      // Fallback to local
    }
  }

  // If Supabase returned nothing or is not configured, read from local history
  if (history.length === 0) {
    const local = getLocalHistory().filter(h => !userId || h.user_id === userId);
    let filtered = local;

    if (subject && subject !== 'All') {
      filtered = filtered.filter(h => h.subject === subject);
    }
    if (chapter && chapter !== 'All Chapters') {
      filtered = filtered.filter(h => h.chapter === chapter);
    }
    if (questionIds) {
      const ids = new Set(questionIds.split(',').map(s => s.trim()).filter(Boolean));
      filtered = filtered.filter(h => ids.has(h.question_id));
    }
    history = filtered;
  }

  // If specific questionIds were queried, return matching attempts directly
  if (questionIds) {
    return NextResponse.json({
      success: true,
      attempts: history,
      count: history.length,
    });
  }

  // Otherwise calculate full stats for practice session/dashboard review
  const totalAttempted = history.length;
  const totalCorrect = history.filter(h => h.is_correct).length;
  const totalWrong = totalAttempted - totalCorrect;
  const netScore = (totalCorrect * 4) - (totalWrong * 1);
  const accuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100 * 10) / 10 : 0;

  const subjectBreakdown: Record<string, { attempted: number; correct: number }> = {
    Physics: { attempted: 0, correct: 0 },
    Chemistry: { attempted: 0, correct: 0 },
    Botany: { attempted: 0, correct: 0 },
    Zoology: { attempted: 0, correct: 0 },
  };

  history.forEach(h => {
    const s = h.subject;
    if (subjectBreakdown[s]) {
      subjectBreakdown[s].attempted++;
      if (h.is_correct) subjectBreakdown[s].correct++;
    }
  });

  return NextResponse.json({
    success: true,
    attempts: history.slice(0, 100), // latest 100 answered questions for review
    stats: {
      totalAttempted,
      totalCorrect,
      totalWrong,
      netScore,
      accuracy,
      subjectBreakdown,
    },
  });
}

// Reset Practice Progress: DELETE endpoint
export async function DELETE(request: Request) {
  try {
    let userId = '';
    let scope: 'filter' | 'all' = 'all';
    let subject = '';
    let chapter = '';

    // Handle JSON body or query parameters
    const { searchParams } = new URL(request.url);
    if (searchParams.get('userId')) {
      userId = searchParams.get('userId') || '';
      scope = (searchParams.get('scope') as 'filter' | 'all') || 'all';
      subject = searchParams.get('subject') || '';
      chapter = searchParams.get('chapter') || '';
    } else {
      try {
        const body = await request.json();
        userId = body.userId || '';
        scope = body.scope || 'all';
        subject = body.subject || '';
        chapter = body.chapter || '';
      } catch (e) {
        // body could be empty
      }
    }

    if (!userId) {
      return NextResponse.json({ success: false, error: 'Missing userId' }, { status: 400 });
    }

    // 1. Delete matching practice_attempts from Supabase (NEVER touching test_attempts / mock_attempts)
    const supabase = getSupabaseClient();
    let supabaseDeleted = false;

    if (supabase) {
      try {
        let query = supabase.from('practice_attempts').delete().eq('user_id', userId);

        if (scope === 'filter') {
          if (subject && subject !== 'All') {
            query = query.eq('subject', subject);
          }
          if (chapter && chapter !== 'All Chapters') {
            query = query.eq('chapter', chapter);
          }
        }

        const { error } = await query;
        if (!error) {
          supabaseDeleted = true;
        } else {
          console.warn('Supabase practice_attempts delete warning:', error);
        }
      } catch (dbErr) {
        console.warn('Supabase practice_attempts delete error:', dbErr);
      }
    }

    // 2. Clear matching records from local history
    const history = getLocalHistory();
    const remaining = history.filter(item => {
      if (item.user_id !== userId) return true;
      if (scope === 'all') return false; // wipe all practice records for this user
      if (scope === 'filter') {
        const matchSubject = !subject || subject === 'All' || item.subject === subject;
        const matchChapter = !chapter || chapter === 'All Chapters' || item.chapter === chapter;
        if (matchSubject && matchChapter) {
          return false; // remove
        }
      }
      return true;
    });
    saveLocalHistory(remaining);

    // 3. Clear matching mistakes from local user_mistakes.json if applicable
    try {
      if (fs.existsSync(MISTAKES_FILE)) {
        const mistakes = JSON.parse(fs.readFileSync(MISTAKES_FILE, 'utf8'));
        const keptMistakes = mistakes.filter((m: any) => {
          if (m.user_id !== userId) return true;
          if (scope === 'all') return false;
          if (scope === 'filter') {
            const matchSubject = !subject || subject === 'All' || m.subject === subject;
            const matchChapter = !chapter || chapter === 'All Chapters' || m.chapter === chapter;
            if (matchSubject && matchChapter) return false;
          }
          return true;
        });
        fs.writeFileSync(MISTAKES_FILE, JSON.stringify(keptMistakes, null, 2), 'utf8');
      }
    } catch (e) {
      console.warn('Error clearing mistakes during reset:', e);
    }

    // 4. Calculate fresh user stats
    const userRemaining = remaining.filter(h => h.user_id === userId);
    const totalAttempted = userRemaining.length;
    const totalCorrect = userRemaining.filter(h => h.is_correct).length;
    const totalWrong = totalAttempted - totalCorrect;
    const netScore = (totalCorrect * 4) - (totalWrong * 1);
    const accuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100 * 10) / 10 : 0;

    return NextResponse.json({
      success: true,
      scope,
      message: scope === 'all'
        ? 'All practice attempts have been reset successfully.'
        : `Practice attempts for ${chapter && chapter !== 'All Chapters' ? chapter : subject || 'selected filter'} have been reset.`,
      supabaseDeleted,
      stats: {
        totalAttempted,
        totalCorrect,
        totalWrong,
        netScore,
        accuracy,
      },
    });
  } catch (error: any) {
    console.error('Error resetting practice attempts:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
