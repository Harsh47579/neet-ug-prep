const { createClient } = require('@supabase/supabase-js');
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config({ path: '.env.local' });
const fs = require('fs');
const path = require('path');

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
const ai = new GoogleGenAI({ apiKey: geminiApiKey });

const TARGET_PER_CHAPTER = 14;

const SYLLABUS = {
  Physics: [
    { chapter: 'Electrostatics & Gauss Law', keyConcept: 'Gauss Law, electric flux, dipole moment, potential energy, capacitor with dielectric' },
    { chapter: 'Current Electricity & Kirchhoff Laws', keyConcept: 'Kirchhoff voltage and current law, potentiometer, meter bridge, internal resistance, drift velocity' },
    { chapter: 'Moving Charges & Magnetism', keyConcept: 'Biot-Savart law, Ampere circuital law, cyclotron frequency, Lorentz force, magnetic dipole moment' },
    { chapter: 'Electromagnetic Induction & AC', keyConcept: 'Faradays law, Lenz law, self and mutual inductance, LCR series resonance, quality factor' },
    { chapter: 'Ray Optics & Optical Instruments', keyConcept: 'Lens makers formula, total internal reflection, prism minimum deviation, compound microscope, telescope' },
    { chapter: 'Wave Optics & Interference', keyConcept: 'Youngs double slit experiment, fringe width, Huygens principle, Brewster angle, diffraction single slit' },
    { chapter: 'Dual Nature of Radiation & Photoelectric Effect', keyConcept: 'Einsteins photoelectric equation, threshold frequency, stopping potential, de Broglie wavelength' },
    { chapter: 'Atoms & Bohr Model', keyConcept: 'Bohr radius, energy levels of hydrogen, Rydberg formula, Lyman/Balmer/Paschen transitions' },
    { chapter: 'Nuclear Physics & Radioactivity', keyConcept: 'Mass defect, binding energy per nucleon, alpha/beta decay, half-life, nuclear fission and fusion' },
    { chapter: 'Semiconductor Electronics & Logic Gates', keyConcept: 'p-n junction diode forward/reverse bias, Zener diode regulator, NAND/NOR truth tables, LED, solar cell' },
    { chapter: 'Units, Dimensions & Kinematics', keyConcept: 'Dimensional analysis, equation of trajectory, projectile motion at angle theta, relative velocity, stopping distance' },
    { chapter: 'Laws of Motion & Friction', keyConcept: 'Newton laws, impulse, friction coefficient, banking of curved roads, tension in connected string pulleys' },
    { chapter: 'Work, Energy, Power & Collisions', keyConcept: 'Work-energy theorem, conservative vs non-conservative forces, elastic vs inelastic 1D collisions, power P = F.v' },
    { chapter: 'Rotational Dynamics & Moment of Inertia', keyConcept: 'Torque, angular momentum conservation, moment of inertia of ring/disc/sphere, rolling without slipping' },
    { chapter: 'Gravitation & Kepler Laws', keyConcept: 'Kepler laws of planetary motion, variation of g with altitude and depth, gravitational potential, escape velocity' },
    { chapter: 'Thermodynamics & Carnot Engine', keyConcept: 'First law delta Q = delta U + W, isothermal vs adiabatic PV^gamma, Carnot engine efficiency eta = 1 - T2/T1' },
    { chapter: 'Oscillations & Simple Harmonic Motion', keyConcept: 'SHM equation x = A sin(omega t), time period of spring and simple pendulum, kinetic and potential energy in SHM' },
    { chapter: 'Mechanical Waves & Doppler Effect', keyConcept: 'Speed of sound in gases, standing waves in open and closed organ pipes, fundamental frequency and harmonics' },
  ],
  Chemistry: [
    { chapter: 'Some Basic Concepts & Mole Concept', keyConcept: 'Molar mass, empirical vs molecular formula, molarity, molality, mole fraction, limiting reagent stoichiometry' },
    { chapter: 'Structure of Atom & Quantum Numbers', keyConcept: 'de Broglie wavelength, Heisenberg uncertainty principle, quantum numbers (n, l, m, s), Aufbau and Hund rule' },
    { chapter: 'Chemical Bonding & Molecular Orbital Theory', keyConcept: 'VSEPR molecular shapes, hybridization (sp, sp2, sp3, sp3d), MOT bond order and paramagnetism of O2/N2' },
    { chapter: 'Chemical Thermodynamics & Hess Law', keyConcept: 'First law, enthalpy of formation/combustion, Hess law, entropy, Gibbs free energy spontaneity delta G = delta H - T delta S' },
    { chapter: 'Chemical & Ionic Equilibrium', keyConcept: 'Le Chateliers principle, Kp vs Kc, pH of strong/weak acids, buffer solutions Henderson equation, solubility product Ksp' },
    { chapter: 'Redox Reactions & Electrochemistry', keyConcept: 'Nernst equation Ecell = E0 - (0.0591/n)logQ, Faraday laws of electrolysis, Kohlrausch law of independent migration' },
    { chapter: 'Chemical Kinetics & Arrhenius Equation', keyConcept: 'Zero and first order rate equations, half-life t1/2 = 0.693/k, Arrhenius equation k = A exp(-Ea/RT), catalysts' },
    { chapter: 'Solutions & Colligative Properties', keyConcept: 'Raoults law, relative lowering of vapor pressure, boiling point elevation, freezing point depression, van t Hoff factor i' },
    { chapter: 'p-Block Elements (Group 15, 16, 17, 18)', keyConcept: 'Nitrogen oxides, oxoacids of phosphorus and sulphur, interhalogen compounds, xenon fluorides structure and geometry' },
    { chapter: 'd- and f-Block Elements & Coordination Compounds', keyConcept: 'Electronic configuration, variable oxidation states, lanthanoid contraction, Werner theory, crystal field theory (CFT), IUPAC' },
    { chapter: 'Haloalkanes & Haloarenes ($S_N1$ & $S_N2$)', keyConcept: 'SN1 vs SN2 mechanism and stereochemistry, optical activity inversion vs racemization, elimination vs substitution' },
    { chapter: 'Alcohols, Phenols & Ethers', keyConcept: 'Hydroboration-oxidation, Lucas test, Reimer-Tiemann and Kolbe reaction of phenol, Williamsons ether synthesis' },
    { chapter: 'Aldehydes, Ketones & Carboxylic Acids', keyConcept: 'Nucleophilic addition, Tollens and Fehlings test, Aldol condensation, Cannizzaro reaction, Hell-Volhard-Zelinsky (HVZ)' },
    { chapter: 'Amines & Diazonium Salts', keyConcept: 'Basic strength in gas vs aqueous medium, Hinsberg test, Hoffmann bromamide degradation, Sandmeyer and diazo coupling' },
    { chapter: 'Biomolecules & Polymers', keyConcept: 'D/L configuration of glucose and fructose, peptide bond, alpha-helix vs beta-pleated sheet, denaturation of proteins, RNA/DNA' },
  ],
  Botany: [
    { chapter: 'Biological Classification & Monera/Fungi', keyConcept: 'Five kingdom system, Archaebacteria vs Eubacteria, Mycoplasma, Chrysophytes, Dinoflagellates, Lichens, Ascomycetes vs Basidiomycetes' },
    { chapter: 'Plant Kingdom: Algae to Angiosperms', keyConcept: 'Chlorophyceae, Phaeophyceae, Rhodophyceae pigments, Bryophyte alternation of generations, Pteridophyte heterospory, Gymnosperm ovule' },
    { chapter: 'Morphology & Anatomy of Flowering Plants', keyConcept: 'Modifications of root, stem, leaf; phyllotaxy; racemose vs cymose; floral formula; open vs closed vascular bundles; secondary growth' },
    { chapter: 'Cell: Unit of Life & Organelles', keyConcept: 'Prokaryotic vs eukaryotic cell, Fluid mosaic model of plasma membrane, endomembrane system, mitochondria, chloroplast 70S/80S' },
    { chapter: 'Cell Cycle & Cell Division (Meiosis)', keyConcept: 'Phases of cell cycle (G1, S, G2, M), prophase I sub-stages (leptotene, zygotene, pachytene crossing over, diplotene chiasmata), cytokinesis' },
    { chapter: 'Photosynthesis: Light Reactions & C3/C4 Cycle', keyConcept: 'PS I and PS II Z-scheme, photophosphorylation, Calvin C3 cycle (RuBisCO carboxylation), C4 Hatch-Slack Kranz anatomy, photorespiration' },
    { chapter: 'Respiration in Plants (Glycolysis & Krebs)', keyConcept: 'EMP pathway glycolysis steps, oxidative decarboxylation of pyruvate, TCA cycle ATP/NADH yield, oxidative phosphorylation complexes I-V' },
    { chapter: 'Plant Growth & Phytohormones', keyConcept: 'Auxin apical dominance, Gibberellin bolting, Cytokinin cell division, Ethylene fruit ripening, Abscisic acid (ABA) stress hormone' },
    { chapter: 'Sexual Reproduction in Flowering Plants', keyConcept: 'Microsporogenesis, megasporogenesis, 7-celled 8-nucleate female gametophyte, double fertilization (syngamy + triple fusion), endosperm development' },
    { chapter: 'Principles of Inheritance & Variation', keyConcept: 'Mendelian monohybrid/dihybrid ratios, incomplete dominance, codominance (ABO blood groups), chromosomal theory, linkage vs crossing over' },
    { chapter: 'Molecular Basis of Inheritance (DNA & RNA)', keyConcept: 'Structure of DNA double helix, Meselson-Stahl experiment, DNA replication semiconservative, transcription unit, genetic code features, translation' },
    { chapter: 'Ecology: Ecosystem & Biodiversity', keyConcept: 'Food chains, ecological pyramids (energy always upright), nutrient cycling, species-area relationship S=CA^z, biodiversity loss (Evil Quartet)' },
  ],
  Zoology: [
    { chapter: 'Animal Kingdom: Non-Chordates to Chordates', keyConcept: 'Basis of classification (symmetry, coelom, germ layers), Porifera, Coelenterata, Platyhelminthes flame cells, Annelida, Arthropoda, Chordata classes' },
    { chapter: 'Structural Organisation: Tissues & Cockroach', keyConcept: 'Simple and compound epithelial tissues, tight/adhering/gap junctions, connective tissue (areolar, adipose, bone, cartilage), periplaneta anatomy' },
    { chapter: 'Breathing & Exchange of Gases', keyConcept: 'Mechanism of breathing, respiratory volumes and capacities (TV, IRV, ERV, RV, VC, TLC), oxygen-haemoglobin dissociation curve and Bohr effect' },
    { chapter: 'Body Fluids & Circulation (Cardiac Cycle)', keyConcept: 'ABO and Rh grouping, erythroblastosis foetalis, cardiac cycle events, ECG waves (P, QRS, T), double circulation, regulation of cardiac activity' },
    { chapter: 'Excretory Products & Elimination (Nephron)', keyConcept: 'Ammonotelic vs ureotelic vs uricotelic, nephron structure and function, counter-current mechanism in Henle loop and vasa recta, RAAS and ANF' },
    { chapter: 'Locomotion & Movement (Sliding Filament)', keyConcept: 'Types of movements, structure of contractile proteins (actin and myosin), sliding filament mechanism of muscle contraction, skeletal joints' },
    { chapter: 'Neural Control & Conduction of Impulse', keyConcept: 'Neuron structure, generation and conduction of nerve impulse (action potential, Na+/K+ pump), chemical synapse neurotransmitters, reflex arc' },
    { chapter: 'Chemical Coordination & Hormones', keyConcept: 'Hypothalamus and pituitary hormones, thyroid (T3, T4), parathyroid (PTH calcium balance), adrenal cortex and medulla, insulin and glucagon' },
    { chapter: 'Human Reproduction & Embryonic Development', keyConcept: 'Spermatogenesis vs oogenesis, menstrual cycle hormonal regulation (FSH, LH surge, progesterone), fertilization, blastocyst implantation' },
    { chapter: 'Reproductive Health & ART', keyConcept: 'Contraceptive methods (natural, barrier, IUDs, oral pills Saheli), MTP guidelines, sexually transmitted infections, ART (IVF, ZIFT, GIFT, ICSI, IUI)' },
    { chapter: 'Evolution & Hardy-Weinberg Equilibrium', keyConcept: 'Origin of life, homologous vs analogous organs, adaptive radiation (Darwins finches), natural selection types, Hardy-Weinberg p2 + 2pq + q2 = 1' },
    { chapter: 'Human Health & Disease (Immunity & AIDS)', keyConcept: 'Innate vs acquired immunity, cell-mediated vs humoral immunity, antibody structure, active vs passive immunity, life cycle of HIV, cancer oncogenes' },
    { chapter: 'Biotechnology: Principles & Recombinant DNA', keyConcept: 'Restriction endonucleases EcoRI palindromic sequence, cloning vectors pBR322 selectable markers (ampR, tetR), competent host, PCR steps (denaturation, annealing, extension)' },
    { chapter: 'Biotechnology Applications & Transgenics', keyConcept: 'Bt crops and Cry protein specificity, RNA interference (RNAi) in Meloidogyne incognita, genetically engineered insulin (Humulin chain A, B, C-peptide), gene therapy' },
  ],
};

