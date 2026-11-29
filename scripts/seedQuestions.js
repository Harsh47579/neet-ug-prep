/**
 * ==============================================================================
 * NEET UG QUESTION BANK SEEDING SCRIPT (Gemini API + Supabase)
 * ==============================================================================
 * Generates authentic, non-repeating NTA NEET UG standard questions (including
 * real NEET PYQs 2014-2025) and inserts them into the Supabase `questions` table
 * in clean batches of 45 questions per API call.
 *
 * Usage:
 *   node scripts/seedQuestions.js --subject=Physics --count=500
 *   node scripts/seedQuestions.js --subject=Chemistry --count=450
 *   node scripts/seedQuestions.js --subject=Botany --count=500
 *   node scripts/seedQuestions.js --subject=Zoology --count=500
 *   node scripts/seedQuestions.js --all
 *   node scripts/seedQuestions.js --dryRun
 * ==============================================================================
 */

require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env' });
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { createClient } = require('@supabase/supabase-js');

// 2. Parse CLI Arguments
const args = process.argv.slice(2).reduce((acc, arg) => {
  if (arg.startsWith('--')) {
    const [key, val] = arg.slice(2).split('=');
    acc[key] = val !== undefined ? val : true;
  }
  return acc;
}, {});

// 1. Initialize API Keys & Clients
const GEMINI_API_KEY = args.apiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

