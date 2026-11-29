import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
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
    fs.writeFileSync(BOOKMARKS_FILE, JSON.stringify(data.slice(0, 5000), null, 2), 'utf8');
  } catch (e) {
    console.error('Error saving bookmarks:', e);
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

  const supabase = getSupabaseClient();
  let bookmarksList: any[] = [];
  let isFromSupabase = false;

  // 1. Try fetching from Supabase bookmarks table joined with questions
  if (supabase) {
    try {
      const { data: dbBookmarks, error: bError } = await supabase
        .from('bookmarks')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (!bError && Array.isArray(dbBookmarks) && dbBookmarks.length > 0) {
        const qIds = dbBookmarks.map(b => b.question_id);
        const { data: qData, error: qError } = await supabase
          .from('questions')
          .select('*')
          .in('id', qIds);

        const questionMap = new Map<string, any>();
        if (!qError && Array.isArray(qData)) {
          qData.forEach(q => questionMap.set(q.id, q));
        }

        bookmarksList = dbBookmarks.map(b => {
          const q = questionMap.get(b.question_id);
          return {
            id: b.id,
            user_id: b.user_id,
            question_id: b.question_id,
            subject: q?.subject || 'Physics',
            chapter: q?.chapter || 'General',
            question_snapshot: q || null,
            created_at: b.created_at,
          };
        });

        isFromSupabase = true;
      }
    } catch (dbErr) {
      console.warn('Supabase bookmarks GET error:', dbErr);
    }
  }

  // 2. Fallback to local cache if Supabase returned no rows or is pending migration
  if (!isFromSupabase || bookmarksList.length === 0) {
    const local = getLocalBookmarks().filter(b => !userId || b.user_id === userId);
    if (local.length > 0) {
      bookmarksList = local;
    }
  }

  // Filter by subject if requested
  if (subject && subject !== 'All') {
    bookmarksList = bookmarksList.filter(b => b.subject === subject || b.question_snapshot?.subject === subject);
  }

  const bookmarkedQuestionIds = bookmarksList.map(b => b.question_id);

  return NextResponse.json({
    success: true,
    bookmarks: bookmarksList,
    bookmarkedQuestionIds,
    totalCount: bookmarksList.length,
  });
}

// Toggle Bookmark: POST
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

    const supabase = getSupabaseClient();
    let isCurrentlyBookmarked = false;

    // Check existing bookmark state in local cache
    const localBookmarks = getLocalBookmarks();
    const localIndex = localBookmarks.findIndex(b => b.user_id === userId && b.question_id === questionId);

    // 1. Try Supabase
    if (supabase) {
      try {
        const { data: existing, error: checkError } = await supabase
          .from('bookmarks')
          .select('id')
          .eq('user_id', userId)
          .eq('question_id', questionId)
          .maybeSingle();

        if (existing && !checkError) {
          // Remove from Supabase
          await supabase
            .from('bookmarks')
            .delete()
            .eq('user_id', userId)
            .eq('question_id', questionId);

          isCurrentlyBookmarked = false;
        } else {
          // Insert into Supabase
          await supabase.from('bookmarks').insert({
            user_id: userId,
            question_id: questionId,
          });

          isCurrentlyBookmarked = true;
        }
      } catch (dbErr) {
        // Fallback to local logic if table not found
        isCurrentlyBookmarked = localIndex < 0;
      }
    } else {
      isCurrentlyBookmarked = localIndex < 0;
    }

    // 2. Update local JSON cache in sync
    if (isCurrentlyBookmarked) {
      if (localIndex < 0) {
        const newEntry = {
          id: 'bmk-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
          user_id: userId,
          question_id: questionId,
          subject: question?.subject || 'Physics',
          chapter: question?.chapter || 'General',
          question_snapshot: question,
          created_at: new Date().toISOString(),
        };
        localBookmarks.unshift(newEntry);
        saveLocalBookmarks(localBookmarks);
      }
      return NextResponse.json({ success: true, isBookmarked: true });
    } else {
      if (localIndex >= 0) {
        localBookmarks.splice(localIndex, 1);
        saveLocalBookmarks(localBookmarks);
      }
      return NextResponse.json({ success: true, isBookmarked: false });
    }
  } catch (e: any) {
    console.error('Bookmarks POST error:', e);
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}

// Remove Bookmark: DELETE
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || 'student-guest';
    const questionId = searchParams.get('questionId');

    if (!questionId) {
      return NextResponse.json({ success: false, error: 'Missing questionId' }, { status: 400 });
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        await supabase
          .from('bookmarks')
          .delete()
          .eq('user_id', userId)
          .eq('question_id', questionId);
      } catch (e) {
        console.warn('Supabase bookmarks DELETE error:', e);
      }
    }

    const local = getLocalBookmarks().filter(b => !(b.user_id === userId && b.question_id === questionId));
    saveLocalBookmarks(local);

    return NextResponse.json({ success: true, isBookmarked: false });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
