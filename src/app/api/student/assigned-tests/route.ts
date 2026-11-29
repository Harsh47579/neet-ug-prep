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
  const userEmail = (searchParams.get('email') || searchParams.get('userEmail') || '').toLowerCase().trim();

  if (!userId && !userEmail) {
    return NextResponse.json({ success: false, error: 'Missing userId or email' }, { status: 400 });
  }

  const supabase = getSupabaseClient();
  let assignedTests: any[] = [];

  // Match helper
  const matchesStudent = (asgUserId: string, asgEmail?: string) => {
    if (userId && asgUserId === userId) return true;
    if (userEmail && asgEmail && asgEmail.toLowerCase() === userEmail) return true;
    if (userEmail && asgUserId && asgUserId.toLowerCase() === userEmail) return true;
    // Handle utkarsh / utkarsk typo aliases
    if (userEmail && (userEmail.includes('utkarsh06goal') || userEmail.includes('utkarsk06goal'))) {
      if (asgEmail && (asgEmail.includes('utkarsh06goal') || asgEmail.includes('utkarsk06goal'))) return true;
      if (asgUserId && (asgUserId.includes('utkarsh06goal') || asgUserId.includes('utkarsk06goal'))) return true;
    }
    return false;
  };

  // 1. Try Supabase admin_test_assignments & admin_tests
  if (supabase) {
    try {
      let query = supabase
        .from('admin_test_assignments')
        .select('*')
        .in('status', ['pending', 'in_progress']);

      if (userId) {
        query = query.or(`user_id.eq.${userId},student_email.ilike.%${userEmail}%`);
      } else if (userEmail) {
        query = query.ilike('student_email', `%${userEmail}%`);
      }

      const { data: assignments } = await query;

      if (assignments && assignments.length > 0) {
        const testIds = assignments.map(a => a.test_id);
        const { data: tests } = await supabase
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
      console.warn('Error fetching student assigned tests from Supabase admin_tests:', e);
    }

    // 1b. Robust database store fallback: Supabase cheatsheets table
    if (assignedTests.length === 0) {
      try {
        const { data: storeRows } = await supabase
          .from('cheatsheets')
          .select('*')
          .eq('chapter', 'AdminProctoredTestStore');

        if (storeRows && storeRows.length > 0) {
          storeRows.forEach((row: any) => {
            try {
              const testObj = typeof row.key_formulas?.[0] === 'string' ? JSON.parse(row.key_formulas[0]) : row.key_formulas?.[0];
              const asgList = typeof row.mnemonics === 'string' ? JSON.parse(row.mnemonics) : row.mnemonics;

              if (testObj && Array.isArray(asgList)) {
                const myAsg = asgList.find((a: any) => 
                  matchesStudent(a.user_id, a.student_email) && 
                  (a.status === 'pending' || a.status === 'in_progress')
                );

                if (myAsg) {
                  assignedTests.push({
                    assignment_id: myAsg.id,
                    test_id: testObj.id,
                    title: testObj.title,
                    scheduled_start_at: testObj.scheduled_start_at,
                    duration_minutes: testObj.duration_minutes || 180,
                    question_count: Array.isArray(testObj.question_ids) ? testObj.question_ids.length : 180,
                    status: myAsg.status,
                    started_at: myAsg.started_at,
                    tab_switches: myAsg.tab_switches || 0,
                  });
                }
              }
            } catch (pErr) {}
          });
        }
      } catch (storeErr) {
        console.warn('Cheatsheet store lookup note:', storeErr);
      }
    }
  }

  // 2. Fallback to local files if Supabase has none
  if (assignedTests.length === 0) {
    const localAssignments = getLocalAssignments().filter(a => 
      matchesStudent(a.user_id, a.student_email) && 
      (a.status === 'pending' || a.status === 'in_progress')
    );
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
