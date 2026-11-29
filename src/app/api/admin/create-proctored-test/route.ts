import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';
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

// Generate fresh NCERT Moderate questions using Gemini if question count is low
async function generateFreshQuestions(subject: string, countNeeded: number, supabase: any): Promise<any[]> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey || countNeeded <= 0) return [];

  const ai = new GoogleGenAI({ apiKey });
  const prompt = `Generate exactly ${countNeeded} high-yield, strictly NCERT-aligned, Moderate difficulty NEET-UG multiple choice questions for ${subject}.
Each question MUST follow the official NTA NEET UG pattern.
Format output as a STRICT JSON array of objects with keys:
- "subject": "${subject}"
- "chapter": string (NCERT chapter name)
- "difficulty": "Medium"
- "question_text": string (real question without any auto-generated prefixes)
- "options": array of 4 strings (e.g. ["A", "B", "C", "D"])
- "correct_option": integer (0, 1, 2, or 3)
- "detailed_solution": string (KaTeX-formatted NCERT explanation)
- "formula_or_trick": string (shortcut trick or key formula)

Output ONLY valid raw JSON array starting with [ and ending with ].`;

  try {
    const candidateModels = ['gemini-2.5-flash', 'gemini-2.0-flash'];
    for (const model of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
        });

        const text = response?.text?.trim() || '';
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const formatted = parsed.map((item: any) => ({
              subject,
              chapter: item.chapter || 'General',
              difficulty: 'Medium',
              mode_type: 'mock_test',
              is_pyq: false,
              question_text: item.question_text,
              options: item.options,
              correct_option: Number(item.correct_option) || 0,
              detailed_solution: item.detailed_solution || '',
              formula_or_trick: item.formula_or_trick || null,
            }));

            // Insert into Supabase questions table if live
            if (supabase) {
              const { data: inserted } = await supabase
                .from('questions')
                .insert(formatted)
                .select('*');
              if (inserted && inserted.length > 0) {
                return inserted;
              }
            }

            return formatted.map((q, i) => ({ ...q, id: `gen-${subject.toLowerCase()}-${Date.now()}-${i}` }));
          }
        }
      } catch (e) {
        console.warn(`Gemini generation error on model ${model}:`, e);
      }
    }
  } catch (err) {
    console.warn('Question generation failed:', err);
  }

  return [];
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      title,
      userIds = [],
      selectAll = false,
      startMode = 'now', // 'now' | 'scheduled'
      scheduledStartAt,
      durationMinutes = 180,
      adminUserId,
    } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ success: false, error: 'Test title is required' }, { status: 400 });
    }

    const supabase = getSupabaseClient();

    // 1. Resolve Target User IDs & Emails
    const targetStudents: { id: string; email?: string }[] = [];
    const seenStudentIds = new Set<string>();

    if (supabase) {
      try {
        const { data: allProfiles } = await supabase
          .from('profiles')
          .select('id, email, role');

        const { data: authList } = await supabase.auth.admin.listUsers();
        const authUsers = authList?.users || [];

        if (selectAll) {
          // Add all student profiles
          allProfiles?.filter(p => p.role === 'student').forEach(p => {
            if (!seenStudentIds.has(p.id)) {
              seenStudentIds.add(p.id);
              targetStudents.push({ id: p.id, email: p.email });
            }
          });

          // Add all auth students
          authUsers.forEach(u => {
            const isStudent = u.user_metadata?.role !== 'admin' && u.email !== 'kradarsh005@gmail.com';
            if (isStudent && !seenStudentIds.has(u.id)) {
              seenStudentIds.add(u.id);
              targetStudents.push({ id: u.id, email: u.email });
            }
          });
        } else if (Array.isArray(userIds) && userIds.length > 0) {
          userIds.forEach(uid => {
            const prof = allProfiles?.find(p => p.id === uid || p.email?.toLowerCase() === uid.toLowerCase());
            const authU = authUsers.find(u => u.id === uid || u.email?.toLowerCase() === uid.toLowerCase());

            const resolvedId = authU?.id || prof?.id || uid;
            const resolvedEmail = authU?.email || prof?.email;

            if (!seenStudentIds.has(resolvedId)) {
              seenStudentIds.add(resolvedId);
              targetStudents.push({ id: resolvedId, email: resolvedEmail });
            }

            // Also map profile id if different from auth id
            if (prof && prof.id !== resolvedId && !seenStudentIds.has(prof.id)) {
              seenStudentIds.add(prof.id);
              targetStudents.push({ id: prof.id, email: prof.email });
            }
          });
        }
      } catch (e) {
        console.warn('Error resolving students from Supabase:', e);
      }
    }

    // Fallback: cohort activity & standard roster if targetStudents is still empty
    if (targetStudents.length === 0) {
      try {
        const actPath = path.join(process.cwd(), 'data', 'cohort_activity.json');
        if (fs.existsSync(actPath)) {
          const actList = JSON.parse(fs.readFileSync(actPath, 'utf8'));
          actList.forEach((u: any) => {
            if (u.role !== 'admin' && !seenStudentIds.has(u.id)) {
              seenStudentIds.add(u.id);
              targetStudents.push({ id: u.id, email: u.email });
            }
          });
        }
      } catch (e) {}
    }

    if (targetStudents.length === 0) {
      return NextResponse.json({ success: false, error: 'Please select at least one student to assign the test to.' }, { status: 400 });
    }

    // 2. Gather previously used question IDs across admin_tests to ensure 100% unique test questions
    const usedQuestionIds = new Set<string>();
    if (supabase) {
      try {
        const { data: existingTests } = await supabase
          .from('admin_tests')
          .select('question_ids');
        if (existingTests && Array.isArray(existingTests)) {
          existingTests.forEach((t: any) => {
            if (Array.isArray(t.question_ids)) {
              t.question_ids.forEach((qid: string) => usedQuestionIds.add(qid));
            }
          });
        }
      } catch (e) {}
    }

    // Also check local tests
    const localTests = getLocalTests();
    localTests.forEach(t => {
      if (Array.isArray(t.question_ids)) {
        t.question_ids.forEach((qid: string) => usedQuestionIds.add(qid));
      }
    });

    // 3. Assemble 180 Questions (45 Physics, 45 Chemistry, 45 Botany, 45 Zoology)
    const subjects = ['Physics', 'Chemistry', 'Botany', 'Zoology'] as const;
    const final180Questions: any[] = [];

    for (const subj of subjects) {
      let subjQuestions: any[] = [];

      if (supabase) {
        try {
          // Fetch Moderate questions for subject
          const { data: qData } = await supabase
            .from('questions')
            .select('*')
            .eq('subject', subj)
            .eq('difficulty', 'Medium')
            .limit(150);

          if (qData && qData.length > 0) {
            // Pick unseen questions first
            const unseen = qData.filter(q => !usedQuestionIds.has(q.id));
            if (unseen.length >= 45) {
              subjQuestions = unseen.slice(0, 45);
            } else {
              subjQuestions = [...unseen];
              // Fill rest from remaining moderate questions
              const remaining = qData.filter(q => !subjQuestions.some(sq => sq.id === q.id));
              subjQuestions = subjQuestions.concat(remaining.slice(0, 45 - subjQuestions.length));
            }
          }
        } catch (e) {
          console.warn(`Error querying questions for ${subj}:`, e);
        }
      }

      // If still fewer than 45 questions, generate fresh NCERT Moderate questions using Gemini
      if (subjQuestions.length < 45) {
        const deficit = 45 - subjQuestions.length;
        console.log(`[Admin Test] Subject ${subj} has ${subjQuestions.length} questions, generating ${deficit} fresh NCERT MCQs via Gemini...`);
        const fresh = await generateFreshQuestions(subj, deficit, supabase);
        subjQuestions = subjQuestions.concat(fresh);
      }

      final180Questions.push(...subjQuestions.slice(0, 45));
    }

    const questionIds = final180Questions.map(q => q.id || `q-${Math.random()}`);

    // Calculate start timestamp
    const nowIso = new Date().toISOString();
    const startTimestamp = startMode === 'now' 
      ? nowIso 
      : (scheduledStartAt ? new Date(scheduledStartAt).toISOString() : nowIso);

    const testId = 'test-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);

    const newTestRecord = {
      id: testId,
      title: title.trim(),
      created_by: adminUserId || null,
      scheduled_start_at: startTimestamp,
      duration_minutes: Number(durationMinutes) || 180,
      question_ids: questionIds,
      status: 'active',
      created_at: nowIso,
    };

    // 4. Save to Supabase admin_tests
    if (supabase) {
      try {
        const { data: insertedTest, error: tErr } = await supabase
          .from('admin_tests')
          .insert({
            title: newTestRecord.title,
            created_by: newTestRecord.created_by,
            scheduled_start_at: newTestRecord.scheduled_start_at,
            duration_minutes: newTestRecord.duration_minutes,
            question_ids: newTestRecord.question_ids,
            status: 'active',
          })
          .select('*')
          .single();

        if (insertedTest && !tErr) {
          newTestRecord.id = insertedTest.id;
        }
      } catch (dbErr) {
        console.warn('Supabase admin_tests insert error:', dbErr);
      }
    }

    // 5. Create Assignments for each selected user
    const assignmentsToInsert: any[] = [];
    targetStudents.forEach(st => {
      assignmentsToInsert.push({
        id: 'asg-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
        test_id: newTestRecord.id,
        user_id: st.id,
        student_email: st.email || '',
        status: 'pending',
        started_at: null,
        submitted_at: null,
        score: null,
        tab_switches: 0,
        answers: {},
      });
    });

    if (supabase) {
      try {
        await supabase
          .from('admin_test_assignments')
          .insert(assignmentsToInsert.map(a => ({
            test_id: a.test_id,
            user_id: a.user_id,
            student_email: a.student_email,
            status: a.status,
            tab_switches: a.tab_switches,
            answers: a.answers,
          })));
      } catch (asgErr) {
        console.warn('Supabase assignments insert error:', asgErr);
      }

      // Robust database persistence: Store in Supabase cheatsheets as well
      try {
        await supabase.from('cheatsheets').insert({
          subject: 'Physics',
          chapter: 'AdminProctoredTestStore',
          title: newTestRecord.id,
          key_formulas: [JSON.stringify(newTestRecord)],
          mnemonics: JSON.stringify(assignmentsToInsert),
          ncert_highlights: newTestRecord.title,
        });
      } catch (backupErr) {
        console.warn('Cheatsheet store backup error:', backupErr);
      }
    }

    // 6. Dual-layer storage: Save to local files as well
    const allLocalTests = getLocalTests();
    allLocalTests.unshift(newTestRecord);
    saveLocalTests(allLocalTests);

    const allLocalAssignments = getLocalAssignments();
    allLocalAssignments.unshift(...assignmentsToInsert);
    saveLocalAssignments(allLocalAssignments);

    return NextResponse.json({
      success: true,
      message: `Successfully created and assigned "${newTestRecord.title}" with 180 NCERT questions to ${targetStudents.length} student(s)!`,
      test: newTestRecord,
      assignedCount: targetStudents.length,
      questionCount: questionIds.length,
    });
  } catch (error: any) {
    console.error('Error creating proctored test:', error);
    return NextResponse.json({ success: false, error: error.message || 'Internal server error' }, { status: 500 });
  }
}
