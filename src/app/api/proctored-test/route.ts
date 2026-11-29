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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const testId = searchParams.get('testId');
  const userId = searchParams.get('userId');

  if (!testId || !userId) {
    return NextResponse.json({ success: false, error: 'Missing testId or userId' }, { status: 400 });
  }

  const supabase = getSupabaseClient();
  let test: any = null;
  let assignment: any = null;
  let questions: any[] = [];

  // 1. Try Supabase
  if (supabase) {
    try {
      const [tRes, aRes] = await Promise.all([
        supabase.from('admin_tests').select('*').eq('id', testId).maybeSingle(),
        supabase.from('admin_test_assignments').select('*').eq('test_id', testId).eq('user_id', userId).maybeSingle(),
      ]);

      if (tRes.data) test = tRes.data;
      if (aRes.data) assignment = aRes.data;

      if (test && Array.isArray(test.question_ids) && test.question_ids.length > 0) {
        const { data: qData } = await supabase
          .from('questions')
          .select('*')
          .in('id', test.question_ids);

        if (qData && qData.length > 0) {
          const qMap = new Map<string, any>();
          qData.forEach(q => qMap.set(q.id, q));
          // Preserve exact test question order
          questions = test.question_ids.map((qid: string) => qMap.get(qid)).filter(Boolean);
        }
      }

      // Check cheatsheets fallback store if admin_tests table does not exist
      if (!test) {
        const { data: storeRows } = await supabase
          .from('cheatsheets')
          .select('*')
          .eq('chapter', 'AdminProctoredTestStore')
          .eq('title', testId)
          .maybeSingle();

        if (storeRows) {
          const testObj = typeof storeRows.key_formulas?.[0] === 'string' ? JSON.parse(storeRows.key_formulas[0]) : storeRows.key_formulas?.[0];
          const asgList = typeof storeRows.mnemonics === 'string' ? JSON.parse(storeRows.mnemonics) : storeRows.mnemonics;
          if (testObj) test = testObj;
          if (Array.isArray(asgList)) {
            assignment = asgList.find((a: any) => a.user_id === userId || a.student_email === userId);
          }

          if (test && Array.isArray(test.question_ids) && test.question_ids.length > 0) {
            const { data: qData } = await supabase
              .from('questions')
              .select('*')
              .in('id', test.question_ids);

            if (qData && qData.length > 0) {
              const qMap = new Map<string, any>();
              qData.forEach(q => qMap.set(q.id, q));
              questions = test.question_ids.map((qid: string) => qMap.get(qid)).filter(Boolean);
            }
          }
        }
      }
    } catch (e) {
      console.warn('Error fetching proctored test from Supabase:', e);
    }
  }

  // 2. Fallback to local files if needed
  if (!test || questions.length === 0) {
    const localTests = getLocalTests();
    test = localTests.find(t => t.id === testId);

    const localAssignments = getLocalAssignments();
    assignment = localAssignments.find(a => a.test_id === testId && a.user_id === userId);

    if (test && Array.isArray(test.question_ids)) {
      if (supabase) {
        const { data: qData } = await supabase
          .from('questions')
          .select('*')
          .in('id', test.question_ids);
        if (qData) {
          const qMap = new Map<string, any>();
          qData.forEach(q => qMap.set(q.id, q));
          questions = test.question_ids.map((qid: string) => qMap.get(qid)).filter(Boolean);
        }
      }
    }
  }

  if (!test) {
    return NextResponse.json({ success: false, error: 'Proctored test not found' }, { status: 404 });
  }

  if (!assignment) {
    // If user is guest/admin testing, create on the fly assignment
    assignment = {
      id: 'asg-' + Date.now(),
      test_id: test.id,
      user_id: userId,
      status: 'pending',
      started_at: null,
      submitted_at: null,
      score: null,
      tab_switches: 0,
      answers: {},
    };
  }

  return NextResponse.json({
    success: true,
    test,
    assignment,
    questions,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      action, // 'start' | 'sync_answers' | 'tab_switch' | 'submit'
      testId,
      userId,
      answers = {},
      reason = '',
    } = body;

    if (!testId || !userId) {
      return NextResponse.json({ success: false, error: 'Missing testId or userId' }, { status: 400 });
    }

    const supabase = getSupabaseClient();
    const nowIso = new Date().toISOString();

    // 1. ACTION: START EXAM
    if (action === 'start') {
      if (supabase) {
        try {
          await supabase
            .from('admin_test_assignments')
            .update({
              status: 'in_progress',
              started_at: nowIso,
            })
            .eq('test_id', testId)
            .eq('user_id', userId);
        } catch (e) {}
      }

      const localAssignments = getLocalAssignments();
      const idx = localAssignments.findIndex(a => a.test_id === testId && a.user_id === userId);
      if (idx >= 0) {
        localAssignments[idx].status = 'in_progress';
        localAssignments[idx].started_at = nowIso;
        saveLocalAssignments(localAssignments);
      }

      return NextResponse.json({ success: true, status: 'in_progress', started_at: nowIso });
    }

    // 2. ACTION: PERIODIC 30-SEC SYNC OF ANSWERS
    if (action === 'sync_answers') {
      if (supabase) {
        try {
          await supabase
            .from('admin_test_assignments')
            .update({ answers })
            .eq('test_id', testId)
            .eq('user_id', userId);
        } catch (e) {}
      }

      const localAssignments = getLocalAssignments();
      const idx = localAssignments.findIndex(a => a.test_id === testId && a.user_id === userId);
      if (idx >= 0) {
        localAssignments[idx].answers = answers;
        saveLocalAssignments(localAssignments);
      }

      return NextResponse.json({ success: true, synced: true });
    }

    // 3. ACTION: TAB SWITCH / FULLSCREEN EXIT PROCTORING VIOLATION
    if (action === 'tab_switch') {
      let updatedSwitches = 1;
      let shouldAutoTerminate = false;

      // Check current tab switches
      if (supabase) {
        try {
          const { data: cur } = await supabase
            .from('admin_test_assignments')
            .select('tab_switches')
            .eq('test_id', testId)
            .eq('user_id', userId)
            .maybeSingle();

          if (cur) {
            updatedSwitches = (cur.tab_switches || 0) + 1;
          }
        } catch (e) {}
      } else {
        const localAssignments = getLocalAssignments();
        const asg = localAssignments.find(a => a.test_id === testId && a.user_id === userId);
        if (asg) updatedSwitches = (asg.tab_switches || 0) + 1;
      }

      if (updatedSwitches >= 3) {
        shouldAutoTerminate = true;
      }

      if (supabase) {
        try {
          await supabase
            .from('admin_test_assignments')
            .update({
              tab_switches: updatedSwitches,
              status: shouldAutoTerminate ? 'auto_submitted_violation' : 'in_progress',
              submitted_at: shouldAutoTerminate ? nowIso : null,
            })
            .eq('test_id', testId)
            .eq('user_id', userId);
        } catch (e) {}
      }

      const localAssignments = getLocalAssignments();
      const idx = localAssignments.findIndex(a => a.test_id === testId && a.user_id === userId);
      if (idx >= 0) {
        localAssignments[idx].tab_switches = updatedSwitches;
        if (shouldAutoTerminate) {
          localAssignments[idx].status = 'auto_submitted_violation';
          localAssignments[idx].submitted_at = nowIso;
        }
        saveLocalAssignments(localAssignments);
      }

      return NextResponse.json({
        success: true,
        tab_switches: updatedSwitches,
        autoTerminated: shouldAutoTerminate,
        warning: `PROCTORING INFRACTION DETECTED (${updatedSwitches}/3): ${reason || 'Focus loss or tab switch'}.`,
      });
    }

    // 4. ACTION: FINAL SUBMISSION & SCORING
    if (action === 'submit') {
      // Fetch test questions to calculate exact NEET score
      let testQuestions: any[] = [];
      if (supabase) {
        try {
          const { data: tData } = await supabase
            .from('admin_tests')
            .select('question_ids')
            .eq('id', testId)
            .maybeSingle();

          if (tData && Array.isArray(tData.question_ids)) {
            const { data: qData } = await supabase
              .from('questions')
              .select('*')
              .in('id', tData.question_ids);

            if (qData) {
              const qMap = new Map<string, any>();
              qData.forEach(q => qMap.set(q.id, q));
              testQuestions = tData.question_ids.map((qid: string) => qMap.get(qid)).filter(Boolean);
            }
          }
        } catch (e) {}
      }

      let correct = 0;
      let incorrect = 0;
      let unattempted = 0;
      let physicsScore = 0;
      let chemistryScore = 0;
      let botanyScore = 0;
      let zoologyScore = 0;

      const wrongQuestionsToLog: any[] = [];

      testQuestions.forEach((q, idx) => {
        const userPick = answers[idx];
        if (userPick === undefined || userPick === null) {
          unattempted++;
        } else if (Number(userPick) === Number(q.correct_option)) {
          correct++;
          if (q.subject === 'Physics') physicsScore += 4;
          else if (q.subject === 'Chemistry') chemistryScore += 4;
          else if (q.subject === 'Botany') botanyScore += 4;
          else if (q.subject === 'Zoology') zoologyScore += 4;
        } else {
          incorrect++;
          if (q.subject === 'Physics') physicsScore -= 1;
          else if (q.subject === 'Chemistry') chemistryScore -= 1;
          else if (q.subject === 'Botany') botanyScore -= 1;
          else if (q.subject === 'Zoology') zoologyScore -= 1;

          wrongQuestionsToLog.push({
            questionId: q.id,
            question: q,
            selectedOption: userPick,
          });
        }
      });

      const totalScore = Math.max(0, (correct * 4) - (incorrect * 1));
      const totalAttempted = correct + incorrect;
      const accuracy = totalAttempted > 0 ? Math.round((correct / totalAttempted) * 100 * 10) / 10 : 0;

      // Update Supabase assignment
      if (supabase) {
        try {
          await supabase
            .from('admin_test_assignments')
            .update({
              status: 'submitted',
              submitted_at: nowIso,
              score: totalScore,
              answers,
            })
            .eq('test_id', testId)
            .eq('user_id', userId);

          // Auto-log wrong answers into mistakes table
          for (const item of wrongQuestionsToLog) {
            try {
              await supabase.from('mistakes').upsert({
                user_id: userId,
                question_id: item.questionId,
                selected_option: String(item.selectedOption),
                source: 'proctored_mock_test',
                wrong_count: 1,
                is_resolved: false,
                updated_at: nowIso,
              }, { onConflict: 'user_id,question_id' });
            } catch (e) {}
          }
        } catch (e) {}
      }

      // Update local storage
      const localAssignments = getLocalAssignments();
      const idx = localAssignments.findIndex(a => a.test_id === testId && a.user_id === userId);
      if (idx >= 0) {
        localAssignments[idx].status = 'submitted';
        localAssignments[idx].submitted_at = nowIso;
        localAssignments[idx].score = totalScore;
        localAssignments[idx].answers = answers;
        saveLocalAssignments(localAssignments);
      }

      return NextResponse.json({
        success: true,
        result: {
          score: totalScore,
          maxScore: 720,
          correct,
          incorrect,
          unattempted,
          accuracy,
          physicsScore: Math.max(0, physicsScore),
          chemistryScore: Math.max(0, chemistryScore),
          botanyScore: Math.max(0, botanyScore),
          zoologyScore: Math.max(0, zoologyScore),
        },
      });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    console.error('Proctored test API error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