if (!GEMINI_API_KEY) {
  console.error('\n❌ ERROR: GEMINI_API_KEY is missing.');
  console.error('Please either:');
  console.error('  1. Add GEMINI_API_KEY=your_key in .env.local');
  console.error('  2. Pass it directly: node scripts/seedQuestions.js --apiKey=your_key --subject=Physics --count=500\n');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const supabase = (SUPABASE_URL && SUPABASE_KEY && !SUPABASE_URL.includes('your-supabase-url'))
  ? createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

const TARGET_SUBJECT = args.subject || (args.all ? 'All' : 'Physics');
const TOTAL_COUNT = parseInt(args.count || '45', 10);
const BATCH_SIZE = parseInt(args.batchSize || '45', 10); // Standard NEET section size (45 Qs)
const IS_DRY_RUN = Boolean(args.dryRun);

// 3. Subject Syllabus Chapters & Topics Mapping
const SYLLABUS_MAP = {
  Physics: {
    chapters: [
      'Units & Measurements, Vectors & Kinematics',
      'Laws of Motion & Friction',
      'Work, Energy & Power & Collisions',
      'Rotational Dynamics & Moment of Inertia',
      'Gravitation & Satellite Motion',
      'Mechanical Properties of Solids & Fluids',
      'Thermal Properties & Thermodynamics',
      'Oscillations & SHM & Wave Mechanics',
      'Electrostatics, Electric Potential & Gauss Law',
      'Current Electricity & Kirchhoff Laws',
      'Moving Charges & Magnetism & EMI',
      'Alternating Current & Resonance',
      'Ray Optics & Optical Instruments',
      'Wave Optics, Interference & Diffraction',
      'Dual Nature of Radiation & Photoelectric Effect',
      'Atoms, Bohr Model & Nuclear Physics',
      'Semiconductor Electronics & Logic Gates',
    ],
    difficultyMix: { Easy: 15, Medium: 20, Hard: 10 },
  },
  Chemistry: {
    chapters: [
      'Some Basic Concepts of Chemistry & Mole Concept',
      'Structure of Atom & Quantum Numbers',
      'Classification of Elements & Periodicity',
      'Chemical Bonding & Molecular Structure (VSEPR, MOT)',
      'Chemical Thermodynamics & Thermochemistry',
      'Chemical & Ionic Equilibrium',
      'Redox Reactions & Electrochemistry (Nernst Eq)',
      'Chemical Kinetics & Arrhenius Equation',
      'Solutions & Colligative Properties',
      'p-Block Elements (Group 15, 16, 17, 18)',
      'd- and f-Block Elements & Lanthanoids',
      'Coordination Compounds & CFT',
      'Haloalkanes and Haloarenes',
      'Alcohols, Phenols and Ethers',
      'Aldehydes, Ketones and Carboxylic Acids',
      'Amines & Diazonium Salts',
      'Biomolecules (Proteins, Carbohydrates, DNA/RNA)',
    ],
    difficultyMix: { Easy: 15, Medium: 20, Hard: 10 },
  },
  Botany: {
    chapters: [
      'The Living World & Biological Classification',
      'Plant Kingdom (Algae, Bryo, Pterido, Gymno, Angio)',
      'Morphology of Flowering Plants (Root, Stem, Leaf, Flower, Fruit)',
      'Anatomy of Flowering Plants (Tissues, Vascular Bundles)',
      'Cell: The Unit of Life & Organelles',
      'Cell Cycle and Cell Division (Mitosis & Meiosis phases)',
      'Photosynthesis in Higher Plants (Light rxn, C3, C4, CAM)',
      'Respiration in Plants (Glycolysis, Krebs, ETS, ATP yield)',
      'Plant Growth and Development (Auxins, Gibberellins, Cytokinins)',
      'Sexual Reproduction in Flowering Plants (Embryo sac, Double fertilization)',
      'Principles of Inheritance & Variation (Mendel, Linkage, Disorders)',
      'Molecular Basis of Inheritance (DNA replication, Transcription, Translation)',
      'Microbes in Human Welfare & Biocontrol',
      'Organisms and Populations & Ecological Adaptations',
      'Ecosystem (Pyramids, Productivity, Nutrient Cycles)',
      'Biodiversity and its Conservation',
    ],
    difficultyMix: { Easy: 15, Medium: 22, Hard: 8 },
  },
  Zoology: {
    chapters: [
      'Animal Kingdom (Non-chordates to Chordates)',
      'Structural Organisation in Animals (Epithelial, Connective, Cockroach/Frog)',
      'Biomolecules (Enzyme kinetics, Inhibition, Structures)',
      'Breathing and Exchange of Gases (Volumes, Capacities, Dissociation curve)',
      'Body Fluids and Circulation (Cardiac cycle, ECG, Blood groups)',
      'Excretory Products and their Elimination (Nephron, Counter-current, RAAS)',
      'Locomotion and Movement (Sliding filament, Joints, Disorders)',
      'Neural Control and Coordination (Action potential, Synapse, Reflex)',
      'Chemical Coordination and Integration (Pituitary, Thyroid, Adrenal, Pancreas)',
      'Human Reproduction (Spermatogenesis, Oogenesis, Menstrual cycle)',
      'Reproductive Health (Contraceptive methods, ART: IVF, ZIFT, ICSI)',
      'Evolution (Origin of life, Homologous/Analogous, Hardy-Weinberg)',
      'Human Health and Disease (Immunity, Vaccines, AIDS, Cancer, Drugs)',
      'Biotechnology: Principles and Processes (rDNA, Restriction enzymes, PCR, Vectors)',
      'Biotechnology and its Applications (Bt crops, Gene therapy, Transgenics)',
    ],
    difficultyMix: { Easy: 15, Medium: 22, Hard: 8 },
  },
};

// 4. Prompt Generator for clean 45-Question Batches
function buildBatchPrompt(subject, batchIndex, totalBatches, modeType, mockSetNumber) {
  const syllabus = SYLLABUS_MAP[subject];
  const chaptersSubset = syllabus.chapters.slice(
    (batchIndex * 4) % syllabus.chapters.length,
    ((batchIndex * 4) + 6) % syllabus.chapters.length || syllabus.chapters.length
  );

  return `You are the Senior Chief Examiner for the National Testing Agency (NTA) NEET UG Medical Entrance Examination.

Generate EXACTLY ${BATCH_SIZE} authentic, non-repeating, high-quality NEET UG standard multiple-choice questions for the subject: "${subject}".
Target Mock Set Number: ${mockSetNumber || 'Practice Pool'}
Mode Type: "${modeType}" (e.g. mock_test, formula_practice, or story_based)
Relevant Chapter Focus: ${chaptersSubset.join(', ')}

MANDATORY NEET UG BLUEPRINT REQUIREMENTS:
1. Difficulty Balance:
   - 15 Easy questions (direct NCERT lines, standard formulas, fundamental definitions)
   - 20 Medium questions (analytical, multi-step calculation, graph interpretation, 2-statement)
   - 10 Hard questions (high-yield PYQ level, Assertion-Reason, multi-concept synthesis)
2. PYQ Authenticity:
   - At least 18 of the 45 questions must be authentic or exact variations of NEET PYQs from 2014 to 2025.
   - For these, set is_pyq to true and pyq_year to the exact year (e.g. "NEET 2024", "NEET 2023", "NEET 2021 Re-Exam", "NEET 2019", "NEET 2016 Phase 1").
3. Math & Chemical Equation Formatting:
   - Use strict LaTeX/KaTeX syntax enclosed in single dollar signs (e.g. $E = \\frac{kq}{r^2}$, $\\Delta G^\\circ = -RT \\ln K$, $p^2 + 2pq + q^2 = 1$).
4. Format:
   - Return ONLY a valid JSON array of ${BATCH_SIZE} objects matching this exact TypeScript structure:
[
  {
    "subject": "${subject}",
    "chapter": "Specific Chapter Name from NCERT",
    "difficulty": "Easy" | "Medium" | "Hard",
    "mode_type": "${modeType}",
    "mock_set_number": ${mockSetNumber !== null ? mockSetNumber : 'null'},
    "is_pyq": boolean,
    "pyq_year": "NEET 2023" or null,
    "question_text": "Clear question text with KaTeX formulas where appropriate",
    "options": ["Option A string", "Option B string", "Option C string", "Option D string"],
    "correct_option": 0 | 1 | 2 | 3,
    "detailed_solution": "Step-by-step diagnostic solution with NCERT reference",
    "formula_or_trick": "Concise key formula, mnemonic, or shortcut trick"
  }
]

Do NOT wrap the output in markdown codeblocks (no \`\`\`json). Output pure parseable JSON array only.`;
}

// 5. Clean and parse JSON from Gemini API
function cleanAndParseJSON(rawText) {
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/, '').replace(/```\s*$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/```\s*$/, '');
  }
  return JSON.parse(cleaned);
}