function normalizeText(text) {
  if (!text) return '';
  return text
    .replace(/^\[.*?\]\s*/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

async function callGeminiForQuestions(subject, chapter, keyConcept, count, existingNormalizedSet) {
  const prompt = `You are a Senior Question Author for the NTA NEET UG Medical Entrance Examination.
Generate ${count} authentic, 100% unique, NCERT Class 11/12 based MCQs for:
Subject: "${subject}"
Chapter: "${chapter}"
Topics: ${keyConcept}

Quality Rules:
1. Every question must be distinct and NCERT line-accurate.
2. Mix of direct MCQs, Statement I & II, and Assertion-Reason questions.
3. Wrap scientific/math symbols in KaTeX ($...$).
4. Return strictly a JSON array of ${count} objects:
[
  {
    "subject": "${subject}",
    "chapter": "${chapter}",
    "difficulty": "Easy" | "Medium" | "Hard",
    "mode_type": "formula_practice" | "story_based",
    "is_pyq": true | false,
    "pyq_year": "NEET 2023" | null,
    "question_text": "NCERT question text without any bracket prefixes",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct_option": 0 | 1 | 2 | 3,
    "detailed_solution": "NCERT scientific explanation with formulas in $",
    "formula_or_trick": "Concise key formula or mnemonic trick"
  }
]
Output pure JSON array only.`;

  // Use fast, reliable models in order
  const models = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-2.5-flash'];

  for (const model of models) {
    try {
      const callPromise = ai.models.generateContent({
        model,
        contents: prompt,
      });
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 8000));
      const res = await Promise.race([callPromise, timeoutPromise]);

      let text = res.text?.trim() || '';
      if (text.startsWith('```json')) text = text.replace(/^```json\s*/, '').replace(/```\s*$/, '');
      if (text.startsWith('```')) text = text.replace(/^```\s*/, '').replace(/```\s*$/, '');

      const parsed = JSON.parse(text);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const uniqueItems = [];
        for (const item of parsed) {
          if (!item.question_text || !Array.isArray(item.options) || item.options.length !== 4) continue;
          // Strip any artificial brackets if present
          item.question_text = item.question_text.replace(/^\[.*?\]\s*/, '').trim();
          const norm = normalizeText(item.question_text);
          if (!existingNormalizedSet.has(norm)) {
            existingNormalizedSet.add(norm);
            uniqueItems.push(item);
          }
        }
        return uniqueItems;
      }
    } catch (err) {
      // try next model
    }
  }

  return [];
}

