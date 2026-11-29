import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const BOOKMARKS_FILE = path.join(DATA_DIR, 'user_bookmarks.json');

function getLocalBookmarks(): any[] {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(BOOKMARKS_FILE)) {
      return JSON.parse(fs.readFileSync(BOOKMARKS_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('Error reading bookmarks:', e);
  }
  return [];
}

function saveLocalBookmarks(data: any[]) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(BOOKMARKS_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    console.error('Error saving bookmarks:', e);
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId') || 'student-guest';
  const subject = searchParams.get('subject');

  const all = getLocalBookmarks();
  let userBookmarks = all.filter(b => !userId || b.user_id === userId);

  if (subject && subject !== 'All') {
    userBookmarks = userBookmarks.filter(b => b.subject === subject);
  }

  return NextResponse.json({
    success: true,
    bookmarks: userBookmarks,
    totalCount: userBookmarks.length,
  });
}

// Toggle Bookmark
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      userId = 'student-guest',
      questionId,
      question,
    } = body;

    if (!questionId) {
      return NextResponse.json({ success: false, error: 'Missing questionId' }, { status: 400 });
    }

    const bookmarks = getLocalBookmarks();
    const existingIndex = bookmarks.findIndex(b => b.user_id === userId && b.question_id === questionId);

    if (existingIndex >= 0) {
      // Toggle off (remove)
      bookmarks.splice(existingIndex, 1);
      saveLocalBookmarks(bookmarks);
      return NextResponse.json({ success: true, isBookmarked: false });
    } else {
      // Toggle on (add)
      const newEntry = {
        id: 'bmk-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
        user_id: userId,
        question_id: questionId,
        subject: question?.subject || 'Physics',
        chapter: question?.chapter || 'General',
        question_snapshot: question,
        created_at: new Date().toISOString(),
      };
      bookmarks.unshift(newEntry);
      saveLocalBookmarks(bookmarks);
      return NextResponse.json({ success: true, isBookmarked: true, bookmark: newEntry });
    }
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