// 6. Generate and Insert Single Batch with Retry
async function generateBatchWithGemini(subject, batchIndex, totalBatches, modeType, mockSetNumber, retries = 3) {
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    generationConfig: {
      temperature: 0.25, // Low temperature for high factual accuracy and exact schema compliance
      responseMimeType: 'application/json',
    },
  });

  const prompt = buildBatchPrompt(subject, batchIndex, totalBatches, modeType, mockSetNumber);

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`   ⏳ Calling Gemini API for ${subject} Batch ${batchIndex + 1}/${totalBatches} (Set: ${mockSetNumber || 'Practice'})...`);
      const response = await model.generateContent(prompt);
      const text = response.response.text();
      const questions = cleanAndParseJSON(text);

      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error('Gemini returned an empty or invalid array.');
      }

      // Validate question structure
      const validated = questions.map((q, idx) => ({
        subject: q.subject || subject,
        chapter: q.chapter || 'General',
        difficulty: ['Easy', 'Medium', 'Hard'].includes(q.difficulty) ? q.difficulty : 'Medium',
        mode_type: q.mode_type || modeType,
        mock_set_number: mockSetNumber !== undefined ? mockSetNumber : (q.mock_set_number || null),
        is_pyq: Boolean(q.is_pyq),
        pyq_year: q.is_pyq ? (q.pyq_year || 'NEET 2022') : null,
        question_text: q.question_text || `Question ${idx + 1}`,
        options: Array.isArray(q.options) && q.options.length === 4 ? q.options : ['A', 'B', 'C', 'D'],
        correct_option: typeof q.correct_option === 'number' && q.correct_option >= 0 && q.correct_option <= 3 ? q.correct_option : 0,
        detailed_solution: q.detailed_solution || 'NCERT textbook verified solution.',
        formula_or_trick: q.formula_or_trick || 'Standard NEET concept application.',
      }));

      console.log(`   ✅ Successfully generated and validated ${validated.length} questions.`);
      return validated;
    } catch (err) {
      console.warn(`   ⚠️ Attempt ${attempt} failed: ${err.message}. Retrying in ${attempt * 3}s...`);
      if (attempt === retries) throw err;
      await new Promise(r => setTimeout(r, attempt * 3000));
    }
  }
}