async function main() {
  console.log('=== Step 1: Loading existing questions from Supabase ===');
  let existing = [];
  let page = 0;
  const pageSize = 1000;
  while (true) {
    const { data, error } = await supabase.from('questions').select('*').range(page * pageSize, (page + 1) * pageSize - 1);
    if (error || !data || data.length === 0) break;
    existing = existing.concat(data);
    page++;
  }

  console.log(`Currently in database: ${existing.length} questions`);

  const seenNormalizedSet = new Set();
  const chapterCountMap = new Map();

  for (const q of existing) {
    seenNormalizedSet.add(normalizeText(q.question_text));
    const chKey = `${q.subject}___${q.chapter}`;
    chapterCountMap.set(chKey, (chapterCountMap.get(chKey) || 0) + 1);
  }

  console.log('\n=== Step 2: Generating fresh, unique questions per chapter ===');
  let totalInserted = 0;

  for (const [subject, chapters] of Object.entries(SYLLABUS)) {
    console.log(`\n--- Processing ${subject} (${chapters.length} chapters) ---`);

    for (const chObj of chapters) {
      const chKey = `${subject}___${chObj.chapter}`;
      const currentCount = chapterCountMap.get(chKey) || 0;
      const needed = Math.max(0, TARGET_PER_CHAPTER - currentCount);

      if (needed === 0) {
        console.log(`  ✓ ${chObj.chapter}: has ${currentCount} questions`);
        continue;
      }

      console.log(`  + Generating ${needed} questions for "${chObj.chapter}" (current: ${currentCount})...`);

      // Generate in batches of up to 4
      let generatedForChapter = 0;
      let attempts = 0;

      while (generatedForChapter < needed && attempts < 5) {
        attempts++;
        const batchToRequest = Math.min(4, needed - generatedForChapter);
        const questions = await callGeminiForQuestions(
          subject,
          chObj.chapter,
          chObj.keyConcept,
          batchToRequest,
          seenNormalizedSet
        );

        if (questions.length > 0) {
          const { error } = await supabase.from('questions').insert(questions);
          if (!error) {
            totalInserted += questions.length;
            generatedForChapter += questions.length;
            chapterCountMap.set(chKey, (chapterCountMap.get(chKey) || 0) + questions.length);
            process.stdout.write(`    [${generatedForChapter}/${needed}] inserted...\r`);
          }
        }
      }

      console.log(`    -> Done. Total for "${chObj.chapter}": ${chapterCountMap.get(chKey)}`);
    }
  }

  console.log(`\n=== Generation Complete: Added ${totalInserted} new unique questions ===`);

  const { count: finalTotal } = await supabase.from('questions').select('*', { count: 'exact', head: true });
  console.log(`Final unique questions count in Supabase: ${finalTotal}`);

  console.log('\n=== Step 3: Updating local data/seed_questions_all.json backup ===');
  let fullList = [];
  page = 0;
  while (true) {
    const { data } = await supabase.from('questions').select('*').range(page * pageSize, (page + 1) * pageSize - 1);
    if (!data || data.length === 0) break;
    fullList = fullList.concat(data);
    page++;
  }

  fs.writeFileSync(
    path.join(process.cwd(), 'data', 'seed_questions_all.json'),
    JSON.stringify(fullList, null, 2)
  );
  console.log(`Saved ${fullList.length} verified unique questions to data/seed_questions_all.json`);
}

main().catch(console.error);
