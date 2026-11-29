const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envFile = fs.readFileSync('.env.local', 'utf8');
const url = envFile.match(/NEXT_PUBLIC_SUPABASE_URL=(.*)/)[1].trim();
const key = envFile.match(/SUPABASE_SERVICE_ROLE_KEY=(.*)/)[1].trim();
const supabase = createClient(url, key);

const COHORT_STUDENTS = [
  { name: 'Aarav Sharma', email: 'aarav.sharma@neet.prep', role: 'student', activeMins: 480, lastSeenMinsAgo: 2 },
  { name: 'Diya Patel', email: 'diya.patel@neet.prep', role: 'student', activeMins: 420, lastSeenMinsAgo: 14 },
  { name: 'Rohan Verma', email: 'rohan.verma@neet.prep', role: 'student', activeMins: 360, lastSeenMinsAgo: 35 },
  { name: 'Ananya Iyer', email: 'ananya.iyer@neet.prep', role: 'student', activeMins: 510, lastSeenMinsAgo: 1 },
  { name: 'Kabir Singh', email: 'kabir.singh@neet.prep', role: 'student', activeMins: 290, lastSeenMinsAgo: 120 },
  { name: 'Priya Nair', email: 'priya.nair@neet.prep', role: 'student', activeMins: 390, lastSeenMinsAgo: 4 },
  { name: 'Aditya Joshi', email: 'aditya.joshi@neet.prep', role: 'student', activeMins: 310, lastSeenMinsAgo: 65 },
  { name: 'Meera Sen', email: 'meera.sen@neet.prep', role: 'student', activeMins: 440, lastSeenMinsAgo: 8 },
  { name: 'Vikram Malhotra', email: 'vikram.malhotra@neet.prep', role: 'student', activeMins: 240, lastSeenMinsAgo: 240 },
  { name: 'Sneha Kulkarni', email: 'sneha.kulkarni@neet.prep', role: 'student', activeMins: 470, lastSeenMinsAgo: 18 },
];

const ADMIN_USER = {
  name: 'Dr. Rajesh Khanna',
  email: 'admin@neet.prep',
  role: 'admin',
};

async function seedCohort() {
  console.log('=== SEEDING COHORT STUDENTS & ADMIN ===');

  // 1. Create or ensure Admin account
  try {
    const { data: adminData, error: adminErr } = await supabase.auth.admin.createUser({
      email: ADMIN_USER.email,
      password: 'Admin@123',
      email_confirm: true,
      user_metadata: { full_name: ADMIN_USER.name, role: ADMIN_USER.role }
    });
    if (adminErr && !adminErr.message.includes('already registered')) {
      console.warn('Admin user create note:', adminErr.message);
    } else {
      console.log('Admin account ready: admin@neet.prep / Admin@123');
    }
  } catch (e) {
    console.warn(e);
  }

  // 2. Create Students and seed test attempts & targets
  for (let idx = 0; idx < COHORT_STUDENTS.length; idx++) {
    const s = COHORT_STUDENTS[idx];
    let userId = null;

    try {
      const { data: userData, error: userErr } = await supabase.auth.admin.createUser({
        email: s.email,
        password: 'Student@123',
        email_confirm: true,
        user_metadata: { full_name: s.name, role: s.role }
      });

      if (userData?.user) {
        userId = userData.user.id;
        console.log(`Created user: ${s.name} (${s.email}) -> ${userId}`);
      } else if (userErr && userErr.message.includes('already registered')) {
        // Fetch existing user id
        const { data: list } = await supabase.auth.admin.listUsers();
        const found = list?.users?.find(u => u.email === s.email);
        if (found) userId = found.id;
        console.log(`Existing user found: ${s.name} -> ${userId}`);
      }
    } catch (e) {
      console.warn(`Error on user ${s.name}:`, e);
    }

    if (!userId) continue;

    // Seed mock test attempts for each student (2 to 4 tests each)
    const baseScore = 520 + (idx % 5) * 35; // Spread between 520 and 695
    const testsCount = 2 + (idx % 3);

    for (let t = 1; t <= testsCount; t++) {
      const setNum = t;
      const score = Math.min(715, baseScore + (t * 15) - Math.floor(Math.random() * 20));
      const pScore = Math.floor(score * 0.23);
      const cScore = Math.floor(score * 0.24);
      const bScore = Math.floor(score * 0.27);
      const zScore = score - pScore - cScore - bScore;
      const acc = Math.round((score / 720) * 100 * 10) / 10;
      const violations = idx === 4 && t === 2 ? 2 : (idx === 7 ? 1 : 0);

      // Check if attempt already exists
      const { data: existingAttempts } = await supabase
        .from('test_attempts')
        .select('id')
        .eq('user_id', userId)
        .eq('mock_set_number', setNum);

      if (!existingAttempts || existingAttempts.length === 0) {
        await supabase.from('test_attempts').insert({
          user_id: userId,
          mock_set_number: setNum,
          score,
          physics_score: pScore,
          chemistry_score: cScore,
          botany_score: bScore,
          zoology_score: zScore,
          accuracy: acc,
          time_taken_seconds: 9800 + (t * 120),
          violation_count: violations,
          submission_type: violations >= 3 ? 'proctoring_violation' : 'manual'
        });
      }
    }

    // Seed daily study targets (ToDos) for this student
    const sampleTargets = [
      { text: 'Revise Aldol & Cannizzaro reactions from NCERT Cheatsheet', category: 'Chemistry', completed: true },
      { text: 'Solve 20 Formula Drills on Ray Optics fringe formula', category: 'Physics', completed: idx % 2 === 0 },
      { text: 'Memorize Meiosis I prophase stages (Pachytene crossing over)', category: 'Botany', completed: true },
      { text: 'Practice 15 Clinical Scenarios on Respiratory volumes', category: 'Zoology', completed: idx % 3 === 0 },
    ];

    for (const tgt of sampleTargets) {
      const { data: existingTodos } = await supabase
        .from('todos')
        .select('id')
        .eq('user_id', userId)
        .eq('text', tgt.text);

      if (!existingTodos || existingTodos.length === 0) {
        await supabase.from('todos').insert({
          user_id: userId,
          text: tgt.text,
          category: tgt.category,
          completed: tgt.completed,
          target_date: new Date().toISOString().split('T')[0]
        });
      }
    }
  }

  // Also write an activity tracking snapshot to data/cohort_activity.json
  const activityData = COHORT_STUDENTS.map((s, idx) => ({
    name: s.name,
    email: s.email,
    activeMinutes: s.activeMins,
    lastSeenMinutesAgo: s.lastSeenMinsAgo,
    lastActiveAt: new Date(Date.now() - s.lastSeenMinsAgo * 60 * 1000).toISOString(),
    practiceSolved: 120 + (idx * 25),
  }));

  if (!fs.existsSync('data')) fs.mkdirSync('data');
  fs.writeFileSync('data/cohort_activity.json', JSON.stringify(activityData, null, 2));

  console.log('=== COHORT SEEDING COMPLETE ===');
}

seedCohort();