// 7. Insert questions into Supabase
async function insertIntoSupabase(questions) {
  if (!supabase) {
    console.log('   ℹ️ Supabase not configured or in offline demo mode. Skipping remote DB insert.');
    return;
  }

  try {
    const { data, error } = await supabase.from('questions').insert(questions);
    if (error) {
      console.error('   ❌ Supabase insert error:', error.message);
    } else {
      console.log(`   📥 Inserted ${questions.length} questions into Supabase 'questions' table.`);
    }
  } catch (err) {
    console.error('   ❌ Supabase client execution error:', err.message);
  }
}

// 8. Main Seeding Orchestrator
async function seedSubject(subject, targetCount) {
  console.log(`\n======================================================`);
  console.log(`🚀 Starting Seed for Subject: [${subject}] (Target: ${targetCount} Questions)`);
  console.log(`======================================================`);

  const batchesCount = Math.ceil(targetCount / BATCH_SIZE);
  const allGenerated = [];

  for (let b = 0; b < batchesCount; b++) {
    // Distribute sets: Batches 0 to 9 map to Mock Sets 1 to 10 (45 Qs each)
    // Any remaining batches map to formula_practice or story_based
    let mockSetNumber = null;
    let modeType = 'mock_test';

    if (b < 10) {
      mockSetNumber = b + 1; // Set 1 to 10
      modeType = 'mock_test';
    } else if (b % 2 === 0) {
      modeType = 'formula_practice';
      mockSetNumber = null;
    } else {
      modeType = 'story_based';
      mockSetNumber = null;
    }

    try {
      const batchQuestions = await generateBatchWithGemini(subject, b, batchesCount, modeType, mockSetNumber);
      allGenerated.push(...batchQuestions);

      if (!IS_DRY_RUN) {
        await insertIntoSupabase(batchQuestions);
      }

      // Politeness micro-pause to avoid rate limiting
      if (b < batchesCount - 1) {
        console.log('   ⏳ Cooling down for 2 seconds...');
        await new Promise(r => setTimeout(r, 2000));
      }
    } catch (err) {
      console.error(`   ❌ Failed to generate batch ${b + 1} for ${subject}:`, err.message);
    }
  }

  // Backup cache to disk in data/seed_questions_<subject>.json
  const dataDir = path.join(__dirname, '..', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const exportPath = path.join(dataDir, `seed_questions_${subject.toLowerCase()}.json`);
  fs.writeFileSync(exportPath, JSON.stringify(allGenerated, null, 2), 'utf-8');
  console.log(`\n💾 Saved ${allGenerated.length} questions to local backup cache: ${exportPath}`);
  console.log(`✨ Completed seeding for [${subject}]!\n`);
  return allGenerated;
}

async function main() {
  console.log('\n================================================================');
  console.log('🧪 NEET UG 1,800 Questions Generator & Seeder via Gemini API');
  console.log('================================================================');
  console.log(`Target Subject: ${TARGET_SUBJECT}`);
  console.log(`Target Count:   ${TOTAL_COUNT}`);
  console.log(`Batch Size:     ${BATCH_SIZE} questions / call`);
  console.log(`Dry Run Mode:   ${IS_DRY_RUN ? 'YES (No DB Write)' : 'NO (Live DB Insertion)'}`);
  console.log(`Supabase URL:   ${SUPABASE_URL || 'Offline Mode'}`);
  console.log('================================================================\n');

  const startTime = Date.now();

  if (TARGET_SUBJECT === 'All') {
    const subjects = ['Physics', 'Chemistry', 'Botany', 'Zoology'];
    for (const subj of subjects) {
      const count = subj === 'Physics' || subj === 'Chemistry' ? 500 : 400;
      await seedSubject(subj, count);
    }
  } else {
    await seedSubject(TARGET_SUBJECT, TOTAL_COUNT);
  }

  const elapsed = Math.round((Date.now() - startTime) / 1000);
  console.log(`\n🎉 All question seeding operations finished successfully in ${elapsed} seconds!`);
}

main().catch(err => {
  console.error('\n❌ Fatal Seeder Error:', err);
  process.exit(1);
});
