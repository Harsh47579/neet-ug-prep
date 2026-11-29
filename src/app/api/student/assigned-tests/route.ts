import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const TESTS_FILE = path.join(DATA_DIR, 'admin_proctored_tests.json');
const ASSIGNMENTS_FILE = path.join(DATA_DIR, 'admin_test_assignments.json');

function getLocalTests(): any[] {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(TESTS_FILE)) {
      return JSON.parse(fs.readFileSync(TESTS_FILE, 'utf8'));
    }
  } catch (e) {}
  return [];
}

function getLocalAssignments(): any[] {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(ASSIGNMENTS_FILE)) {
      return JSON.parse(fs.readFileSync(ASSIGNMENTS_FILE, 'utf8'));
    }
  } catch (e) {}
  return [];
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
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json({ success: false, error: 'Missing userId' }, { status: 400 });
  }

  const supabase = getSupabaseClient();
  let assignedTests: any[] = [];

  // 1. Try Supabase
  if (supabase) {
    try {
      const { data: assignments, error: aErr } = await supabase
        .from('admin_test_assignments')
        .select('*')
        .eq('user_id', userId)
        .in('status', ['pending', 'in_progress']);

      if (assignments && assignments.length > 0) {
        const testIds = assignments.map(a => a.test_id);
        const { data: tests, error: tErr } = await supabase
          .from('admin_tests')
          .select('*')
          .in('id', testIds)
          .eq('status', 'active');

        if (tests && tests.length > 0) {
          const testMap = new Map<string, any>();
          tests.forEach(t => testMap.set(t.id, t));

          assignedTests = assignments
            .map(a => {
              const test = testMap.get(a.test_id);
              if (!test) return null;
              return {
                assignment_id: a.id,
                test_id: test.id,
                title: test.title,
                scheduled_start_at: test.scheduled_start_at,
                duration_minutes: test.duration_minutes || 180,
                question_count: Array.isArray(test.question_ids) ? test.question_ids.length : 180,
                status: a.status,
                started_at: a.started_at,
                tab_switches: a.tab_switches || 0,
              };
            })
            .filter(Boolean);
        }
      }
    } catch (e) {
      console.warn('Error fetching student assigned tests from Supabase:', e);
    }
  }

  // 2. Fallback to local files if Supabase has none
  if (assignedTests.length === 0) {
    const localAssignments = getLocalAssignments().filter(a => a.user_id === userId && (a.status === 'pending' || a.status === 'in_progress'));
    if (localAssignments.length > 0) {
      const localTests = getLocalTests();
      const testMap = new Map<string, any>();
      localTests.forEach(t => testMap.set(t.id, t));

      assignedTests = localAssignments.map(a => {
        const test = testMap.get(a.test_id);
        if (!test) return null;
        return {
          assignment_id: a.id,
          test_id: test.id,
          title: test.title,
          scheduled_start_at: test.scheduled_start_at,
          duration_minutes: test.duration_minutes || 180,
          question_count: Array.isArray(test.question_ids) ? test.question_ids.length : 180,
          status: a.status,
          started_at: a.started_at,
          tab_switches: a.tab_switches || 0,
        };
      }).filter(Boolean);
    }
  }

  return NextResponse.json({
    success: true,
    assignedTests,
    activeTest: assignedTests[0] || null,
  });
}
