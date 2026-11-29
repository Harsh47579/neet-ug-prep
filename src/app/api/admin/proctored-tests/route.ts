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

function saveLocalTests(tests: any[]) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(TESTS_FILE, JSON.stringify(tests.slice(0, 1000), null, 2), 'utf8');
  } catch (e) {}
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

function saveLocalAssignments(assignments: any[]) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(ASSIGNMENTS_FILE, JSON.stringify(assignments.slice(0, 5000), null, 2), 'utf8');
  } catch (e) {}
}

function getSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (supabaseUrl && serviceRoleKey) {
    return createClient(supabaseUrl, serviceRoleKey);
  }
  return null;
}

export async function GET() {
  const supabase = getSupabaseClient();
  let testsList: any[] = [];
  let assignmentsList: any[] = [];
  let profilesList: any[] = [];

  if (supabase) {
    try {
      const [tRes, aRes, pRes] = await Promise.all([
        supabase.from('admin_tests').select('*').order('created_at', { ascending: false }),
        supabase.from('admin_test_assignments').select('*'),
        supabase.from('profiles').select('id, full_name, email, role'),
      ]);

      if (tRes.data) testsList = tRes.data;
      if (aRes.data) assignmentsList = aRes.data;
      if (pRes.data) profilesList = pRes.data;

      // Fallback to Supabase cheatsheets store if admin_tests is not yet populated
      if (testsList.length === 0) {
        const { data: storeRows } = await supabase
          .from('cheatsheets')
          .select('*')
          .eq('chapter', 'AdminProctoredTestStore');

        if (storeRows && storeRows.length > 0) {
          storeRows.forEach((row: any) => {
            try {
              const testObj = typeof row.key_formulas?.[0] === 'string' ? JSON.parse(row.key_formulas[0]) : row.key_formulas?.[0];
              const asgList = typeof row.mnemonics === 'string' ? JSON.parse(row.mnemonics) : row.mnemonics;
              if (testObj) testsList.push(testObj);
              if (Array.isArray(asgList)) assignmentsList.push(...asgList);
            } catch (pErr) {}
          });
        }
      }
    } catch (e) {
      console.warn('Error querying admin proctored tests from Supabase:', e);
    }
  }

  // Fallback to local
  if (testsList.length === 0) {
    testsList = getLocalTests();
    assignmentsList = getLocalAssignments();
    try {
      const actPath = path.join(process.cwd(), 'data', 'cohort_activity.json');
      if (fs.existsSync(actPath)) {
        profilesList = JSON.parse(fs.readFileSync(actPath, 'utf8'));
      }
    } catch (e) {}
  }

  const profileMap = new Map<string, any>();
  profilesList.forEach(p => profileMap.set(p.id, p));

  // Merge tests with assignments
  const enrichedTests = testsList.map(t => {
    const testAssignments = assignmentsList
      .filter(a => a.test_id === t.id)
      .map(a => {
        const prof = profileMap.get(a.user_id);
        return {
          ...a,
          student_name: prof?.full_name || 'Student',
          student_email: prof?.email || 'student@domain.com',
        };
      });

    return {
      ...t,
      assignments: testAssignments,
      totalAssigned: testAssignments.length,
      submittedCount: testAssignments.filter(a => a.status === 'submitted' || a.status === 'auto_submitted_violation').length,
      inProgressCount: testAssignments.filter(a => a.status === 'in_progress').length,
      pendingCount: testAssignments.filter(a => a.status === 'pending').length,
    };
  });

  return NextResponse.json({
    success: true,
    tests: enrichedTests,
  });
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const testId = searchParams.get('testId');
    if (!testId) {
      return NextResponse.json({ success: false, error: 'Missing testId' }, { status: 400 });
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        await supabase.from('admin_tests').delete().eq('id', testId);
        await supabase.from('admin_test_assignments').delete().eq('test_id', testId);
        await supabase.from('cheatsheets').delete().eq('chapter', 'AdminProctoredTestStore').eq('title', testId);
      } catch (e) {}
    }

    const localTests = getLocalTests().filter(t => t.id !== testId);
    saveLocalTests(localTests);

    const localAssignments = getLocalAssignments().filter(a => a.test_id !== testId);
    saveLocalAssignments(localAssignments);

    return NextResponse.json({ success: true, message: 'Test deleted successfully.' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
