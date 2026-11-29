const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const geminiApiKey = process.env.GEMINI_API_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing Supabase credentials in .env.local');
  process.exit(1);
}

if (!geminiApiKey) {
  console.error('Missing GEMINI_API_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

function normalizeText(text) {
  if (!text) return '';
  return text
    .replace(/^(\*\*\[.*?\]\*\*|\*\*\[.*?\]|\[.*?\])\s*/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function cleanQuestionText(text) {
  if (!text) return '';
  return text
    .replace(/^(\*\*\[.*?\]\*\*|\*\*\[.*?\]|\[.*?\])\s*/, '')
    .trim();
}

async function callGemini(promptText) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${geminiApiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: promptText }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.6,
        maxOutputTokens: 8192,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errorText}`);
  }

  const json = await response.json();
  const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error('Empty response from Gemini API');
  return rawText;
}

const BATCH_SPECS = [
  // --- BOTANY (5 Batches of 10-12 = ~55 Questions) ---
  {
    subject: 'Botany',
    chapter: 'Molecular Basis of Inheritance',
    target: 10,
    difficulty: 'Hard',
    promptContext: 'Tough NCERT questions on Lac operon (inducer binding, repressor protein, beta-galactosidase), semi-conservative DNA replication (Meselson-Stahl experiment isotopes, DNA polymerase III, ligase, helicase), eukaryotic transcription modifications (5 capping with methylguanosine triphosphate, 3 polyadenylation, splicing of introns), genetic code characteristics (degeneracy, non-overlapping, unambiguous, universal).'
  },
  {
    subject: 'Botany',
    chapter: 'Principles of Inheritance & Variation',
    target: 10,
    difficulty: 'Hard',
    promptContext: 'Tough numerical and analytical questions: Pedigree analysis of autosomal vs sex-linked recessive/dominant traits, gene mapping based on recombination frequency (cM / map units), incomplete dominance vs co-dominance in plants (Mirabilis jalapa, snapdragon, starch grain size in pea seeds), chromosomal mutations and aneuploidy (Down, Klinefelter, Turner).'
  },
  {
    subject: 'Botany',
    chapter: 'Cell Cycle & Cell Division',
    target: 10,
    difficulty: 'Hard',
    promptContext: 'Detailed multi-statement questions on Prophase I stages of meiosis: Leptotene (compaction), Zygotene (synapsis, synaptonemal complex, bivalent formation), Pachytene (crossing over, recombinase enzyme), Diplotene (dissolution of synaptonemal complex, chiasmata appearance, oocyte arrest in dictyotene), Diakinesis (terminalization of chiasmata). Chromosome number (2n) and DNA content (C vs 2C vs 4C) transitions across G1, S, G2, Metaphase, Anaphase.'
  },
  {
    subject: 'Botany',
    chapter: 'Photosynthesis in Higher Plants',
    target: 10,
    difficulty: 'Hard',
    promptContext: 'Analytical questions on Light reaction: Z-scheme electron transport chain (PS II P680 to pheophytin, plastoquinone, cytochrome b6f complex, plastocyanin, PS I P700, ferredoxin, ferredoxin-NADP+ reductase). Chemiosmotic hypothesis proton accumulation in lumen, photolysis of water enzyme complex on inner thylakoid membrane. C4 pathway anatomy (Kranz anatomy, dimorphic chloroplasts, PEP carboxylase in mesophyll, RuBisCO in bundle sheath cells, lack of photorespiration).'
  },
  {
    subject: 'Botany',
    chapter: 'Respiration in Plants',
    target: 10,
    difficulty: 'Hard',
    promptContext: 'Tough questions on Glycolysis substrate-level phosphorylation reactions (1,3-bisphosphoglycerate to 3-phosphoglycerate, PEP to pyruvate), Krebs cycle dehydrogenase reactions generating NADH + H+ and FADH2, complex IV (cytochrome c oxidase) containing cytochromes a and a3 and two copper centers, electron transport inhibitors (rotenone, antimycin A, cyanide/CO), respiratory quotient (RQ) calculations for tripalmitin (0.7), carbohydrates (1.0), malic/organic acids (>1.0).'
  },

  // --- ZOOLOGY (5 Batches of 10-12 = ~55 Questions) ---
  {
    subject: 'Zoology',
    chapter: 'Human Reproduction & Reproductive Health',
    target: 10,
    difficulty: 'Hard',
    promptContext: 'Detailed questions on Spermatogenesis vs Oogenesis (polar body release at metaphase II upon sperm entry, unequal division), hormonal regulation of menstrual cycle (FSH surge follicle development, LH surge ovulation on day 14, corpus luteum progesterone secretion, negative feedback). Mechanisms of modern contraceptives (Cu-T releasing Cu ions suppressing motility and fertilizing capacity, LNG-20 hormone releasing making uterus unsuitable for implantation and cervix hostile to sperms, Saheli non-steroidal once-a-week pill with selective estrogen receptor modulation).'
  },
  {
    subject: 'Zoology',
    chapter: 'Neural Control & Coordination',
    target: 10,
    difficulty: 'Hard',
    promptContext: 'In-depth physiology of impulse conduction: Resting membrane potential (-70 mV) maintained by 3 Na+ out / 2 K+ in electrogenic Na+/K+ ATPase and high K+ leakage permeability. Action potential generation (+30 mV) via rapid voltage-gated Na+ channels opening, repolarization via voltage-gated K+ channel opening. Synaptic transmission: influx of Ca2+ ions into presynaptic terminal causing neurotransmitter (acetylcholine) vesicle exocytosis across synaptic cleft, excitatory vs inhibitory post-synaptic potentials.'
  },
  {
    subject: 'Zoology',
    chapter: 'Chemical Coordination and Integration',
    target: 10,
    difficulty: 'Hard',
    promptContext: 'Hormonal mechanism of action: Peptide/protein hormones (Insulin, Glucagon, Pituitary, PTH) binding membrane receptors and generating secondary messengers (cAMP, IP3, Ca2+). Steroid and iodothyronine hormones (Estrogen, Progesterone, Cortisol, Testosterone, Thyroxine) diffusing across membrane to bind intracellular nuclear receptors and regulate gene expression directly. RAAS system: Renin from JG cells converting angiotensinogen to angiotensin I, ACE converting to angiotensin II, stimulating aldosterone secretion from adrenal cortex.'
  },
  {
    subject: 'Zoology',
    chapter: 'Body Fluids and Circulation',
    target: 10,
    difficulty: 'Hard',
    promptContext: 'Tough analytical questions: Electrocardiogram (ECG) wave interpretations: P wave (atrial depolarization), QRS complex (ventricular depolarization leading to ventricular systole), T wave (ventricular repolarization). Calculating cardiac output (Heart rate x Stroke volume = 72 bpm x 70 mL = ~5 L/min). Rh incompatibility (Erythroblastosis fetalis in Rh- negative mother carrying Rh+ positive fetus in second pregnancy, anti-Rh antibody administration). Blood clotting cascade (thrombokinase converting prothrombin to thrombin, thrombin converting fibrinogen to fibrin polymers, role of Ca2+ ions).'
  },
  {
    subject: 'Zoology',
    chapter: 'Biotechnology: Principles and Processes',
    target: 10,
    difficulty: 'Hard',
    promptContext: 'Tough questions on Recombinant DNA technology: Restriction endonucleases recognizing specific palindromic sequences (EcoRI 5-GAATTC-3 cutting between G and A producing sticky ends). pBR322 vector features: origin of replication (ori), selectable markers (ampicillin resistance ampR, tetracycline resistance tetR), insertional inactivation (insertion at BamHI or SalI site in tetR gene causing loss of tetracycline resistance while retaining ampicillin resistance). Polymerase Chain Reaction (PCR) steps and temperature regimes: Denaturation (94-96 C), Annealing (50-60 C) with oligonucleotide primers, Extension (72 C) using thermostable Taq polymerase from Thermus aquaticus.'
  }
];

async function main() {
  console.log('Fetching existing questions from Supabase to ensure 100% deduplication...');
  const { data: existingRows, error: fetchErr } = await supabase
    .from('questions')
    .select('question_text, subject');

  if (fetchErr) {
    console.error('Error fetching existing questions:', fetchErr);
    process.exit(1);
  }

  const existingNormalizedSet = new Set();
  const currentSubjectCounts = { Botany: 0, Zoology: 0, Physics: 0, Chemistry: 0 };

  existingRows.forEach(r => {
    const norm = normalizeText(r.question_text);
    if (norm) existingNormalizedSet.add(norm);
    if (currentSubjectCounts[r.subject] !== undefined) {
      currentSubjectCounts[r.subject]++;
    }
  });

  console.log('Current Questions in Supabase:');
  console.log(`• Botany:    ${currentSubjectCounts.Botany}`);
  console.log(`• Zoology:   ${currentSubjectCounts.Zoology}`);
  console.log(`• Total DB:  ${existingRows.length}`);
  console.log(`• Total normalized set size: ${existingNormalizedSet.size}`);

  let totalInserted = 0;
  const newCounts = { Botany: 0, Zoology: 0 };

  for (const spec of BATCH_SPECS) {
    console.log(`\n------------------------------------------------------------`);
    console.log(`Generating batch for ${spec.subject} -> ${spec.chapter} (${spec.target} questions)...`);

    const prompt = `You are a Senior NEET-UG Biology Expert and Paper Setter for NTA.
Generate exactly ${spec.target} brand-new, 100% unique, TOUGH rank-decider NEET-UG MCQs strictly for ${spec.subject} on chapter "${spec.chapter}".

SPECIFICATIONS:
- Subject: ${spec.subject}
- Chapter: ${spec.chapter}
- Difficulty: ${spec.difficulty}
- Core Concepts & Directives: ${spec.promptContext}
- STRICT NEET FORMAT: Every question must be one of:
  1. Multi-statement evaluation ("Read the following statements... which are correct?")
  2. Assertion (A) & Reason (R) with standard 4 NEET choices
  3. Physiological process sequence/pathway analysis
  4. Numerical/stoichiometric calculations (e.g. recombination mapping, chromosome/chromatid/DNA count, ATP tally, cardiac output)
- Avoid simple direct definition recalls. Test deep conceptual understanding and fine NCERT line distinctions.
- Options must be 4 distinct, plausible choices.
- correct_option must be an integer index (0 for Option A, 1 for Option B, 2 for Option C, 3 for Option D).
- detailed_solution must give an exhaustive, crystal-clear explanation referencing NCERT Biology.
- formula_or_trick must be a short memorable high-yield NCERT takeaway or memory mnemonic.

FORMAT: Return ONLY a raw valid JSON array of ${spec.target} objects:
[
  {
    "question_text": "...",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct_option": 0,
    "detailed_solution": "...",
    "formula_or_trick": "..."
  }
]`;

    try {
      const rawJson = await callGemini(prompt);
      let parsed;
      try {
        parsed = JSON.parse(rawJson);
      } catch (pe) {
        const match = rawJson.match(/\[\s*\{[\s\S]*\}\s*\]/);
        if (match) parsed = JSON.parse(match[0]);
        else throw pe;
      }

      if (!Array.isArray(parsed) || parsed.length === 0) {
        console.warn(`  ⚠️ Invalid or empty array returned for ${spec.chapter}`);
        continue;
      }

      const rowsToInsert = [];
      for (const item of parsed) {
        if (!item.question_text || !Array.isArray(item.options) || item.options.length !== 4) continue;
        const cleanedText = cleanQuestionText(item.question_text);
        const norm = normalizeText(cleanedText);

        if (!norm || existingNormalizedSet.has(norm)) {
          console.log(`  ⏩ Skipping duplicate or invalid question: "${cleanedText.slice(0, 50)}..."`);
          continue;
        }

        existingNormalizedSet.add(norm);

        rowsToInsert.push({
          subject: spec.subject,
          chapter: spec.chapter,
          difficulty: spec.difficulty,
          mode_type: 'formula_practice', // Universal practice availability
          mock_set_number: null,
          is_pyq: false,
          question_text: cleanedText,
          options: item.options.map(opt => String(opt).trim()),
          correct_option: Number(item.correct_option) >= 0 && Number(item.correct_option) <= 3 ? Number(item.correct_option) : 0,
          detailed_solution: String(item.detailed_solution || '').trim(),
          formula_or_trick: item.formula_or_trick ? String(item.formula_or_trick).trim() : null,
          created_at: new Date().toISOString(),
        });
      }

      if (rowsToInsert.length > 0) {
        const { error: insertErr } = await supabase.from('questions').insert(rowsToInsert);
        if (insertErr) {
          console.error(`  ❌ Supabase insert error for ${spec.chapter}:`, insertErr);
        } else {
          totalInserted += rowsToInsert.length;
          newCounts[spec.subject] += rowsToInsert.length;
          console.log(`  ✅ Successfully inserted ${rowsToInsert.length} questions for ${spec.chapter}!`);
        }
      }

      // Small pause between batches
      await new Promise(r => setTimeout(r, 2000));
    } catch (err) {
      console.error(`  ❌ Failed batch for ${spec.chapter}:`, err.message);
      await new Promise(r => setTimeout(r, 3000));
    }
  }

  console.log('\n============================================================');
  console.log('🎉 BIOLOGY QUESTION GENERATION COMPLETED');
  console.log('============================================================');
  console.log(`• New Botany Questions Inserted:  +${newCounts.Botany}`);
  console.log(`• New Zoology Questions Inserted: +${newCounts.Zoology}`);
  console.log(`• Total Inserted:                 +${totalInserted}`);

  const { count: finalBotany } = await supabase.from('questions').select('*', { count: 'exact', head: true }).eq('subject', 'Botany');
  const { count: finalZoology } = await supabase.from('questions').select('*', { count: 'exact', head: true }).eq('subject', 'Zoology');
  const { count: finalTotal } = await supabase.from('questions').select('*', { count: 'exact', head: true });

  console.log(`\n📊 NEW UPDATED QUESTION TOTALS IN SUPABASE:`);
  console.log(`• Botany Total:  ${finalBotany} (was ${currentSubjectCounts.Botany})`);
  console.log(`• Zoology Total: ${finalZoology} (was ${currentSubjectCounts.Zoology})`);
  console.log(`• Total MCQs:    ${finalTotal}`);
  console.log('============================================================\n');
}

main().catch(err => {
  console.error('Fatal script error:', err);
  process.exit(1);
});
