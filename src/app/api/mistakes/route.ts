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
    fs.writeFileSync(MISTAKES_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    console.error('Error saving local mistakes:', e);
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId') || 'student-guest';
  const subject = searchParams.get('subject');

  const all = getLocalMistakes();
  let userMistakes = all.filter(m => !userId || m.user_id === userId);

  if (subject && subject !== 'All') {
    userMistakes = userMistakes.filter(m => m.subject === subject);
  }

  const totalMistakes = userMistakes.length;
  const masteredCount = userMistakes.filter(m => m.is_mastered).length;
  const pendingCount = totalMistakes - masteredCount;

  return NextResponse.json({
    success: true,
    mistakes: userMistakes,
    stats: {
      totalMistakes,
      masteredCount,
      pendingCount,
    },
  });
}

// Re-Attempt / Upsert Mistake
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      userId = 'student-guest',
      questionId,
      question,
      selectedOption,
      isReattempt = false,
    } = body;

    if (!questionId) {
      return NextResponse.json({ success: false, error: 'Missing questionId' }, { status: 400 });
    }

    const mistakes = getLocalMistakes();
    let existingIndex = mistakes.findIndex(m => m.user_id === userId && m.question_id === questionId);

    const isCorrect = selectedOption !== undefined && question?.correct_option !== undefined
      ? selectedOption === question.correct_option
      : false;

    if (existingIndex >= 0) {
      // Update existing record
      const m = mistakes[existingIndex];
      if (isReattempt) {
        if (isCorrect) {
          m.correct_reattempts_count = (m.correct_reattempts_count || 0) + 1;
          if (m.correct_reattempts_count >= 2) {
            m.is_mastered = true;
          }
        } else {
          m.wrong_count = (m.wrong_count || 1) + 1;
          m.correct_reattempts_count = 0; // reset consecutive streak
          m.is_mastered = false;
        }
      } else {
        // Logged from fresh incorrect attempt
        m.wrong_count = (m.wrong_count || 1) + 1;
      }
      m.last_attempted_at = new Date().toISOString();
      mistakes[existingIndex] = m;
      saveLocalMistakes(mistakes);

      return NextResponse.json({ success: true, mistake: m, isCorrect });
    } else {
      // New mistake entry
      const newEntry = {
        id: 'mstk-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
        user_id: userId,
        question_id: questionId,
        subject: question?.subject || 'Physics',
        chapter: question?.chapter || 'General',
        question_snapshot: question,
        wrong_count: 1,
        correct_reattempts_count: 0,
        is_mastered: false,
        created_at: new Date().toISOString(),
        last_attempted_at: new Date().toISOString(),
      };
      mistakes.unshift(newEntry);
      saveLocalMistakes(mistakes);

      return NextResponse.json({ success: true, mistake: newEntry, isCorrect: false });
    }
  } catch (error: any) {
    console.error('Mistake POST error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// Remove from Mistake Notebook
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const questionId = searchParams.get('questionId');
    const userId = searchParams.get('userId') || 'student-guest';

    let mistakes = getLocalMistakes();
    mistakes = mistakes.filter(m => {
      if (id) return m.id !== id;
      if (questionId) return !(m.question_id === questionId && m.user_id === userId);
      return true;
    });

    saveLocalMistakes(mistakes);
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
