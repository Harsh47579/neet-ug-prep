import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const ATTEMPTS_FILE = path.join(DATA_DIR, 'practice_attempts_history.json');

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
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (supabaseUrl && serviceRoleKey) {
      try {
        const supabase = createClient(supabaseUrl, serviceRoleKey);
        await supabase.from('practice_attempts').insert({
          user_id: userId,
          question_id: questionId,
          subject,
          chapter,
          selected_option: selectedOption,
          correct_option: correctOption,
          is_correct: Boolean(isCorrect),
          mode,
          time_spent_seconds: timeSpentSeconds,
        });
      } catch (dbErr) {
        // Table might not exist yet before migration, silently continue to local cache
      }
    }

    // 2. Persist to local JSON history
    const history = getLocalHistory();
    history.unshift(newRecord);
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

  // Read from local history
  const history = getLocalHistory().filter(h => !userId || h.user_id === userId);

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
