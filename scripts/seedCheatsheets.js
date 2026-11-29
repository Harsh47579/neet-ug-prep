/**
 * NEET UG 2027 - Complete Exhaustive NCERT Quick-Revision Handbook (70 Modules)
 * 1. Organic Chemistry NCERT Master Kit (16 Cards)
 * 2. Inorganic & Physical Chemistry (16 Cards)
 * 3. Physics Complete Formula & Graph Sheet (18 Cards)
 * 4. Botany & Zoology High-Yield Tables & Mnemonics (20 Cards)
 * Formatted with crisp KaTeX math ($...$), structured tables, mnemonics, and NCERT page references.
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const COMPREHENSIVE_CHEATSHEETS = [
  // =========================================================================
  // 1. ORGANIC CHEMISTRY NCERT MASTER KIT (16 CARDS)
  // =========================================================================
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: Reagents Master Kit (Part 1 - Reductions)',
    title: 'All NCERT Reducing Agents: LiAlH4, NaBH4, DIBAL-H, Clemmensen, Wolff-Kishner',
    key_formulas: [
      '\\text{LiAlH}_4\\text{ (Ether): Strongest reducer } \\implies R\\text{COOH}, R\\text{COOR}, R\\text{CONH}_2, R\\text{CHO}, R\\text{COR} \\rightarrow \\text{Alcohols/Amines}',
      '\\text{NaBH}_4\\text{ (EtOH/H}_2\\text{O): Selective reducer } \\implies \\text{Only reduces Aldehydes, Ketones, & Acyl Chlorides (Does NOT reduce Esters or Acids)}',
      '\\text{DIBAL-H } (-78^\\circ\\text{C}): R\\text{-CN} \\xrightarrow{\\text{DIBAL-H, } H_3O^+} R\\text{-CHO}; \\quad R\\text{-COOR} \\xrightarrow{\\text{DIBAL-H, } H_3O^+} R\\text{-CHO}',
      '\\text{Rosenmund Reduction: } R\\text{-COCl} + H_2 \\xrightarrow{\\text{Pd/BaSO}_4, \\text{ quinoline}} R\\text{-CHO} \\quad [\\text{Pd poisoned with } BaSO_4]',
      '\\text{Clemmensen (Acidic): } >\\text{C=O} \\xrightarrow{\\text{Zn-Hg / conc. HCl}} >\\text{CH}_2 \\quad [\\text{Sensitive to acid-labile groups}]',
      '\\text{Wolff-Kishner (Basic): } >\\text{C=O} \\xrightarrow{\\text{NH}_2\\text{NH}_2 / \\text{KOH, ethylene glycol, } \\Delta} >\\text{CH}_2 + N_2\\uparrow',
      '\\text{Stephen Reduction: } R\\text{-CN} \\xrightarrow{1.\\; SnCl_2 + HCl} R\\text{-CH=NH}\\cdot HCl \\xrightarrow{2.\\; H_3O^+} R\\text{-CHO}',
    ],
    mnemonics: 'Reduction Rules: LiAlH4 reduces EVERYTHING except isolated C=C. NaBH4 touches only C=O of aldehydes & ketones. If molecule has base-sensitive group (like ester/ester-like), use Clemmensen (acidic); if acid-sensitive (like -OH or acetal), use Wolff-Kishner (basic)!',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 8: DIBAL-H at -78 deg C converts esters and nitriles cleanly into aldehydes without over-reduction to alcohols.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: Reagents Master Kit (Part 2 - Oxidations)',
    title: 'All NCERT Oxidizing Agents: PCC, PDC, Jones, KMnO4, Ozonolysis & Tests',
    key_formulas: [
      '\\text{PCC / PDC (in } CH_2Cl_2): 1^\\circ\\text{-Alcohol} \\rightarrow \\text{Aldehyde (STOPS at aldehyde)}; \\quad 2^\\circ\\text{-Alcohol} \\rightarrow \\text{Ketone}',
      '\\text{Jones Reagent (} CrO_3 / H_2SO_4 \\text{ in acetone): } 1^\\circ\\text{-Alcohol} \\rightarrow \\text{Carboxylic Acid}; \\quad 2^\\circ\\text{-Alcohol} \\rightarrow \\text{Ketone}',
      '\\text{Alkaline } KMnO_4 / \\Delta: \\text{Alkylbenzenes with } \\ge 1\\; \\alpha\\text{-H (Toluene, Cumene, etc.)} \\xrightarrow{KMnO_4/KOH, \\Delta, H^+} \\text{Benzoic Acid}',
      '\\text{Reductive Ozonolysis: } >\\text{C=C}< \\xrightarrow{1.\\; O_3 \\quad 2.\\; Zn/H_2O} >\\text{C=O} + \\text{O=C}< \\quad [\\text{Identifies double bond position}]',
      '\\text{Oxidative Ozonolysis: } >\\text{C=C}< \\xrightarrow{1.\\; O_3 \\quad 2.\\; H_2O_2} \\text{Aldehydes get oxidized to Carboxylic Acids}',
      '\\text{Tollens Reagent } [Ag(NH_3)_2]^+OH^-: R\\text{-CHO} \\rightarrow R\\text{-COO}^- + 2Ag\\downarrow\\text{ (Silver Mirror Test)}',
      '\\text{Fehling Solution (A+B): } R\\text{-CHO} + 2Cu^{2+} + 5OH^- \\rightarrow RCOO^- + Cu_2O\\downarrow\\text{ (Red ppt)} \\quad [\\text{Aromatic aldehydes DO NOT reduce Fehling}]',
    ],
    mnemonics: 'Oxidation shortcut: tertiary-butylbenzene has ZERO alpha-hydrogens, so it shows NO reaction with KMnO4/Delta! Tollens is reduced by ALL aldehydes + Formic acid + alpha-hydroxy ketones (fructose).',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 8: Benzaldehyde reduces Tollens reagent to give a bright silver mirror, but does NOT reduce Fehling solution.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: Named Reactions 1 (Carbonyls)',
    title: 'Aldol, Cross-Aldol, Cannizzaro, Benzoin & Haloform Reactions',
    key_formulas: [
      '\\text{Aldol Condensation: } 2 CH_3\\text{CHO} \\xrightarrow{\\text{dil. NaOH}} CH_3\\text{-CH(OH)-CH}_2\\text{CHO} \\xrightarrow{\\Delta, -H_2O} CH_3\\text{-CH=CH-CHO (Crotonaldehyde)}',
      '\\text{Requirement for Aldol: At least ONE } \\alpha\\text{-hydrogen on carbonyl carbon}',
      '\\text{Cross-Aldol: Two different aldehydes/ketones with } \\alpha\\text{-H yield mixture of 4 products (2 self + 2 cross)}',
      '\\text{Cannizzaro (Disproportionation): } 2 H\\text{CHO} \\xrightarrow{50\\%\\; \\text{conc. KOH}} CH_3\\text{OH} + H\\text{COOK} \\quad [\\text{Requires NO } \\alpha\\text{-H}]',
      '\\text{Haloform Reaction: } R\\text{-COCH}_3 \\text{ or } R\\text{-CH(OH)CH}_3 \\xrightarrow{X_2 / NaOH} R\\text{COONa} + CHX_3\\downarrow\\text{ (Yellow } CHI_3\\text{ for iodoform)}',
    ],
    mnemonics: 'Aldol vs Cannizzaro: Has alpha-H -> ALDOL (dilute base). NO alpha-H -> CANNIZZARO (concentrated base, self redox gives 1 alcohol + 1 acid salt).',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 8: Formaldehyde, Benzaldehyde, and 2,2-dimethylpropanal (neopentanal) lack alpha-hydrogens and undergo Cannizzaro reaction.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: Named Reactions 2 (Phenols & Ethers)',
    title: 'Reimer-Tiemann, Kolbe Synthesis, Williamson Ether Synthesis',
    key_formulas: [
      '\\text{Reimer-Tiemann Reaction: } \\text{Phenol} + CHCl_3 + 3 NaOH \\xrightarrow{60^\\circ\\text{C}} \\text{Salicylaldehyde (major } o\\text{-isomer)} + 3 NaCl + 2 H_2O',
      '\\text{Intermediate in Reimer-Tiemann: Dichlorocarbene } (:CCl_2) \\text{ as neutral electrophile}',
      '\\text{Kolbe Reaction: } \\text{Sodium phenoxide} + CO_2 \\xrightarrow{4-7\\text{ atm}, 400\\text{ K}} \\text{Sodium salicylate} \\xrightarrow{H^+} \\text{Salicylic acid (Aspirin precursor)}',
      '\\text{Williamson Ether Synthesis: } R\\text{-ONa} + R\'\\text{-X} \\rightarrow R\\text{-O-}R\' + NaX \\quad [S_N2\\text{ mechanism; } R\'\\text{-X must be } 1^\\circ]',
      '\\text{Williamson Failure: If } R\'\\text{-X is } 3^\\circ, \\text{ alkoxide acts as strong base } \\implies \\text{ELIMINATION (alkene) is 100\\% major product!}',
    ],
    mnemonics: 'Reimer-Tiemann gives Salicylaldehyde (Chloroform). If CCl4 is used instead of CHCl3, Salicylic acid is formed! Williamson: use 1-deg halide + 3-deg alkoxide to make t-butyl ether.',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 7: Salicylic acid acetylated with acetic anhydride in presence of acid yields Aspirin (acetylsalicylic acid).',
  },
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: Named Reactions 3 (Nitrogen Compounds)',
    title: 'Gabriel Phthalimide, Hoffmann Bromamide, Carbylamine & Sandmeyer',
    key_formulas: [
      '\\text{Gabriel Phthalimide: } \\text{Phthalimide} \\xrightarrow{KOH} \\text{Potassium phthalimide} \\xrightarrow{R-X} N\\text{-alkylphthalimide} \\xrightarrow{NaOH(aq)} 1^\\circ\\text{-Aliphatic Amine}',
      '\\text{Gabriel Limitation: Aromatic } 1^\\circ\\text{ amines (aniline) CANNOT be prepared (aryl halides do not undergo } S_N2)',
      '\\text{Hoffmann Bromamide Degradation: } R\\text{-CONH}_2 + Br_2 + 4 NaOH \\rightarrow R\\text{-NH}_2 + Na_2CO_3 + 2 NaBr + 2 H_2O',
      '\\text{Degradation rule: Primary amine product has ONE LESS CARBON than starting primary amide}',
      '\\text{Carbylamine Test: } R\\text{-NH}_2 / Ar\\text{-NH}_2 + CHCl_3 + 3 KOH(alc) \\xrightarrow{\\Delta} R\\text{-NC (Foul-smelling Isocyanide)}',
      '\\text{Sandmeyer Reaction: } Ar\\text{-N}_2^+Cl^- \\xrightarrow{Cu_2Cl_2/HCl} Ar\\text{-Cl} + N_2\\uparrow; \\quad \\xrightarrow{Cu_2Br_2/HBr} Ar\\text{-Br}; \\quad \\xrightarrow{CuCN/KCN} Ar\\text{-CN}',
    ],
    mnemonics: 'Hoffmann steps: 1 mole Amide requires 1 mole Br2 and 4 moles NaOH (NEET stoichiometry favorite!). Carbylamine test is positive ONLY for primary (1-deg) amines.',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 9: Hinsberg reagent (Benzenesulphonyl chloride) distinguishes 1-deg (soluble in alkali), 2-deg (insoluble in alkali), and 3-deg amines (no reaction).',
  },
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: General Organic Chemistry (GOC 1 - Electronic Effects)',
    title: 'Inductive (+I/-I), Mesomeric (+M/-M), and Hyperconjugation Orders',
    key_formulas: [
      '+I\\text{ Order: } -O^- > -COO^- > -C(CH_3)_3 > -CH(CH_3)_2 > -CH_2CH_3 > -CH_3 > -T > -D > -H',
      '-I\\text{ Order: } -NF_3^+ > -NR_3^+ > -NH_3^+ > -NO_2 > -SO_3H > -CN > -CHO > -COOH > -F > -Cl > -Br > -I > -OR > -OH > -NH_2 > -C_6H_5',
      '+M\\text{ Order: } -O^- > -NH_2 > -NHR > -OH > -OR > -NHCOR > -OCOR > -Ph > -F > -Cl > -Br > -I',
      '-M\\text{ Order: } -NO_2 > -CN > -SO_3H > -CHO > >C=O > -COCl > -COOR > -CONH_2 > -COO^-',
      '\\text{Hyperconjugation (Baker-Nathan): Stability } \\propto \\text{Number of } \\alpha\\text{-hydrogens}',
    ],
    mnemonics: 'Mesomeric effect ALWAYS dominates over inductive effect, EXCEPT for HALOGENS (-I dominates +M; halogens are ortho/para directing but deactivating!).',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 12 (Class 11): Carbocation stability: 3-deg > 2-deg > 1-deg > methyl. Carbanion stability: methyl > 1-deg > 2-deg > 3-deg.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: General Organic Chemistry (GOC 2 - Acidic & Basic Strength)',
    title: 'Acidic Strength of Phenols/Acids & Basic Strength of Amines in Water vs Gas',
    key_formulas: [
      '\\text{Acidic Strength: } K_a \\propto -I, -M \\propto \\frac{1}{+I, +M} \\propto \\text{Stability of conjugate base}',
      '\\text{Ortho-Effect in Benzoic Acid: Ortho-substituted benzoic acids are STRONGER acids than meta/para due to SIR}',
      '\\text{Picric acid (2,4,6-trinitrophenol) is stronger than carbonic acid and decomposes } NaHCO_3 \\text{ releasing } CO_2',
      '\\text{Basic Strength of Aliphatic Amines in Gas Phase: } 3^\\circ > 2^\\circ > 1^\\circ > NH_3 \\quad [\\text{Purely +I inductive effect}]',
      '\\text{Basic Strength in Aqueous Phase (Methyl group): } 2^\\circ > 1^\\circ > 3^\\circ > NH_3 \\quad [(CH_3)_2NH > CH_3NH_2 > (CH_3)_3N > NH_3 \\implies \\mathbf{213}]',
      '\\text{Basic Strength in Aqueous Phase (Ethyl group): } 2^\\circ > 3^\\circ > 1^\\circ > NH_3 \\quad [(C_2H_5)_2NH > (C_2H_5)_3N > C_2H_5NH_2 > NH_3 \\implies \\mathbf{231}]',
    ],
    mnemonics: 'Aqueous Amine Basic Order Code: Methyl is smaller -> 213 (2-deg > 1-deg > 3-deg). Ethyl is bulkier -> 231 (2-deg > 3-deg > 1-deg). Secondary amine is ALWAYS the strongest in water!',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 9: Aniline is a weaker base than ammonia because the lone pair of nitrogen is delocalized over the benzene ring (+M resonance).',
  },
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: Aromaticity & Isomerism Master Kit',
    title: 'Huckel (4n+2) Rule, Anti-Aromaticity, Geometrical & Optical Isomerism',
    key_formulas: [
      '\\text{Aromatic: Cyclic, Planar, Fully conjugated, possesses } (4n+2)\\; \\pi\\text{ electrons } (n = 0, 1, 2, \\dots \\implies 2, 6, 10, 14\\; \\pi e^-)',
      '\\text{Anti-Aromatic: Cyclic, Planar, Fully conjugated, possesses } 4n\\; \\pi\\text{ electrons } (4, 8, 12\\; \\pi e^-) \\implies \\text{EXTREMELY UNSTABLE}',
      '\\text{Stability Order: Aromatic } > \\text{Non-Aromatic } > \\text{Anti-Aromatic}',
      '\\text{Number of Optical Isomers: Molecule with } n \\text{ asymmetric carbons (no symmetry)} \\implies 2^n \\text{ enantiomers, } 0 \\text{ meso}',
      '\\text{Molecule with even } n \\text{ and plane of symmetry: } a = 2^{n-1}, \\quad m = 2^{(n/2)-1}, \\quad \\text{Total} = a + m',
    ],
    mnemonics: 'Tropylium cation (7-membered ring with positive charge) has 6 pi electrons -> Aromatic & exceptionally stable! Cyclooctatetraene (COT) adopts non-planar TUB conformation to avoid anti-aromaticity.',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 13 (Class 11): Cyclopentadienyl anion possesses 6 pi electrons (4 from double bonds + 2 from lone pair) and is aromatic.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: Hydrocarbons (Alkanes, Alkenes & Alkynes)',
    title: 'Wurtz, Markownikoff vs Kharasch Anti-Markownikoff & Acidity of Alkynes',
    key_formulas: [
      '\\text{Wurtz Reaction: } 2 R\\text{-X} + 2 Na \\xrightarrow{\\text{dry ether}} R\\text{-}R + 2 NaX \\quad [\\text{Best for symmetrical even-carbon alkanes}]',
      '\\text{Kolbe Electrolysis: } 2 R\\text{COOK} + 2 H_2O \\xrightarrow{\\text{electrolysis}} R\\text{-}R + 2 CO_2\\uparrow (\\text{at anode}) + H_2\\uparrow + 2 KOH (\\text{at cathode})',
      '\\text{Markownikoff Rule: Electrophile } H^+ \\text{ attaches to carbon with MORE H\'s; nucleophile } X^- \\text{ attaches to MORE substituted carbocation}',
      '\\text{Anti-Markownikoff (Peroxide/Kharasch): } R\\text{-CH=CH}_2 + HBr \\xrightarrow{\\text{organic peroxide}} R\\text{-CH}_2\\text{-CH}_2\\text{-Br} \\quad [\\mathbf{ONLY}\\text{ with } HBr!]',
      '\\text{Terminal Alkyne Acidity: } R\\text{-C}\\equiv\\text{C-H} + NaNH_2 \\rightarrow R\\text{-C}\\equiv\\text{C}^-Na^+ + NH_3\\uparrow \\quad [sp\\text{ carbon is } 50\\% \\text{ s-character}]',
    ],
    mnemonics: 'Peroxide effect operates EXCLUSIVELY with HBr. For HCl and HI, free radical chain steps are endothermic, so Markownikoff addition occurs even in presence of peroxide!',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 13: Ozonolysis of alkynes yields diketones (or carboxylic acids upon hydrolysis); hydration of ethyne with Hg2+/H2SO4 gives Acetaldehyde.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: Haloalkanes & Haloarenes',
    title: 'SN1 vs SN2 Mechanisms, Saytzeff vs Hofmann, and Aryl Halide Unreactivity',
    key_formulas: [
      'S_N1: \\text{Two steps, Carbocation intermediate, Racemisation, Reactivity: } 3^\\circ > 2^\\circ > 1^\\circ > CH_3X; \\quad \\text{Favored by polar protic solvents}',
      'S_N2: \\text{One step, Pentacoordinate transition state, Walden Inversion, Reactivity: } CH_3X > 1^\\circ > 2^\\circ > 3^\\circ; \\quad \\text{Favored by polar aprotic solvents}',
      '\\text{Saytzeff Elimination: Base removes } \\beta\\text{-H from MORE substituted carbon } \\implies \\text{More substituted, stable alkene}',
      '\\text{Hofmann Elimination: With bulky bases (like } t\\text{-BuOK) or quaternary ammonium salts } \\implies \\text{LESS substituted alkene is major}',
      '\\text{Aryl Halide Unreactivity: C-X bond has partial double bond character (resonance), } sp^2 \\text{ carbon is more electronegative, instability of phenyl cation}',
    ],
    mnemonics: 'SN2 mechanism: nucleophile attacks from OPPOSITE side of leaving group causing complete inversion of configuration (like an umbrella turning inside out in storm).',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 6: Chlorobenzene reacts with aqueous NaOH only under extreme Dow process conditions (623 K and 300 atm) to yield phenol.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: Alcohols, Phenols & Ethers',
    title: 'Lucas Test, Victor Meyer, Esterification, Pinacol & Ether Cleavage',
    key_formulas: [
      '\\text{Lucas Test (anhydrous } ZnCl_2 + \\text{conc. HCl}): 3^\\circ\\text{-Alcohol } \\rightarrow \\text{Immediate turbidity}; \\; 2^\\circ \\rightarrow 5\\text{ mins}; \\; 1^\\circ \\rightarrow \\text{No turbidity at room temp}',
      '\\text{Esterification: } R\\text{COOH} + R\'\\text{OH} \\xrightleftharpoons{H^+} R\\text{COOR}\' + H_2O \\quad [\\text{O of ester comes strictly from ALCOHOL, not acid!}]',
      '\\text{Cleavage of Ethers with HI (Cold): } R\\text{-O-}R\' + HI \\rightarrow R\\text{-I} + R\'\\text{-OH} \\quad [S_N2\\text{: Iodide attacks LESS sterically hindered alkyl group}]',
      '\\text{Exception: If one alkyl group is } 3^\\circ\\text{ (e.g. tert-butyl methyl ether), mechanism is } S_N1 \\implies \\text{Tert-butyl iodide is formed!}',
      '\\text{Phenol + Bromine Water: Gives 2,4,6-tribromophenol (white ppt); in non-polar } CS_2, \\text{ yields predominantly } p\\text{-bromophenol}',
    ],
    mnemonics: 'Ethers with HI: 1-deg or 2-deg alkyl groups -> SN2 (I- attaches to smaller carbon). If ANY group is 3-deg -> SN1 (I- attaches to 3-deg carbon because of stable carbocation).',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 7: Acidic dehydration of ethanol with conc. H2SO4 at 413 K gives Diethyl ether; at 443 K it gives Ethene.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: Aldehydes & Ketones',
    title: 'Nucleophilic Addition Reactivity, Hydrazones, Oximes & Hemiacetals',
    key_formulas: [
      '\\text{Nucleophilic Addition Reactivity: } H\\text{CHO} > CH_3\\text{CHO} > CH_3\\text{COCH}_3 > Ar\\text{CHO} > Ar\\text{COCH}_3',
      '>\\text{C=O} + NH_2\\text{-Z} \\xrightleftharpoons{H^+, \\text{pH 3.5}} >\\text{C=N-Z} + H_2O \\quad [Z = -OH \\text{ oxime}, -NH_2 \\text{ hydrazone}, -NHPh \\text{ phenylhydrazone}]',
      '\\text{2,4-DNP Test: Brady Reagent (2,4-dinitrophenylhydrazine) + Aldehyde/Ketone } \\rightarrow \\text{Orange/Yellow precipitate}',
      '\\text{Hemiacetal & Acetal: } R\\text{CHO} + R\'\\text{OH} \\xrightleftharpoons{dry HCl} R\\text{CH(OH)(OR\')} \\xrightarrow{R\'OH} R\\text{CH(OR\')}_2 \\text{ (Acetal)}',
    ],
    mnemonics: 'Addition to carbonyls requires weak acidic buffer (optimum pH ~ 3.5). If too acidic, amine derivative gets protonated to -NH3+ and loses nucleophilicity!',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 8: Semicarbazide has two -NH2 groups, but only the hydrazine -NH2 reacts with carbonyl; the amide -NH2 lone pair is delocalized with C=O.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: Carboxylic Acids & Derivatives',
    title: 'Hell-Volhard-Zelinsky (HVZ), Decarboxylation & Acid Derivative Reactivity',
    key_formulas: [
      '\\text{HVZ Reaction: } R\\text{-CH}_2\\text{-COOH} + X_2 \\xrightarrow{\\text{Red P}} R\\text{-CH(X)-COOH} \\quad [X = Cl, Br; \\text{ halogenates strictly at } \\alpha\\text{-position}]',
      '\\text{Soda-lime Decarboxylation: } R\\text{-COONa} + NaOH \\xrightarrow{CaO, \\Delta} R\\text{-H} + Na_2CO_3 \\quad [CaO\\text{ keeps } NaOH\\text{ dry and lowers fusion temp}]',
      '\\text{Nucleophilic Acyl Substitution Reactivity: } R\\text{COCl} > (R\\text{CO})_2O > R\\text{COOR}\' > R\\text{CONH}_2 \\quad [\\text{Better leaving group } Cl^- > RCOO^- > RO^- > NH_2^-]',
      '\\text{Kolbe Electrolysis: Symmetrical alkane with } 2(n-1) \\text{ carbons formed at anode}',
    ],
    mnemonics: 'Carboxylic acids do NOT give carbonyl tests (no 2,4-DNP, no NaHSO3 addition) because resonance with -OH oxygen reduces electrophilicity of carbonyl carbon.',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 8: Formic acid (HCOOH) is the unique carboxylic acid that has both aldehyde and acid groups, hence reduces Tollens and Fehling reagents.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: Amines & Diazonium Chemistry',
    title: 'Diazotisation, Azo Dye Coupling, Carbylamine & Reduction of Nitro Compounds',
    key_formulas: [
      '\\text{Diazotisation: } Ar\\text{-NH}_2 + NaNO_2 + 2 HCl \\xrightarrow{0-5^\\circ\\text{C}} Ar\\text{-N}_2^+Cl^- + NaCl + 2 H_2O',
      '\\text{Coupling with Phenol: } Ph\\text{-N}_2^+Cl^- + Ph\\text{-OH} \\xrightarrow{\\text{mildly basic pH 9-10}} p\\text{-hydroxyazobenzene (Orange Dye)}',
      '\\text{Coupling with Aniline: } Ph\\text{-N}_2^+Cl^- + Ph\\text{-NH}_2 \\xrightarrow{\\text{mildly acidic pH 4-5}} p\\text{-aminoazobenzene (Yellow Dye)}',
      'Ar\\text{-N}_2^+Cl^- \\xrightarrow{H_3PO_2 + H_2O \\text{ or } CH_3CH_2OH} \\text{Benzene (Ar-H)} + N_2 + H_3PO_3 / CH_3CHO',
      'Ar\\text{-N}_2^+Cl^- \\xrightarrow{HBF_4, \\Delta} Ar\\text{-F} \\quad [\\text{Balz-Schiemann Reaction}]; \\quad \\xrightarrow{KI} Ar\\text{-I}',
    ],
    mnemonics: 'Coupling position is strictly PARA to -OH or -NH2 group. If para position is blocked, coupling occurs at ortho position.',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 9: Nitrobenzene reduced with Fe + HCl produces aniline; Fe + HCl is preferred over Sn + HCl because FeCl2 hydrolyzes to regenerate HCl.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: Biomolecules (Carbohydrates & Amino Acids)',
    title: 'Glucose Structure, Mutarotation, Reducing Sugars & Isoelectric Point',
    key_formulas: [
      '\\text{Glucose Structure: } 1 \\text{ Aldehyde group, } 1 \\; 1^\\circ\\text{-OH group, } 4 \\; 2^\\circ\\text{-OH groups (Alopentahydroxy aldehyde)}',
      '\\text{Evidence: Gluconic acid with } Br_2/H_2O \\implies \\text{Presence of -CHO}; \\quad \\text{Saccharic acid with } HNO_3 \\implies \\text{Terminal -CH}_2OH \\text{ & -CHO oxidized}',
      '\\text{Maltose: } \\alpha\\text{-D-glucose} + \\alpha\\text{-D-glucose} \\quad [\\alpha-1,4\\text{ glycosidic linkage; REDUCING}]',
      '\\text{Lactose: } \\beta\\text{-D-galactose} + \\beta\\text{-D-glucose} \\quad [\\beta-1,4\\text{ glycosidic linkage; REDUCING}]',
      '\\text{Sucrose: } \\alpha\\text{-D-glucose} + \\beta\\text{-D-fructose} \\quad [\\alpha-1, \\beta-2\\text{ linkage; NON-REDUCING; Invert Sugar}]',
      '\\text{Isoelectric Point (pI): pH at which amino acid has zero net charge (exists strictly as Zwitterion) } pI = \\frac{pK_{a1} + pK_{a2}}{2}',
    ],
    mnemonics: 'All monosaccharides are REDUCING sugars. Among disaccharides: Maltose and Lactose are reducing (free anomeric carbon); Sucrose is NON-reducing because both anomeric carbons are linked.',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 10: Denaturation of proteins precipitates protein (like boiling egg), destroying 4th, 3rd, and 2nd structure; 1st primary peptide sequence remains intact.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Organic Chemistry: Environmental & Purifications',
    title: 'Chromatography (Rf value), Lassaigne Test for N, S, Halogens',
    key_formulas: [
      'R_f = \\frac{\\text{Distance moved by substance from baseline}}{\\text{Distance moved by solvent front from baseline}}',
      '\\text{Lassaigne Test for Nitrogen: } Na + C + N \\rightarrow NaCN; \\quad 6 NaCN + FeSO_4 \\rightarrow Na_4[Fe(CN)_6] \\xrightarrow{FeCl_3} Fe_4[Fe(CN)_6]_3\\text{ (Prussian Blue)}',
      '\\text{Lassaigne for Sulfur: } 2 Na + S \\rightarrow Na_2S; \\quad Na_2S + Na_2[Fe(CN)_5NO] \\rightarrow Na_4[Fe(CN)_5NOS]\\text{ (Violet color)}',
      '\\text{Lassaigne for Halogens: Acidify with } HNO_3 \\text{ then add } AgNO_3 \\implies AgCl \\text{ (white, sol in } NH_4OH), AgBr \\text{ (pale yellow), } AgI \\text{ (yellow, insol)}',
    ],
    mnemonics: 'Lassaigne test for nitrogen FAILS for compounds that lack carbon (like hydrazine N2H4) or diazonium salts (lose N2 on heating).',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 12 (Class 11): Duma and Kjeldahl methods quantify nitrogen; Kjeldahl fails for nitro, azo, and pyridine nitrogen.',
  },

  // =========================================================================
  // 2. INORGANIC & PHYSICAL CHEMISTRY (16 CARDS)
  // =========================================================================
  {
    subject: 'Chemistry',
    chapter: 'Inorganic Chemistry: Chemical Bonding & VSEPR Shapes',
    title: 'VSEPR Molecular Geometry, Lone Pair Repulsions & Hybridization Shortcuts',
    key_formulas: [
      '\\text{Steric Number (SN)} = \\frac{1}{2}\\left[V + M - C + A\\right] \\quad [V = \\text{Valence } e^-, M = \\text{Monovalent atoms}, C = \\text{cation charge}, A = \\text{anion charge}]',
      'SN = 2 \\implies sp \\text{ (Linear, } 180^\\circ); \\quad SN = 3 \\implies sp^2 \\text{ (Trigonal planar, } 120^\\circ)',
      'SN = 4: 0\\text{ lp } \\implies \\text{Tetrahedral } (CH_4); \\; 1\\text{ lp } \\implies \\text{Trigonal pyramidal } (NH_3); \\; 2\\text{ lp } \\implies \\text{Bent/V-shaped } (H_2O)',
      'SN = 5: 1\\text{ lp } \\implies \\text{See-saw } (SF_4); \\; 2\\text{ lp } \\implies \\text{T-shaped } (ClF_3); \\; 3\\text{ lp } \\implies \\text{Linear } (XeF_2)',
      'SN = 6: 1\\text{ lp } \\implies \\text{Square pyramidal } (BrF_5); \\; 2\\text{ lp } \\implies \\text{Square planar } (XeF_4)',
      '\\text{Repulsion Order: } \\text{Lone Pair - Lone Pair} > \\text{Lone Pair - Bond Pair} > \\text{Bond Pair - Bond Pair}',
    ],
    mnemonics: 'In sp3d (trigonal bipyramidal), lone pairs ALWAYS occupy EQUATORIAL positions to minimize 90-degree repulsions (e.g. ClF3 is T-shaped, XeF2 is linear). In sp3d2, lone pairs occupy TRANS axial positions.',
    ncert_highlights: 'NCERT Chemistry Part 1, Ch 4: Axial bonds in PCl5 are longer and weaker than equatorial bonds because axial bonds suffer three 90-degree repulsions from equatorial pairs.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Inorganic Chemistry: Molecular Orbital Theory (MOT)',
    title: 'MOT Bond Order Shortcut (10-18 electrons), Magnetism & Stability',
    key_formulas: [
      '\\text{MOT Master Bond Order Table (14 electrons = Bond Order 3.0):}',
      '\\text{10 } e^- (B_2) = 1.0; \\; 11 = 1.5; \\; 12 (C_2) = 2.0; \\; 13 = 2.5; \\; \\mathbf{14} (N_2, CO, CN^-) = \\mathbf{3.0}; \\; 15 (O_2^+) = 2.5; \\; 16 (O_2) = 2.0; \\; 17 (O_2^-) = 1.5; \\; 18 (F_2, O_2^{2-}) = 1.0',
      '\\text{Bond Order} = \\frac{1}{2}(N_b - N_a) \\implies \\text{Bond Strength } \\propto \\text{Bond Order} \\propto \\frac{1}{\\text{Bond Length}}',
      '\\text{Paramagnetic if contains UNPAIRED electrons } \\implies B_2\\text{ (2 unpaired)}, O_2\\text{ (2 unpaired in } \\pi^*2p_x, \\pi^*2p_y)',
      'C_2\\text{ contains a double bond where BOTH bonds are } \\pi\\text{-bonds (no } \\sigma\\text{-bond) due to presence of 4 electrons in } \\pi 2p_x, \\pi 2p_y',
    ],
    mnemonics: 'Magic 14 Rule: Every electron added above 14 reduces Bond Order by 0.5. Every electron removed below 14 reduces Bond Order by 0.5. O2 has 16 electrons -> Bond Order = 2.0 and is PARAMAGNETIC.',
    ncert_highlights: 'NCERT Chemistry Part 1, Ch 4: O2+ (BO=2.5) > O2 (BO=2.0) > O2- (superoxide, BO=1.5) > O2(2-) (peroxide, BO=1.0). Peroxide is diamagnetic; superoxide is paramagnetic.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Inorganic Chemistry: Coordination Compounds (CFT & Isomerism)',
    title: 'Crystal Field Splitting (Octahedral vs Tetrahedral), Spectrochemical Series & CFSE',
    key_formulas: [
      '\\Delta_t = \\frac{4}{9} \\Delta_o \\quad [\\text{Tetrahedral splitting is ALWAYS weak field, low spin complexes never formed}]',
      '\\text{CFSE (Octahedral)} = \\left(-0.4 n_{t_{2g}} + 0.6 n_{e_g}\\right)\\Delta_o + m P \\quad [P = \\text{pairing energy}]',
      '\\text{Strong field ligand: } \\Delta_o > P \\implies \\text{Low spin (pairing occurs in } t_{2g}); \\; \\text{Weak field: } \\Delta_o < P \\implies \\text{High spin}',
      '\\text{Spectrochemical Series: } I^- < Br^- < S^{2-} < SCN^- < Cl^- < F^- < OH^- < C_2O_4^{2-} < H_2O < NCS^- < edta^{4-} < NH_3 < en < CN^- < CO',
      '\\mu = \\sqrt{n(n+2)}\\text{ BM} \\quad [n=1 \\implies 1.73; \\; n=2 \\implies 2.83; \\; n=3 \\implies 3.87; \\; n=4 \\implies 4.90; \\; n=5 \\implies 5.92\\text{ BM}]',
    ],
    mnemonics: 'Synergic bonding: Metal carbonyls M-C=O involve sigma-donation from CO to metal empty orbital, and back pi-donation from filled metal d-orbital into pi* anti-bonding of CO, strengthening M-C bond and weakening C-O bond.',
    ncert_highlights: 'NCERT Chemistry Part 1, Ch 9: [Co(NH3)6]3+ is diamagnetic inner orbital complex (d2sp3); [CoF6]3- is paramagnetic outer orbital complex (sp3d2) with 4 unpaired electrons.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Inorganic Chemistry: d- and f-Block Elements & Reactions',
    title: 'Lanthanoid Contraction, KMnO4 and K2Cr2O7 Redox Stoichiometry',
    key_formulas: [
      '\\text{Lanthanoid Contraction: Poor shielding of } 4f \\text{ electrons causes nearly identical atomic radii for } 4d \\text{ and } 5d \\text{ pairs (Zr} \\approx \\text{Hf, Nb} \\approx \\text{Ta, Mo} \\approx \\text{W)}',
      '\\text{Acidic Medium: } MnO_4^- + 8 H^+ + 5 e^- \\rightarrow Mn^{2+} + 4 H_2O \\quad [n\\text{-factor} = 5, \\text{ Eq wt} = M/5]',
      '\\text{Neutral / Weakly Alkaline: } MnO_4^- + 2 H_2O + 3 e^- \\rightarrow MnO_2 + 4 OH^- \\quad [n\\text{-factor} = 3, \\text{ Eq wt} = M/3]',
      '\\text{Strongly Alkaline: } MnO_4^- + e^- \\rightarrow MnO_4^{2-} \\quad [n\\text{-factor} = 1, \\text{ Manganate (green)}]',
      'Cr_2O_7^{2-} + 14 H^+ + 6 e^- \\rightarrow 2 Cr^{3+} + 7 H_2O \\quad [n\\text{-factor} = 6, \\text{ Eq wt} = M/6]',
    ],
    mnemonics: 'KMnO4 n-factor mnemonic: BAN-153 (Basic=1, Acidic=5, Neutral=3). Acidic KMnO4 oxidizes Fe2+ to Fe3+, oxalate C2O4(2-) to CO2, and I- to I2. In alkaline medium, I- is oxidized to IO3- (iodate)!',
    ncert_highlights: 'NCERT Chemistry Part 1, Ch 8: Interstitial compounds of transition metals (TiC, Fe3H, TiH1.7) are hard, have high melting points, retain metallic conductivity, and are chemically inert.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Inorganic Chemistry: Qualitative Salt Analysis & Tests',
    title: 'Cation Analytical Groups, Anion Tests (Chromyl Chloride & Brown Ring)',
    key_formulas: [
      '\\text{Chromyl Chloride Test: } Cl^- + K_2Cr_2O_7 + \\text{conc. } H_2SO_4 \\xrightarrow{\\Delta} CrO_2Cl_2\\uparrow\\text{ (Red Vapors)} \\xrightarrow{NaOH} Na_2CrO_4\\text{ (Yellow)} \\xrightarrow{Pb(OAc)_2} PbCrO_4\\downarrow\\text{ (Yellow)}',
      '\\text{Failure of Chromyl Chloride: Covalent halides } (HgCl_2, SnCl_4, AgCl, PbCl_2) \\text{ do NOT give this test}',
      '\\text{Brown Ring Test for } NO_3^-: NO_3^- + 3 Fe^{2+} + 4 H^+ \\rightarrow NO + 3 Fe^{3+} + 2 H_2O; \\quad [Fe(H_2O)_6]^{2+} + NO \\rightarrow [Fe(H_2O)_5(NO)]^{2+}\\text{ (Brown Ring)}',
      '\\text{Oxidation state of Fe in Brown Ring complex } [Fe(H_2O)_5(NO)]^{2+} \\text{ is } \\mathbf{+1} \\text{ and } NO \\text{ is in } NO^+ \\text{ state!}',
      '\\text{Group II Cations: Precipitated as sulfides in } \\mathbf{dilute\\; HCl} \\text{ (low } S^{2-} \\text{ conc due to common ion effect)}',
      '\\text{Group IV Cations: Precipitated as sulfides in } \\mathbf{NH_4OH + NH_4Cl} \\text{ (higher } S^{2-} \\text{ needed for higher } K_{sp})',
    ],
    mnemonics: 'Borax Bead Test: Copper in oxidizing flame is BLUE (hot) and SKY BLUE (cold). In reducing flame: Opaque red. Cobalt is always DEEP BLUE in all flames.',
    ncert_highlights: 'NCERT Practical Chemistry: Group III cations (Fe3+, Al3+, Cr3+) precipitated as hydroxides with NH4OH in presence of NH4Cl; NH4Cl suppresses OH- concentration.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Physical Chemistry: Mole Concept & Redox Stoichiometry',
    title: 'Molarity, Molality, Limiting Reagent & Equivalent Concept',
    key_formulas: [
      '\\text{Molarity } (M) = \\frac{\\text{Moles of solute}}{V_{\\text{solution}}\\text{ (in L)}} = \\frac{\\%(w/w) \\times 10 \\times d}{M_{\\text{solute}}} \\quad [\\text{Temperature dependent}]',
      '\\text{Molality } (m) = \\frac{\\text{Moles of solute}}{\\text{Mass of solvent (in kg)}} \\quad [\\text{Temperature INDEPENDENT}]',
      '\\text{Mole Fraction: } x_A + x_B = 1, \\quad m = \\frac{x_B \\times 1000}{x_A \\times M_A}',
      '\\text{Equivalents} = \\text{Moles} \\times n\\text{-factor} = \\frac{\\text{Weight}}{\\text{Equivalent Weight}}, \\quad \\text{Eq Wt} = \\frac{\\text{Molar Mass}}{n\\text{-factor}}',
      '\\text{Law of Equivalence: At equivalence point, } N_1 V_1 = N_2 V_2 \\iff \\text{Equivalents of Oxidizer} = \\text{Equivalents of Reducer}',
    ],
    mnemonics: 'Temperature independent concentration units: Molality (m), Mole fraction (x), and Mass percentage (% w/w) because mass never expands or contracts with temperature.',
    ncert_highlights: 'NCERT Chemistry Part 1, Ch 1: Limiting reagent is identified by dividing given moles by stoichiometric coefficient: smaller ratio is the limiting reagent.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Physical Chemistry: Atomic Structure & Quantum Numbers',
    title: 'Bohr Model, de Broglie, Heisenberg Uncertainty & Radial Nodes',
    key_formulas: [
      'r_n = 0.529 \\frac{n^2}{Z}\\text{ \\AA}, \\quad v_n = 2.18 \\times 10^6 \\frac{Z}{n}\\text{ m/s}, \\quad E_n = -13.6 \\frac{Z^2}{n^2}\\text{ eV/atom}',
      '\\frac{1}{\\lambda} = R Z^2 \\left(\\frac{1}{n_1^2} - \\frac{1}{n_2^2}\\right) \\quad [R \\approx 1.097 \\times 10^7\\text{ m}^{-1}]',
      '\\lambda = \\frac{h}{p} = \\frac{h}{m v} = \\frac{h}{\\sqrt{2 m K}} = \\frac{12.27}{\\sqrt{V}}\\text{ \\AA (for electron)}',
      '\\Delta x \\cdot \\Delta p \\ge \\frac{h}{4\\pi} \\iff \\Delta x \\cdot m\\Delta v \\ge \\frac{h}{4\\pi}',
      '\\text{Radial Nodes} = n - l - 1, \\quad \\text{Angular Nodes} = l, \\quad \\text{Total Nodes} = n - 1',
    ],
    mnemonics: 'Orbitals node rule: 3d has n=3, l=2 -> Radial nodes = 3 - 2 - 1 = 0; Angular nodes = 2; Total = 2. 4p has n=4, l=1 -> Radial = 2, Angular = 1, Total = 3.',
    ncert_highlights: 'NCERT Chemistry Part 1, Ch 2: Max number of electrons in shell = 2n^2; in subshell = 2(2l + 1); in orbital = 2 with opposite spins (+1/2, -1/2).',
  },
  {
    subject: 'Chemistry',
    chapter: 'Physical Chemistry: Thermodynamics & Thermochemistry',
    title: 'First Law, Enthalpy of Reactions, Hess Law & Gibbs Free Energy',
    key_formulas: [
      '\\Delta U = q + w = q - P_{ext}\\Delta V \\quad [\\text{Work done in reversible isothermal: } W = -2.303 nRT \\log(V_2/V_1)]',
      '\\Delta H = \\Delta U + \\Delta n_g R T \\quad [\\Delta n_g = \\sum n_{g(products)} - \\sum n_{g(reactants)}]',
      '\\Delta H_{reaction} = \\sum \\Delta_f H^\\circ_{\\text{products}} - \\sum \\Delta_f H^\\circ_{\\text{reactants}} = \\sum \\text{Bond Energy}_{\\text{reactants}} - \\sum \\text{Bond Energy}_{\\text{products}}',
      '\\Delta G = \\Delta H - T \\Delta S \\quad [\\Delta G < 0\\text{ spontaneous}, \\Delta G = 0\\text{ equilibrium}, \\Delta G > 0\\text{ non-spontaneous}]',
      '\\Delta G^\\circ = -2.303 R T \\log K_{eq} \\implies \\log K_{eq} = -\\frac{\\Delta G^\\circ}{2.303 R T}',
    ],
    mnemonics: 'Spontaneity conditions: Exothermic (Delta H < 0) and disorder increasing (Delta S > 0) -> ALWAYS spontaneous at all temperatures. Endothermic (Delta H > 0) and Delta S > 0 -> spontaneous ONLY at high temperature.',
    ncert_highlights: 'NCERT Chemistry Part 1, Ch 6: Standard enthalpy of formation for pure elements in reference state (O2 gas, C graphite, Br2 liquid, S8 rhombic) is zero by convention.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Physical Chemistry: Chemical & Ionic Equilibrium',
    title: 'Equilibrium Constants Kp/Kc, Henderson Equation, Buffer & Ksp',
    key_formulas: [
      'K_p = K_c (R T)^{\\Delta n_g} \\quad [\\text{If } \\Delta n_g = 0, K_p = K_c; \\; \\text{Units of } K_p = \\text{atm}^{\\Delta n_g}, K_c = (\\text{mol/L})^{\\Delta n_g}]',
      '\\text{pH} = -\\log[H^+], \\quad \\text{pH} + \\text{pOH} = 14 \\; (\\text{at } 25^\\circ\\text{C})',
      '\\text{Ostwald Dilution: } \\alpha = \\sqrt{\\frac{K_a}{C}} \\implies [H^+] = C\\alpha = \\sqrt{K_a C} \\implies \\text{pH} = \\frac{1}{2}(\\text{p}K_a - \\log C)',
      '\\text{Acidic Buffer (WA + Salt): } \\text{pH} = \\text{p}K_a + \\log\\frac{[\\text{Salt}]}{[\\text{Acid}]}; \\quad \\text{Basic Buffer: } \\text{pOH} = \\text{p}K_b + \\log\\frac{[\\text{Salt}]}{[\\text{Base}]}',
      '\\text{Salt Hydrolysis (WA + SB): } \\text{pH} = 7 + \\frac{1}{2}(\\text{p}K_a + \\log C); \\quad \\text{Salt of (WA + WB): } \\text{pH} = 7 + \\frac{1}{2}(\\text{p}K_a - \\text{p}K_b)',
      '\\text{Solubility Product: For } A_x B_y \\rightleftharpoons x A^{y+} + y B^{x-}, \\quad K_{sp} = x^x y^y S^{x+y}',
    ],
    mnemonics: 'Solubility formulas: For 1:1 salt (AgCl) -> Ksp = S^2. For 1:2 salt (CaCl2, Ag2CrO4) -> Ksp = 4 S^3. For 1:3 salt (AlCl3) -> Ksp = 27 S^4. Precipitation occurs when ionic product Qsp > Ksp.',
    ncert_highlights: 'NCERT Chemistry Part 1, Ch 7: Addition of inert gas at CONSTANT VOLUME has zero effect on equilibrium; at CONSTANT PRESSURE, shifts toward side with more gas moles.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Physical Chemistry: Electrochemistry Master Sheet',
    title: 'Nernst Equation, Kohlrausch Law, Faraday Laws & Commercial Cells',
    key_formulas: [
      'E_{cell} = E^\\circ_{cell} - \\frac{0.0591}{n} \\log Q \\; (\\text{at } 298\\text{ K}), \\quad E^\\circ_{cell} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}} = \\frac{0.0591}{n} \\log K_{eq}',
      '\\Delta G^\\circ = -n F E^\\circ_{cell} \\quad [F = 96500\\text{ C/mol}]',
      '\\Lambda_m = \\frac{\\kappa \\times 1000}{M} \\; (\\text{S cm}^2/\\text{mol}), \\quad \\alpha = \\frac{\\Lambda_m}{\\Lambda_m^\\circ}, \\quad K_a = \\frac{C \\alpha^2}{1-\\alpha}',
      '\\Lambda_m^\\circ = \\nu_+ \\lambda_+^\\circ + \\nu_- \\lambda_-^\\circ \\quad [\\text{Kohlrausch Law of Independent Migration}]',
      'w = Z I t = \\left(\\frac{E}{96500}\\right) I t \\quad [\\text{Faraday First Law}]',
    ],
    mnemonics: 'Lead storage battery discharging: Anode: Pb + SO4(2-) -> PbSO4 + 2e-. Cathode: PbO2 + SO4(2-) + 4H+ + 2e- -> PbSO4 + 2H2O. Density of H2SO4 drops during discharge!',
    ncert_highlights: 'NCERT Chemistry Part 2, Ch 3: Standard hydrogen electrode (SHE) potential is assigned 0.00 V at all temperatures by convention.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Physical Chemistry: Chemical Kinetics Master Sheet',
    title: 'Integrated Rate Laws, 10-Half-Life Shortcut & Arrhenius Equation',
    key_formulas: [
      '\\text{Zero Order: } [A]_t = [A]_0 - kt, \\quad t_{1/2} = \\frac{[A]_0}{2k} \\propto [A]_0 \\quad [\\text{Rate constant unit: mol L}^{-1}\\text{s}^{-1}]',
      '\\text{First Order: } k = \\frac{2.303}{t}\\log\\frac{[A]_0}{[A]_t}, \\quad t_{1/2} = \\frac{0.693}{k} \\quad [t_{1/2} \\text{ is INDEPENDENT of } [A]_0; \\text{ unit: s}^{-1}]',
      't_{99.9\\%} = 10 \\times t_{1/2}, \\quad t_{99\\%} = 2 \\times t_{90\\%}, \\quad t_{75\\%} = 2 \\times t_{50\\%}',
      '\\log\\frac{k_2}{k_1} = \\frac{E_a}{2.303 R}\\left(\\frac{T_2 - T_1}{T_1 T_2}\\right) \\quad [\\text{Arrhenius Temperature Coefficient}]',
    ],
    mnemonics: 'Rate constant unit formula: (mol/L)^(1-n) * s^(-1). For radioactive decay, all isotopes follow strict first-order kinetics. A catalyst does NOT affect Delta H, Delta G, or K_eq.',
    ncert_highlights: 'NCERT Chemistry Part 1, Ch 4: Temperature coefficient: For every 10 deg C rise in temperature, reaction rate usually DOUBLES or triples due to increase in fraction of effective collisions.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Physical Chemistry: Solutions & Colligative Properties',
    title: 'Raoult Law, Colligative Equations & Van t Hoff Factor i',
    key_formulas: [
      'P = P_A^\\circ x_A + P_B^\\circ x_B \\quad [\\text{Raoult Law for volatile liquids}]',
      '\\frac{P^\\circ - P}{P^\\circ} = i \\cdot x_{\\text{solute}} = i \\cdot \\frac{n_{\\text{solute}}}{n_{\\text{solvent}}} \\quad [\\text{Relative Lowering of Vapor Pressure}]',
      '\\Delta T_b = i \\cdot K_b \\cdot m, \\quad \\Delta T_f = i \\cdot K_f \\cdot m, \\quad \\Pi = i \\cdot C R T \\quad [\\text{Osmotic Pressure}]',
      'i = 1 + (n - 1)\\alpha \\quad [\\text{For dissociation, } i > 1]; \\quad i = 1 + (1/n - 1)\\beta \\quad [\\text{For association, } i < 1]',
      '\\text{Positive Deviation (} \\Delta H_{mix} > 0, \\Delta V_{mix} > 0): \\text{Ethanol + Acetone, } CS_2 + \\text{Acetone (Minimum boiling azeotrope)}',
      '\\text{Negative Deviation (} \\Delta H_{mix} < 0, \\Delta V_{mix} < 0): \\text{Chloroform + Acetone, } HNO_3 + H_2O \\text{ (Maximum boiling azeotrope)}',
    ],
    mnemonics: 'Van t Hoff factor i: Glucose/Urea i = 1. NaCl i = 2. K2SO4 i = 3. Al2(SO4)3 i = 5. Benzoic acid in benzene dimerizes (2 molecules become 1) -> i ~ 0.5.',
    ncert_highlights: 'NCERT Chemistry Part 1, Ch 2: Reverse osmosis occurs when pressure greater than osmotic pressure is applied to solution side; used in seawater desalination.',
  },

  // =========================================================================
  // 3. PHYSICS COMPLETE FORMULA & GRAPH SHEET (18 CARDS)
  // =========================================================================
  {
    subject: 'Physics',
    chapter: 'Physics: Kinematics 1D & 2D Vectors',
    title: 'Equations of Motion, Projectile Motion & Relative Velocity',
    key_formulas: [
      'v = u + a t, \\quad s = u t + \\frac{1}{2} a t^2, \\quad v^2 = u^2 + 2 a s, \\quad s_n = u + \\frac{a}{2}(2n - 1)',
      'T = \\frac{2 u \\sin\\theta}{g}, \\quad H_{max} = \\frac{u^2 \\sin^2\\theta}{2g}, \\quad R = \\frac{u^2 \\sin 2\\theta}{g}',
      '\\text{Maximum Range: } R_{max} = \\frac{u^2}{g} \\; (\\text{at } \\theta = 45^\\circ), \\quad R \\text{ is identical for complementary angles } \\theta \\text{ and } (90^\\circ - \\theta)',
      '\\text{Relation between } R \\text{ and } H_{max}: \\frac{R}{H_{max}} = \\frac{4}{\\tan\\theta} \\implies R = 4 H_{max} \\cot\\theta',
      '\\vec{v}_{AB} = \\vec{v}_A - \\vec{v}_B \\quad [\\text{Shortest river crossing: } \\sin\\theta = v_r / v_m]',
    ],
    mnemonics: 'Ratio of distances traveled in consecutive seconds for body falling from rest follows Galileo odd numbers: 1 : 3 : 5 : 7 : 9... Area under v-t graph = Displacement.',
    ncert_highlights: 'NCERT Physics Part 1, Ch 4: At highest point of projectile motion, velocity is purely horizontal (u cos theta) and acceleration is purely vertical (g downward); angle between v and a is 90 deg.',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Laws of Motion & Friction',
    title: 'Newton Laws, Pulley Systems, Friction & Banking of Roads',
    key_formulas: [
      '\\vec{F} = \\frac{d\\vec{p}}{dt} = m \\vec{a}, \\quad \\text{Impulse } \\vec{J} = \\int \\vec{F}\\,dt = \\Delta\\vec{p}',
      'f_s \\le \\mu_s N \\quad [\\text{Self-adjusting static friction}], \\quad f_k = \\mu_k N \\quad [\\mu_k < \\mu_s]',
      '\\text{Atwood Pulley: } a = \\left(\\frac{m_1 - m_2}{m_1 + m_2}\\right)g, \\quad T = \\left(\\frac{2 m_1 m_2}{m_1 + m_2}\\right)g',
      '\\text{Optimum Banking: } \\tan\\theta = \\frac{v^2}{r g} \\implies v_0 = \\sqrt{r g \\tan\\theta} \\quad [\\text{Zero friction required}]',
      'v_{max} = \\sqrt{r g \\left(\\frac{\\mu + \\tan\\theta}{1 - \\mu \\tan\\theta}\\right)} \\quad [\\text{Maximum safe speed on rough banked road}]',
    ],
    mnemonics: 'Angle of friction lambda = Angle of repose theta (tan theta = mu_s). Rocket propulsion thrust force: F = v_rel * (-dm/dt). Tension in accelerating elevator: Apparent weight = m(g + a) upward, m(g - a) downward.',
    ncert_highlights: 'NCERT Physics Part 1, Ch 5: Friction is a non-conservative force; work done by friction along a closed loop is strictly negative (dissipated as thermal heat).',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Work, Energy, Power & Collisions',
    title: 'Work-Energy Theorem, Potential Energy Curves & 1D/2D Collisions',
    key_formulas: [
      'W_{\\text{net}} = \\Delta K = K_f - K_i \\quad [\\text{Work-Energy Theorem valid for all force types}]',
      'F(x) = -\\frac{dU}{dx} \\implies U(x) = -\\int F(x)\\,dx \\quad [\\text{Stable equilibrium: } d^2U/dx^2 > 0]',
      'P = \\frac{dW}{dt} = \\vec{F} \\cdot \\vec{v}',
      'e = \\frac{v_2 - v_1}{u_1 - u_2} \\quad [e=1\\text{ elastic}, 0<e<1\\text{ inelastic}, e=0\\text{ completely inelastic}]',
      '\\text{Loss in Kinetic Energy (1D completely inelastic): } \\Delta K = \\frac{1}{2}\\left(\\frac{m_1 m_2}{m_1 + m_2}\\right)(u_1 - u_2)^2',
    ],
    mnemonics: 'When identical masses (m1 = m2) collide head-on elastically (e = 1), they completely SWAP their velocities! In a vertical circle, minimum speed at lowest point for full loop is sqrt(5gR).',
    ncert_highlights: 'NCERT Physics Part 1, Ch 6: Tension at lowest point of vertical circle to complete loop is T_bottom = 6mg; at top point T_top = 0 with v_top = sqrt(gR).',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Rotational Dynamics & Moment of Inertia',
    title: 'Torque, Angular Momentum, Parallel Axis Theorem & Pure Rolling',
    key_formulas: [
      '\\vec{\\tau} = \\vec{r} \\times \\vec{F} = I\\vec{\\alpha} = \\frac{d\\vec{L}}{dt}, \\quad \\vec{L} = \\vec{r} \\times \\vec{p} = I\\vec{\\omega}',
      'I_{\\text{parallel}} = I_{cm} + M d^2, \\quad I_z = I_x + I_y \\; (\\text{planar bodies})',
      'I_{\\text{ring}} = M R^2, \\quad I_{\\text{disc}} = \\frac{1}{2} M R^2, \\quad I_{\\text{solid sphere}} = \\frac{2}{5} M R^2, \\quad I_{\\text{hollow sphere}} = \\frac{2}{3} M R^2',
      'K_{\\text{rolling}} = \\frac{1}{2} M v^2 \\left(1 + \\frac{k^2}{R^2}\\right) = K_{\\text{trans}} + K_{\\text{rot}}',
      'a_{\\text{incline}} = \\frac{g \\sin\\theta}{1 + k^2/R^2}, \\quad f = \\frac{M g \\sin\\theta}{1 + R^2/k^2}',
    ],
    mnemonics: 'Race down incline (fastest to slowest): Solid Sphere (2/5) > Disc (1/2) > Hollow Sphere (2/3) > Ring (1). Smaller k^2/R^2 reaches bottom FIRST with highest speed!',
    ncert_highlights: 'NCERT Physics Part 1, Ch 7: In pure rolling without slipping, velocity of instantaneous point of contact with surface is ZERO; static friction does zero work.',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Gravitation & Satellite Motion',
    title: 'Kepler Laws, Gravitational Potential, Escape & Orbital Velocity',
    key_formulas: [
      'F = G\\frac{M m}{r^2}, \\quad g = \\frac{GM}{R^2} \\approx 9.8\\text{ m/s}^2, \\quad g_h = g\\left(1 - \\frac{2h}{R}\\right) \\; (h \\ll R), \\quad g_d = g\\left(1 - \\frac{d}{R}\\right)',
      'V(r) = -\\frac{GM}{r} \\implies U(r) = -\\frac{GM m}{r}',
      'v_e = \\sqrt{\\frac{2GM}{R}} = \\sqrt{2gR} \\approx 11.2\\text{ km/s}, \\quad v_o = \\sqrt{\\frac{GM}{R}} = \\frac{v_e}{\\sqrt{2}} \\approx 7.92\\text{ km/s}',
      'T^2 = \\left(\\frac{4\\pi^2}{GM}\\right) r^3 \\propto r^3 \\quad [\\text{Kepler 3rd Law}]',
      '\\text{Satellite Energy: } K = \\frac{GMm}{2r}, \\quad U = -\\frac{GMm}{r}, \\quad E_{\\text{total}} = -K = \\frac{U}{2} = -\\frac{GMm}{2r}',
    ],
    mnemonics: 'Binding energy of satellite is +GMm/(2r). If satellite speed is increased by 41.4% (factor of sqrt(2)), it escapes Earth orbit permanently into deep space!',
    ncert_highlights: 'NCERT Physics Part 1, Ch 8: Geostationary satellite rotates West to East with period of 24 hours at height ~36,000 km in the equatorial plane.',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Mechanical Properties of Solids & Fluids',
    title: 'Young Modulus, Bernoulli Equation, Viscosity & Surface Tension',
    key_formulas: [
      'Y = \\frac{\\text{Stress}}{\\text{Strain}} = \\frac{F/A}{\\Delta L / L}, \\quad \\text{Energy Density} = \\frac{1}{2} \\times \\text{Stress} \\times \\text{Strain} = \\frac{1}{2} Y (\\text{Strain})^2',
      'P + \\frac{1}{2}\\rho v^2 + \\rho g h = \\text{constant} \\quad [\\text{Bernoulli Theorem}]',
      'v_{\\text{efflux}} = \\sqrt{2gh} \\quad [\\text{Torricelli Law}]',
      'v_t = \\frac{2}{9}\\frac{r^2 (\\rho - \\sigma)g}{\\eta} \\quad [\\text{Stokes Law Terminal Velocity } v_t \\propto r^2]',
      '\\Delta P = \\frac{2T}{R} \\; (\\text{liquid drop}), \\quad \\Delta P = \\frac{4T}{R} \\; (\\text{soap bubble with 2 surfaces}), \\quad h = \\frac{2T \\cos\\theta}{r \\rho g}',
    ],
    mnemonics: 'Terminal velocity: vt proportional to r^2 (if radius doubles, terminal speed quadruples!). Soap bubble has TWO air-liquid interfaces, hence excess pressure is 4T/R.',
    ncert_highlights: 'NCERT Physics Part 2, Ch 10: Dynamic lift of airplane wings and curve of spinning cricket ball (Magnus effect) are direct consequences of Bernoulli principle.',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Thermodynamics & Kinetic Theory of Gases',
    title: 'First Law, Adiabatic Relations, Carnot Engine & RMS Speed',
    key_formulas: [
      '\\Delta Q = \\Delta U + \\Delta W, \\quad \\Delta U = n C_v \\Delta T, \\quad \\Delta W = P\\Delta V',
      '\\text{Adiabatic: } P V^\\gamma = \\text{const}, \\; T V^{\\gamma-1} = \\text{const}, \\; W_{\\text{ad}} = \\frac{P_1 V_1 - P_2 V_2}{\\gamma - 1} = \\frac{n R (T_1 - T_2)}{\\gamma - 1}',
      '\\eta = 1 - \\frac{T_L}{T_H} = 1 - \\frac{Q_2}{Q_1} \\quad [\\text{Carnot Efficiency}], \\quad \\beta = \\frac{T_L}{T_H - T_L} = \\frac{Q_2}{W} \\quad [\\text{Refrigerator COP}]',
      'v_{\\text{rms}} = \\sqrt{\\frac{3RT}{M}}, \\quad v_{\\text{avg}} = \\sqrt{\\frac{8RT}{\\pi M}}, \\quad v_{\\text{mp}} = \\sqrt{\\frac{2RT}{M}}',
      '\\gamma = \\frac{C_p}{C_v} = 1 + \\frac{2}{f} \\quad [f=3\\text{ mono } (\\gamma=1.67); \\; f=5\\text{ dia } (\\gamma=1.40); \\; f=6\\text{ tri } (\\gamma=1.33)]',
    ],
    mnemonics: 'Slope of adiabatic curve is gamma times steeper than isothermal curve on P-V graph: (dP/dV)_ad = gamma * (dP/dV)_iso. RAM speed ratio: RMS (1.73) > Avg (1.60) > MP (1.41).',
    ncert_highlights: 'NCERT Physics Part 2, Ch 12: Second law: No heat engine can have 100% efficiency (Kelvin-Planck); heat cannot spontaneously flow from cold to hot reservoir (Clausius).',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Oscillations & Simple Harmonic Motion (SHM)',
    title: 'SHM Kinematics, Energy Conservations, Simple & Spring Pendulums',
    key_formulas: [
      'x(t) = A \\sin(\\omega t + \\phi), \\quad v(t) = \\omega \\sqrt{A^2 - x^2}, \\quad a(t) = -\\omega^2 x',
      'K = \\frac{1}{2} m \\omega^2 (A^2 - x^2), \\quad U = \\frac{1}{2} m \\omega^2 x^2, \\quad E_{\\text{total}} = K + U = \\frac{1}{2} m \\omega^2 A^2 = \\text{constant}',
      'T = 2\\pi \\sqrt{\\frac{l}{g}} \\quad [\\text{Simple Pendulum}], \\quad T = 2\\pi \\sqrt{\\frac{m}{k}} \\quad [\\text{Spring Pendulum}]',
      '\\text{Spring Cutting: If spring of constant } k \\text{ is cut into } n \\text{ equal pieces, each piece has } k\' = n k',
      '\\text{Springs in Series: } \\frac{1}{k_{eq}} = \\frac{1}{k_1} + \\frac{1}{k_2}; \\quad \\text{Springs in Parallel: } k_{eq} = k_1 + k_2',
    ],
    mnemonics: 'At x = 0 (mean position): velocity is maximum (omega * A), kinetic energy is maximum, acceleration is zero. At x = +/- A (extremes): velocity is zero, acceleration is maximum (omega^2 * A).',
    ncert_highlights: 'NCERT Physics Part 2, Ch 14: Frequency of kinetic energy and potential energy oscillations in SHM is 2f (DOUBLE the frequency of displacement oscillation f).',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Mechanical Waves & Acoustics',
    title: 'Wave Equation, Harmonics in Organ Pipes, Beats & Doppler Effect',
    key_formulas: [
      'y(x,t) = A \\sin(k x - \\omega t + \\phi) \\quad [k = \\frac{2\\pi}{\\lambda}, \\; \\omega = 2\\pi f, \\; v = \\frac{\\omega}{k} = f \\lambda]',
      'v = \\sqrt{\\frac{T}{\\mu}} \\; (\\text{stretched string}), \\quad v = \\sqrt{\\frac{\\gamma P}{\\rho}} = \\sqrt{\\frac{\\gamma R T}{M}} \\; (\\text{Laplace Sound in Gas})',
      '\\text{Open Organ Pipe: } f_n = n \\frac{v}{2L} \\quad [n = 1, 2, 3\\dots \\implies \\text{ALL harmonics present}]',
      '\\text{Closed Organ Pipe: } f_n = (2n - 1)\\frac{v}{4L} \\quad [n = 1, 2, 3\\dots \\implies \\text{ONLY ODD harmonics present}]',
      'f_{\\text{beat}} = |f_1 - f_2|, \\quad f\' = f \\left(\\frac{v \\pm v_o}{v \\mp v_s}\\right) \\quad [\\text{Doppler Effect}]',
    ],
    mnemonics: 'Closed pipe at one end produces ONLY odd harmonics (1st, 3rd, 5th...). Open pipe produces ALL harmonics (1st, 2nd, 3rd...). Doppler formula: observer moving toward source -> (+) in numerator.',
    ncert_highlights: 'NCERT Physics Part 2, Ch 15: Newton assumed sound propagation in air is isothermal (v=280 m/s); Laplace corrected it to adiabatic (v=332 m/s at STP).',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Electrostatics & Capacitance',
    title: 'Coulomb Law, Electric Field, Gauss Flux, Potential & Capacitors',
    key_formulas: [
      'F = \\frac{1}{4\\pi\\varepsilon_0}\\frac{|q_1 q_2|}{r^2}, \\quad E = \\frac{F}{q_0}, \\quad V(r) = \\frac{1}{4\\pi\\varepsilon_0}\\frac{q}{r}, \\quad \\vec{E} = -\\nabla V = -\\frac{dV}{dr}',
      'E_{\\text{axial}} = \\frac{2kp}{r^3}, \\quad E_{\\text{equatorial}} = \\frac{kp}{r^3} \\implies E_{\\text{axial}} = 2 E_{\\text{eq}}, \\quad \\tau = \\vec{p} \\times \\vec{E}, \\quad U = -\\vec{p} \\cdot \\vec{E}',
      '\\Phi = \\oint \\vec{E}\\cdot d\\vec{A} = \\frac{q_{\\text{enc}}}{\\varepsilon_0}, \\quad E_{\\text{sheet}} = \\frac{\\sigma}{2\\varepsilon_0}, \\quad E_{\\text{conducting}} = \\frac{\\sigma}{\\varepsilon_0}',
      'C = \\frac{\\varepsilon_0 A}{d}, \\quad C_{\\text{with dielectric } K} = \\frac{K \\varepsilon_0 A}{d}, \\quad U = \\frac{1}{2} C V^2 = \\frac{Q^2}{2C} = \\frac{1}{2} Q V',
      '\\text{Dielectric Slab: Battery disconnected } (Q\\text{ const}) \\implies V\' = V/K, E\' = E/K, U\' = U/K; \\; \\text{Battery connected } (V\\text{ const}) \\implies Q\' = KQ, U\' = KU',
    ],
    mnemonics: 'Dielectric insertion rules: Battery REMOVED -> Charge Q remains constant. Battery CONNECTED -> Voltage V remains constant. Capacitance C ALWAYS increases by factor K in both cases!',
    ncert_highlights: 'NCERT Physics Part 1, Ch 2: Electric field inside any charged conductor in electrostatic equilibrium is ZERO; entire conductor is an equipotential body.',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Current Electricity & Circuits',
    title: 'Drift Velocity, Kirchhoff Laws, Meter Bridge & Potentiometer',
    key_formulas: [
      'I = n e A v_d, \\quad v_d = \\frac{e E \\tau}{m}, \\quad \\rho = \\frac{m}{n e^2 \\tau}, \\quad R = \\rho \\frac{L}{A}',
      '\\text{Wire stretched } n\\text{-times: } R\' = n^2 R; \\quad \\text{If radius halved: } R\' = 16 R \\; (R \\propto 1/r^4)',
      '\\sum I_{\\text{in}} = \\sum I_{\\text{out}} \\; [\\text{KCL: Charge Conservation}], \\quad \\sum \\Delta V = 0 \\; [\\text{KVL: Energy Conservation}]',
      '\\text{Meter Bridge: } \\frac{P}{Q} = \\frac{l}{100 - l} \\implies R = S \\left(\\frac{l}{100 - l}\\right)',
      '\\text{Potentiometer: } \\frac{E_1}{E_2} = \\frac{l_1}{l_2}, \\quad r = R \\left(\\frac{l_1 - l_2}{l_2}\\right)',
    ],
    mnemonics: 'Color Code: BB ROY of Great Britain had Very Good Wife (0 to 9: Black, Brown, Red, Orange, Yellow, Green, Blue, Violet, Grey, White). Gold = 5%, Silver = 10%.',
    ncert_highlights: 'NCERT Physics Part 1, Ch 3: Potentiometer draws NO current from cell at balance point, acting as an ideal voltmeter of infinite resistance.',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Magnetic Effects of Current & Magnetism',
    title: 'Biot-Savart Law, Ampere Law, Solenoid, Cyclotron & Torque',
    key_formulas: [
      'd\\vec{B} = \\frac{\\mu_0}{4\\pi} \\frac{I (d\\vec{l} \\times \\hat{r})}{r^2}, \\quad B_{\\text{wire}} = \\frac{\\mu_0 I}{2\\pi d}, \\quad B_{\\text{circle center}} = \\frac{\\mu_0 I}{2R}, \\quad B_{\\text{solenoid}} = \\mu_0 n I',
      '\\vec{F} = q(\\vec{v} \\times \\vec{B}), \\quad r = \\frac{m v}{q B} = \\frac{\\sqrt{2mK}}{q B}, \\quad T = \\frac{2\\pi m}{q B} \\; [\\text{Independent of velocity!}]',
      '\\vec{F} = I(\\vec{L} \\times \\vec{B}), \\quad \\frac{F}{L} = \\frac{\\mu_0 I_1 I_2}{2\\pi d} \\; [\\text{Parallel currents ATTRACT, antiparallel REPEL}]',
      '\\vec{\\tau} = \\vec{M} \\times \\vec{B} = N I A B \\sin\\theta, \\quad \\text{Galvanometer: } I = \\left(\\frac{k}{N A B}\\right)\\theta',
      '\\text{Ammeter: Shunt in parallel } S = \\frac{I_g G}{I - I_g}; \\quad \\text{Voltmeter: High resistance in series } R = \\frac{V}{I_g} - G',
    ],
    mnemonics: 'Cyclotron frequency f = qB/(2 pi m) does NOT depend on speed or radius! Magnetic force q(v x B) does ZERO work because force is always perpendicular to velocity.',
    ncert_highlights: 'NCERT Physics Part 1, Ch 4: 1 Ampere is defined through force between two parallel long conductors separated by 1 meter in vacuum: F/L = 2 x 10^-7 N/m.',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Electromagnetic Induction & AC Circuits',
    title: 'Faraday-Lenz Law, Motional EMF, Mutual Inductance & LCR Resonance',
    key_formulas: [
      '\\mathcal{E} = -\\frac{d\\Phi_B}{dt} = -N\\frac{d(B A \\cos\\theta)}{dt}, \\quad \\mathcal{E}_{\\text{motional}} = B v L, \\quad \\mathcal{E}_{\\text{rotating rod}} = \\frac{1}{2} B \\omega L^2',
      '\\mathcal{E} = -L \\frac{dI}{dt}, \\quad U = \\frac{1}{2} L I^2, \\quad M = \\mu_0 n_1 n_2 \\pi r_1^2 L',
      'Z = \\sqrt{R^2 + (X_L - X_C)^2} \\quad [X_L = \\omega L, \\; X_C = \\frac{1}{\\omega C}]',
      '\\text{Resonance: } X_L = X_C \\implies \\omega_0 = \\frac{1}{\\sqrt{LC}} \\implies f_0 = \\frac{1}{2\\pi\\sqrt{LC}}, \\quad Z_{\\text{min}} = R, \\; I_{\\text{max}} = \\frac{V}{R}',
      'P_{\\text{avg}} = V_{\\text{rms}} I_{\\text{rms}} \\cos\\phi \\quad [\\cos\\phi = \\frac{R}{Z} = \\text{Power Factor}], \\quad Q = \\frac{\\omega_0 L}{R} = \\frac{1}{R}\\sqrt{\\frac{L}{C}}',
    ],
    mnemonics: 'CIVIL mnemonic: In Capacitor (C), Current (I) leads Voltage (V). In Inductor (L), Voltage (V) leads Current (I). At resonance, power factor is unity (cos phi = 1).',
    ncert_highlights: 'NCERT Physics Part 1, Ch 6: Lenz law is a direct consequence of the principle of conservation of energy.',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Ray Optics & Optical Instruments',
    title: 'Lens Maker Formula, Prism Dispersion, Microscope & Telescope',
    key_formulas: [
      '\\frac{1}{f} = (\\mu - 1)\\left(\\frac{1}{R_1} - \\frac{1}{R_2}\\right), \\quad P = \\frac{1}{f\\text{ (m)}} = \\frac{100}{f\\text{ (cm)}}, \\quad P_{\\text{net}} = P_1 + P_2',
      '\\mu = \\frac{\\sin\\left(\\frac{A + \\delta_m}{2}\\right)}{\\sin(A/2)} \\quad [\\text{Prism Formula}], \\quad \\delta = (\\mu - 1)A \\; (\\text{thin prism})',
      '\\sin \\theta_c = \\frac{1}{\\mu} = \\frac{\\mu_r}{\\mu_d} \\quad [\\text{Total Internal Reflection}]',
      'm_{\\text{microscope}} = -\\frac{L}{f_o} \\left(1 + \\frac{D}{f_e}\\right) \\; (\\text{near point}), \\quad m = -\\frac{L}{f_o}\\frac{D}{f_e} \\; (\\text{normal adjustment})',
      'm_{\\text{telescope}} = -\\frac{f_o}{f_e}, \\quad L = f_o + f_e \\quad [\\text{Normal adjustment, inverted image}]',
    ],
    mnemonics: 'Convex glass lens (mu = 1.5) immersed in water (mu = 4/3): focal length quadruples (f_water = 4 f_air). If immersed in liquid with mu > mu_glass, lens REVERSES its nature (convex acts as concave)!',
    ncert_highlights: 'NCERT Physics Part 2, Ch 9: Minimum distance between real object and real image for convex lens is 4f.',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Wave Optics & Diffraction',
    title: 'YDSE Fringe Width, Single Slit Diffraction & Brewster Law',
    key_formulas: [
      '\\beta = \\frac{\\lambda D}{d} \\quad [\\text{Fringe Width}], \\quad y_n = \\frac{n\\lambda D}{d} \\; (\\text{Bright}), \\quad y_n = \\left(n - \\frac{1}{2}\\right)\\frac{\\lambda D}{d} \\; (\\text{Dark})',
      'I = I_1 + I_2 + 2\\sqrt{I_1 I_2}\\cos\\phi \\implies \\frac{I_{\\text{max}}}{I_{\\text{min}}} = \\left(\\frac{\\sqrt{I_1} + \\sqrt{I_2}}{\\sqrt{I_1} - \\sqrt{I_2}}\\right)^2 = \\left(\\frac{a_1 + a_2}{a_1 - a_2}\\right)^2',
      '\\text{Single Slit Minima: } a \\sin\\theta = n\\lambda, \\quad \\text{Central Max Width: } \\beta_0 = \\frac{2\\lambda D}{a} = 2\\beta',
      '\\mu = \\tan i_p \\quad [\\text{Brewster Law: Reflected and refracted rays are perpendicular } (i_p + r = 90^\\circ)]',
      'I = I_0 \\cos^2\\theta \\quad [\\text{Malus Law for Polarizer-Analyzer}]',
    ],
    mnemonics: 'YDSE in water: wavelength contracts to lambda/mu, so fringe width contracts by factor mu (beta_water = beta/mu). Fringe pattern gets narrower!',
    ncert_highlights: 'NCERT Physics Part 2, Ch 10: Interference fringes are of equal width throughout; diffraction fringes have unequal widths (central maximum is double the width of secondaries).',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Modern Physics (Photoelectric, Atoms & Nuclei)',
    title: 'Einstein Photoelectric Equation, Bohr Orbit Energy & Nuclear Binding Energy',
    key_formulas: [
      'E = h\\nu = \\phi_0 + K_{\\text{max}} = h\\nu_0 + e V_s \\implies V_s = \\left(\\frac{h}{e}\\right)\\nu - \\frac{\\phi_0}{e} \\quad [\\text{Slope of } V_s \\text{ vs } \\nu \\text{ is } h/e]',
      'E_n = -\\frac{13.6 Z^2}{n^2}\\text{ eV}, \\quad r_n = 0.529\\frac{n^2}{Z}\\text{ \\AA}, \\quad v_n = 2.18 \\times 10^6 \\frac{Z}{n}\\text{ m/s}',
      '\\frac{1}{\\lambda} = R Z^2 \\left(\\frac{1}{n_1^2} - \\frac{1}{n_2^2}\\right) \\quad [\\text{Lyman } n_1=1 (\\text{UV}), \\text{Balmer } n_1=2 (\\text{Visible}), \\text{Paschen } n_1=3 (\\text{IR})]',
      'R = R_0 A^{1/3} \\; (R_0 = 1.2\\text{ fm}) \\implies \\text{Nuclear Density is CONSTANT for all nuclei } (\\approx 2.3 \\times 10^{17}\\text{ kg/m}^3)',
      '\\Delta E = \\Delta m \\times 931.5\\text{ MeV}, \\quad N(t) = N_0 e^{-\\lambda t} = N_0 (1/2)^{t/t_{1/2}}, \\quad t_{1/2} = \\frac{0.693}{\\lambda}',
    ],
    mnemonics: 'Nuclear density is INDEPENDENT of mass number A. All atomic nuclei (from Hydrogen to Uranium) have virtually identical density ~ 2.3 x 10^17 kg/m^3.',
    ncert_highlights: 'NCERT Physics Part 2, Ch 11: Photoelectric emission is instantaneous (< 10^-9 s); stopping potential depends only on frequency, while saturation current depends on intensity.',
  },
  {
    subject: 'Physics',
    chapter: 'Physics: Semiconductor Electronics & Logic Gates',
    title: 'p-n Junction, Zener Diode, Rectifiers & De Morgan Digital Logic',
    key_formulas: [
      'n_i^2 = n_e \\cdot n_h \\quad [\\text{Mass Action Law in Semiconductors}]',
      '\\text{Half-Wave Rectifier: } \\eta = 40.6\\%, \\; f_{\\text{ripple}} = f; \\quad \\text{Full-Wave Rectifier: } \\eta = 81.2\\%, \\; f_{\\text{ripple}} = 2 f',
      '\\text{Zener Diode: Heavily doped, very thin depletion layer; operates in reverse breakdown as constant voltage regulator}',
      '\\text{De Morgan Laws: } \\overline{A + B} = \\bar{A} \\cdot \\bar{B}, \\quad \\overline{A \\cdot B} = \\bar{A} + \\bar{B}',
      '\\text{Universal Gates: NAND and NOR can implement ANY Boolean function}',
    ],
    mnemonics: 'Full-wave rectifier ripple frequency is 2f (100 Hz for 50 Hz AC). Half-wave ripple frequency is f (50 Hz). Solar cell operates without external bias in 4th quadrant.',
    ncert_highlights: 'NCERT Physics Part 2, Ch 14: Carbon, Silicon, and Germanium all have 4 valence electrons, but Carbon is an insulator (Eg = 5.4 eV), Silicon is a semiconductor (1.1 eV), and Germanium has 0.7 eV.',
  },

  // =========================================================================
  // 4. BOTANY & ZOOLOGY HIGH-YIELD HANDBOOK (20 CARDS)
  // =========================================================================
  {
    subject: 'Botany',
    chapter: 'Biology: Biological Classification & Fungi Classes',
    title: '5 Kingdoms, Fungi Classes (Phyco, Asco, Basidio, Deutero) & Viruses/Lichens',
    key_formulas: [
      '\\text{Phycomycetes (Algal fungi): Aseptate, coenocytic; Motile zoospores; Ex: } \\textit{Mucor}, \\textit{Rhizopus}\\text{ (bread mold)}, \\textit{Albugo}\\text{ (mustard parasite)}',
      '\\text{Ascomycetes (Sac fungi): Septate, branched; Conidia (asexual, exogenously formed); Ascospores (sexual, endogenously formed in ascus); Ex: } \\textit{Penicillium}, \\textit{Aspergillus}, \\textit{Claviceps}, \\textit{Neurospora}',
      '\\text{Basidiomycetes (Club fungi): Septate; Sex organs ABSENT; Basidiospores exogenously produced on basidium; Ex: } \\textit{Agaricus}\\text{ (mushroom)}, \\textit{Ustilago}\\text{ (smut)}, \\textit{Puccinia}\\text{ (rust)}',
      '\\text{Deuteromycetes (Fungi imperfecti): Sexual stage ABSENT or unknown; Ex: } \\textit{Alternaria}, \\textit{Colletotrichum}, \\textit{Trichoderma}',
      '\\text{Viroids: T.O. Diener (1971) } \\implies \\text{Free RNA of low molecular weight, NO protein coat (cause Potato spindle tuber disease)}',
    ],
    mnemonics: 'Spore origins: Conidia = Exogenous (Ascomycetes). Ascospores = Endogenous (Ascomycetes). Basidiospores = EXOGENOUS on sterigmata (Basidiomycetes). Deuteromycetes lack sexual reproduction entirely!',
    ncert_highlights: 'NCERT Biology Class 11, Ch 2: Lichens are symbiotic associations between algae (phycobiont, autotrophic) and fungi (mycobiont, heterotrophic); lichens are sensitive pollution indicators that never grow in SO2 polluted cities.',
  },
  {
    subject: 'Botany',
    chapter: 'Biology: Plant Kingdom Diagnostic Tables',
    title: 'Algae Classes (Chlorophyceae, Phaeophyceae, Rhodophyceae) & Alternation of Generations',
    key_formulas: [
      '\\text{Chlorophyceae (Green Algae): Chlorophyll } a, b; \\text{ Stored food: Starch; Cell wall: Cellulose; Flagella: 2-8 equal apical; Ex: } \\textit{Volvox}, \\textit{Chlamydomonas}, \\textit{Spirogyra}, \\textit{Chara}',
      '\\text{Phaeophyceae (Brown Algae): Chlorophyll } a, c, \\text{ Fucoxanthin; Stored food: Laminarin/Mannitol; Cell wall: Cellulose + Algin; Flagella: 2 unequal lateral; Ex: } \\textit{Ectocarpus}, \\textit{Fucus}, \\textit{Dictyota}, \\textit{Kelps}',
      '\\text{Rhodophyceae (Red Algae): Chlorophyll } a, d, \\text{ r-phycoerythrin; Stored food: Floridean starch; Cell wall: Cellulose + Pectin + Polysulphate esters; Flagella: ABSENT (non-motile!); Ex: } \\textit{Polysiphonia}, \\textit{Porphyra}, \\textit{Gracilaria}, \\textit{Gelidium}',
      '\\text{Agar is obtained from: } \\textit{Gelidium} \\text{ and } \\textit{Gracilaria}; \\text{ Carrageen from red algae; Algin from brown algae}',
    ],
    mnemonics: 'Red algae Rhodophyceae flagella rule: NEVER have flagellated stages throughout life cycle (gametes and spores are strictly non-motile!). Floridean starch structure is very similar to amylopectin and glycogen.',
    ncert_highlights: 'NCERT Biology Class 11, Ch 3: Heterospory in Pteridophytes (Selaginella and Salvinia) produce micro and megaspores, representing the precursor to the seed habit in evolutionary history.',
  },
  {
    subject: 'Zoology',
    chapter: 'Biology: Animal Kingdom Diagnostic Handbook (Non-Chordates)',
    title: 'Phylum Porifera to Echinodermata: Symmetry, Coelom, Excretion & Examples',
    key_formulas: [
      '\\text{Porifera: Cellular level, Choanocytes/Collar cells line spongocoel, Canal system, Internal fertilization; Ex: } \\textit{Sycon}, \\textit{Spongilla}\\text{ (freshwater), } \\textit{Euspongia}\\text{ (bath sponge)}',
      '\\text{Cnidaria (Coelenterata): Tissue level, Radial, Cnidoblasts (defense/capture), Metagenesis (Polyp } \\rightleftharpoons \\text{Medusa); Ex: } \\textit{Obelia}, \\textit{Physalia}\\text{ (Portuguese man-of-war)}',
      '\\text{Ctenophora: Exclusively marine, Bioluminescence, 8 external ciliated comb plates for locomotion; Ex: } \\textit{Pleurobrachia}, \\textit{Ctenoplana}',
      '\\text{Platyhelminthes: Bilateral, Acoelomate, Dorso-ventrally flattened, Flame cells/Protonephridia for osmoregulation; Ex: } \\textit{Taenia}, \\textit{Fasciola}, \\textit{Planaria}\\text{ (high regeneration)}',
      '\\text{Aschelminthes: Pseudocoelomate, Organ-system level, Muscular pharynx; Ex: } \\textit{Ascaris}, \\textit{Wuchereria}\\text{ (filarial worm)}',
      '\\text{Annelida: Metameric segmentation, True coelom, Nephridia for excretion, Closed circulation; Ex: Earthworm, Leech, } \\textit{Nereis}\\text{ (dioecious with parapodia)}',
      '\\text{Arthropoda: Largest phylum (2/3 of all species), Chitinous exoskeleton, Jointed appendages, Malpighian tubules; Ex: } \\textit{Periplaneta}, \\textit{Locusta}, \\textit{Limulus}\\text{ (living fossil)}',
      '\\text{Mollusca: 2nd largest, Unsegmented, Calcareous shell, Radula for rasping, Feather-like ctenidia gills; Ex: } \\textit{Pila}, \\textit{Octopus}\\text{ (devil fish)}',
      '\\text{Echinodermata: Adult radial, Larva bilateral, Water vascular system for locomotion/food capture; Ex: } \\textit{Asterias}\\text{ (starfish)}',
    ],
    mnemonics: 'Coelom milestones: Acoelomate = Platyhelminthes. Pseudocoelomate = Aschelminthes (roundworms). Coelomate/Schizocoelom = Annelida, Arthropoda, Mollusca. Enterocoelom = Echinodermata, Chordata.',
    ncert_highlights: 'NCERT Biology Class 11, Ch 4: Water canal system is diagnostic of Porifera; Water vascular system (ambulacral) is diagnostic of Echinodermata.',
  },
  {
    subject: 'Zoology',
    chapter: 'Biology: Animal Kingdom Diagnostic Handbook (Chordates)',
    title: 'Cyclostomata, Chondrichthyes vs Osteichthyes, Amphibia, Reptilia, Aves & Mammalia',
    key_formulas: [
      '\\text{Chondrichthyes (Cartilaginous): Ventral mouth, Placoid scales, Gill slits WITHOUT operculum, Air bladder ABSENT (must swim constantly to avoid sinking), Claspers on pelvic fins; Ex: } \\textit{Scoliodon}, \\textit{Pristis}, \\textit{Trygon}\\text{ (sting ray)}',
      '\\text{Osteichthyes (Bony): Terminal mouth, Cycloid/Ctenoid scales, Operculum PRESENT (4 pairs gills), Air bladder PRESENT (buoyancy regulation); Ex: } \\textit{Labeo}, \\textit{Catla}, \\textit{Betta}, \\textit{Exocoetus}',
      '\\text{Heart Chambers: 2-chambered (1A + 1V) in Fishes; 3-chambered (2A + 1V) in Amphibia & Reptiles; 4-chambered in Crocodile, Aves & Mammals}',
      '\\text{Aves: Pneumatic bones (air cavities), Crop & Gizzard in alimentary canal, Warm-blooded (Homeotherm), Air sacs supplement respiration; Ex: } \\textit{Neophron}, \\textit{Pavo}',
      '\\text{Mammalia: Mammary glands, Hair on skin, 2 pairs limbs, 12 pairs cranial nerves, Oviparous mammal: } \\textit{Ornithorhynchus}\\text{ (Platypus); Viviparous: } \\textit{Macropus}, \\textit{Homo}',
    ],
    mnemonics: 'Crocodile is the unique REPTILE with a 4-chambered heart! Ornithorhynchus (duck-billed platypus) is the unique oviparous (egg-laying) mammal in NCERT.',
    ncert_highlights: 'NCERT Biology Class 11, Ch 4: Cyclostomes (Petromyzon / Lamprey) are marine but migrate to fresh water for spawning (anadromous migration); within a few days after spawning, they die.',
  },
  {
    subject: 'Botany',
    chapter: 'Biology: Morphology of Flowering Plants',
    title: 'Roots, Stems, Venation, Aestivation, Placentation & Floral Formulas',
    key_formulas: [
      '\\text{Root Modifications: Taproot food storage (Carrot, Turnip); Adventitious (Sweet potato); Prop roots (Banyan); Stilt roots (Maize, Sugarcane); Pneumatophores (} \\textit{Rhizophora} \\text{ for respiration)}',
      '\\text{Aestivation: Valvate (Calotropis); Twisted (China rose, Lady finger, Cotton); Imbricate (Cassia, Gulmohur); Vexillary (Pea, Bean - 1 Standard + 2 Wings + 2 Keel)}',
      '\\text{Placentation: Marginal (Pea); Axile (China rose, Tomato, Lemon); Parietal (Mustard, Argemone - false septum replum); Free central (Dianthus, Primrose); Basal (Sunflower, Marigold)}',
      '\\text{Floral Formula Solanaceae: } \\oplus \\; \\text{K}_{(5)} \\; \\widehat{\\text{C}_{(5)} \\; \\text{A}_5} \\; \\underline{\\text{G}}_{(2)} \\quad [\\text{Epipetalous, bicarpellary, oblique ovary, persistent calyx}]',
      '\\text{Floral Formula Liliaceae: } \\text{Br} \\; \\oplus \\; \\widehat{\\text{P}_{(3+3)} \\; \\text{A}_{3+3}} \\; \\underline{\\text{G}}_{(3)} \\quad [\\text{Perianth tepals, epiphyllous, trilocular ovary}]',
    ],
    mnemonics: 'Placentation shortcuts: Free Central = Di-Prim (Dianthus, Primrose). Parietal = MAP (Mustard, Argemone, Parietal - has replum). Basal = Sun-Mari (Sunflower, Marigold - single ovule at base).',
    ncert_highlights: 'NCERT Biology Class 11, Ch 5: In unilocular ovary of mustard and argemone, ovary becomes two-chambered due to formation of the false septum called replum.',
  },
  {
    subject: 'Botany',
    chapter: 'Biology: Anatomy of Flowering Plants',
    title: 'Meristems, Monocot vs Dicot (Root, Stem, Leaf) & Secondary Growth',
    key_formulas: [
      '\\text{Dicot Stem: Ring arrangement of conjoint, open (cambium present) bundles with starch sheath endodermis}',
      '\\text{Monocot Stem: Scattered, closed (no cambium) bundles, sclerenchymatous bundle sheath, phloem parenchyma ABSENT}',
      '\\text{Dicot Root: 2-4 xylem/phloem patches (diarch to tetrarch), small pith; Monocot Root: Polyarch (>6 xylem), large well-developed pith}',
      '\\text{Isobilateral (Monocot) Leaf: Bulliform cells on adaxial epidermis (empty, colorless cells that roll up leaf to minimize water loss)}',
      '\\text{Secondary Growth: Vascular cambium + Cork cambium (Phellogen). Phellogen produces Phellem (cork) outside and Phelloderm (secondary cortex) inside}',
    ],
    mnemonics: 'Heartwood vs Sapwood: Heartwood (duramen) is central, dark, dead, heavily deposited with tannins/resins/oils, resistant to microbes, does NOT conduct water, provides mechanical support. Sapwood conducts water.',
    ncert_highlights: 'NCERT Biology Class 11, Ch 6: Casparian strips on radial and tangential walls of endodermal cells in roots are made of water-impermeable suberin.',
  },
  {
    subject: 'Botany',
    chapter: 'Biology: Cell Structure & Cell Cycle (Meiosis)',
    title: 'Endomembrane System, Ribosomes 70S/80S & Prophase I Meiosis Stages',
    key_formulas: [
      '\\text{Endomembrane System: Endoplasmic Reticulum (ER) + Golgi Apparatus + Lysosomes + Vacuoles (GERL)}',
      '\\text{Non-Endomembrane Organelles: Mitochondria, Chloroplasts, Peroxisomes (semi-autonomous, circular DNA)}',
      '\\text{Ribosomes: Prokaryote 70S = 50S + 30S; Eukaryote 80S = 60S + 40S (S = Svedberg unit, sedimentation coefficient)}',
      '\\text{Meiosis I Prophase Stages:}',
      '\\text{1. Leptotene: Chromatin condensation starts}',
      '\\text{2. Zygotene: Synapsis of homologous chromosomes, Synaptonemal complex formed, Bivalent/Tetrad visible}',
      '\\text{3. Pachytene: Crossing over between non-sister chromatids mediated by enzyme } \\mathbf{Recombinase}',
      '\\text{4. Diplotene: Dissolution of synaptonemal complex, X-shaped } \\mathbf{Chiasmata} \\text{ appear}',
      '\\text{5. Diakinesis: Terminalisation of chiasmata, nucleolus disappears, nuclear envelope breaks down}',
    ],
    mnemonics: 'Prophase I Stages: Lazy Zebra Plays Diabolical Darts (Leptotene, Zygotene, Pachytene, Diplotene, Diakinesis). Crossing over occurs at Pachytene; Chiasmata become visible at Diplotene!',
    ncert_highlights: 'NCERT Biology Class 11, Ch 10: In S-phase, amount of DNA doubles (2C -> 4C), but number of chromosomes remains the SAME (2n -> 2n). Centriole duplicates in cytoplasm during S-phase.',
  },
  {
    subject: 'Botany',
    chapter: 'Biology: Photosynthesis in Higher Plants',
    title: 'Z-Scheme Light Reaction, C3 Calvin Cycle, C4 Hatch-Slack & Photorespiration',
    key_formulas: [
      '\\text{Non-Cyclic Photophosphorylation: Both PS-II (P680) and PS-I (P700) operate; Yields ATP + NADPH + } O_2',
      '\\text{Cyclic Photophosphorylation: ONLY PS-I (P700) operates; Stroma lamellae (lacks PS-II and NADP reductase); Yields ONLY ATP (NO NADPH, NO } O_2)',
      '\\text{Calvin Cycle (C3): 6 } CO_2 + 18 \\text{ ATP} + 12 \\text{ NADPH} \\rightarrow \\text{Glucose} + 18 \\text{ ADP} + 12 \\text{ NADP}^+',
      '\\text{C4 Pathway: Requires 30 ATP + 12 NADPH per Glucose (Kranz anatomy in Maize, Sugarcane)}',
      '\\text{Photorespiration (C2 Cycle): RuBisCO binds } O_2 \\rightarrow 1 \\text{ PGA (3C)} + 1 \\text{ Phosphoglycolate (2C)} \\quad [\\text{Wasteful process: NO ATP, NO sugar produced}]',
    ],
    mnemonics: 'C4 plants possess KRANZ anatomy: Mesophyll has PEP carboxylase (primary CO2 acceptor is 3-carbon PEP; NO RuBisCO). Bundle sheath cells have RuBisCO (agranal chloroplasts, thick walls, no intercellular spaces) -> eliminates photorespiration completely!',
    ncert_highlights: 'NCERT Biology Class 11, Ch 13: Water splitting complex (oxygen evolving complex) is associated with PS-II on the INNER lumen side of the thylakoid membrane.',
  },
  {
    subject: 'Botany',
    chapter: 'Biology: Respiration in Plants',
    title: 'EMP Glycolysis, Link Reaction, TCA Krebs Cycle & ETS Complex I-IV',
    key_formulas: [
      '\\text{Glycolysis (Cytoplasm): Glucose (6C) } \\rightarrow 2 \\text{ Pyruvate (3C)} + 2 \\text{ ATP} + 2 \\text{ NADH} \\quad [\\text{Common to aerobic and anaerobic}]',
      '\\text{Link Reaction (Matrix): 2 Pyruvate } + 2 \\text{ CoA} + 2 \\text{ NAD}^+ \\xrightarrow{\\text{Pyruvate dehydrogenase}} 2 \\text{ Acetyl-CoA} + 2 CO_2 + 2 \\text{ NADH}',
      '\\text{Krebs Cycle (Matrix): 2 Acetyl-CoA } \\rightarrow 4 CO_2 + 6 \\text{ NADH} + 2 \\text{ FADH}_2 + 2 \\text{ GTP/ATP}',
      '\\text{ETS Complexes: Complex I (NADH dehydrogenase); Complex II (Succinate dehydrogenase / FADH2); Complex III (Cytochrome bc1); Complex IV (Cytochrome c oxidase: Cyt a, a3 + 2 Cu centers); Complex V (ATP Synthase)}',
      'RQ = \\frac{\\text{Volume of } CO_2 \\text{ evolved}}{\\text{Volume of } O_2 \\text{ consumed}} \\quad [\\text{Carbohydrate}=1.0, \\; \\text{Tripalmitin (Fat)}=0.7, \\; \\text{Proteins}=0.9, \\; \\text{Organic Acids}>1.0]',
    ],
    mnemonics: 'Ubiquinone (UQ/CoQ) is a mobile carrier in inner mitochondrial membrane that receives electrons from BOTH Complex I (via NADH) and Complex II (via FADH2). Cytochrome c is a mobile peripheral protein transferring electrons between Complex III and IV.',
    ncert_highlights: 'NCERT Biology Class 11, Ch 14: Oxidation of 1 molecule of NADH yields 3 ATP; oxidation of 1 molecule of FADH2 yields 2 ATP via oxidative phosphorylation.',
  },
  {
    subject: 'Botany',
    chapter: 'Biology: Plant Growth Regulators (PGRs)',
    title: 'Auxin, Gibberellin, Cytokinin, Ethylene & Abscisic Acid Functions',
    key_formulas: [
      '\\text{Auxin (IAA, IBA, NAA, 2,4-D): Apical dominance, rooting in stem cuttings, prevents premature fruit/leaf fall, promotes flowering in pineapple, 2,4-D weedicide for dicots}',
      '\\text{Gibberellins (}GA_3\\text{): Internode elongation (bolting in cabbage/beet), increases stalk length in grapes, breaks seed dormancy, speeds malting in brewing}',
      '\\text{Cytokinins (Kinetin, Zeatin): Promotes cell division, overcomes apical dominance, promotes lateral shoot growth, delays leaf senescence (nutrient mobilization)}',
      '\\text{Ethylene (Gaseous): Promotes horizontal growth and fruit ripening (climacteric respiratory burst), promotes female flowers in cucumber, breaks peanut seed dormancy}',
      '\\text{Abscisic Acid (ABA): Stress hormone, closes stomata during drought, promotes seed dormancy, inhibits growth and metabolism (Antagonist to Gibberellins)}',
    ],
    mnemonics: 'Antagonistic pairs in NCERT: ABA vs GA (ABA induces dormancy; GA breaks dormancy and promotes alpha-amylase). Auxin vs Cytokinin (Auxin maintains apical dominance; Cytokinin overcomes it).',
    ncert_highlights: 'NCERT Biology Class 11, Ch 15: 2,4-D is widely used as a selective weedicide to eradicate broad-leaved dicot weeds without affecting mature monocot cereal crops.',
  },
  {
    subject: 'Botany',
    chapter: 'Biology: Sexual Reproduction in Flowering Plants',
    title: 'Microsporogenesis, 7-Celled Embryo Sac, Double Fertilization & Apomixis',
    key_formulas: [
      '\\text{Pollen Grain: Vegetative cell (larger, food reserve) + Generative cell (divides to form 2 male gametes); Exine of sporopollenin, Intine of cellulose+pectin}',
      '\\text{Mature Female Gametophyte (Embryo Sac): 7-celled, 8-nucleate } \\implies 3 \\text{ Antipodals} + 2 \\text{ Synergids with filiform apparatus} + 1 \\text{ Egg cell} + 1 \\text{ Central cell with 2 polar nuclei}',
      '\\text{Double Fertilization: Syngamy } (n + n \\rightarrow 2n\\text{ Zygote}) + \\text{Triple Fusion } (n + 2n \\rightarrow 3n\\text{ Primary Endosperm Nucleus})',
      '\\text{Apomixis: Formation of seeds without fertilization (e.g. Asteraceae, grasses); mimics sexual reproduction}',
      '\\text{Polyembryony: Presence of more than one embryo in a seed (e.g. } \\textit{Citrus}, \\text{ mango due to nucellar cells protruding into embryo sac)}',
    ],
    mnemonics: 'Filiform apparatus on synergids guides entry of pollen tube into embryo sac. Tapetum is the innermost multinucleated anther layer that nourishes developing microspores and synthesizes sporopollenin.',
    ncert_highlights: 'NCERT Biology Class 12, Ch 2: Sporopollenin is the most resistant organic material known; withstands high temperatures, strong acids, and alkali; no known enzyme degrades it.',
  },
  {
    subject: 'Botany',
    chapter: 'Biology: Principles of Inheritance & Variation',
    title: 'Mendelian Crosses, Codominance, Morgan Drosophila Linkage & Pedigree Charts',
    key_formulas: [
      '\\text{Monohybrid: Phenotype } 3:1, \\; \\text{Genotype } 1:2:1; \\quad \\text{Dihybrid: Phenotype } 9:3:3:1, \\; \\text{Genotype } 1:2:1:2:4:2:1:2:1',
      '\\text{Test Cross: Individual of dominant phenotype } \\times \\text{ Homozygous recessive } \\implies 1:1 \\text{ (monohybrid) or } 1:1:1:1 \\text{ (dihybrid)}',
      '\\text{Incomplete Dominance (Snapdragon/Antirrhinum): Phenotypic and genotypic ratio are IDENTICAL } 1:2:1 \\text{ (Red : Pink : White)}',
      '\\text{Codominance & Multiple Alleles: ABO blood group governed by gene } I (I^A, I^B, i) \\implies 6 \\text{ genotypes, } 4 \\text{ phenotypes}',
      '\\text{Morgan Linkage: Recombination between Yellow body & White eye was 1.3\\% (tight linkage); White eye & Miniature wing was 37.2\\% (loose linkage)}',
      '\\text{Genetic Disorders: Down Syndrome (Trisomy 21, 47 ch); Klinefelter (47, XXY, sterile male with gynaecomastia); Turner Syndrome (45, X0, sterile female, webbed neck)}',
    ],
    mnemonics: 'Pedigree rules: Autosomal Dominant = Affected children MUST have affected parent (e.g. Myotonic dystrophy). Autosomal Recessive = Skips generations, unaffected parents have affected child (e.g. Sickle cell anemia, Phenylketonuria, Albinism). X-linked recessive: Criss-cross inheritance (carrier mother passes to sons, e.g. Hemophilia, Color blindness).',
    ncert_highlights: 'NCERT Biology Class 12, Ch 5: Sickle cell anemia is caused by point mutation: GAG codon mutated to GUG in beta-globin chain, substituting Glutamic acid with Valine at position 6.',
  },
  {
    subject: 'Botany',
    chapter: 'Biology: Molecular Basis of Inheritance',
    title: 'DNA Double Helix, Meselson-Stahl, Genetic Code & Lac Operon',
    key_formulas: [
      '\\text{B-DNA: Pitch } = 3.4\\text{ nm, 10 base pairs per turn, distance between adjacent pairs } = 0.34\\text{ nm}; \\quad \\text{Length of human diploid DNA } \\approx 2.2\\text{ meters}',
      '\\text{Chargaff Rule: } A = T, \\; G = C \\implies \\frac{A+G}{T+C} = 1.0; \\quad \\frac{A+T}{G+C} \\text{ is species-specific}',
      '\\text{Genetic Code: 64 codons; 61 code for 20 amino acids; 3 Stop codons: UAA (Ochre), UAG (Amber), UGA (Opal); Initiator: AUG (Methionine)}',
      '\\text{Lac Operon (Jacob & Monod): Structural genes: } z \\text{ (} \\beta\\text{-galactosidase)}, y \\text{ (permease)}, a \\text{ (transacetylase)}',
      '\\text{Allolactose acts as inducer binding to repressor protein, inactivating it and allowing RNA polymerase to transcribe operon}',
    ],
    mnemonics: 'DNA Polymerase synthesizes strictly 5\' -> 3\' direction. Therefore, leading strand synthesis is continuous; lagging strand is discontinuous forming Okazaki fragments joined by DNA Ligase.',
    ncert_highlights: 'NCERT Biology Class 12, Ch 6: Meselson and Stahl (1958) grew E. coli in 15N medium then transferred to 14N to prove semiconservative replication (Generation 1 = 100% hybrid density; Generation 2 = 50% hybrid + 50% light).',
  },
  {
    subject: 'Botany',
    chapter: 'Biology: Biotechnology Principles & Applications',
    title: 'pBR322 Vector Map, Restriction Enzymes, PCR Cycles & Recombinant DNA',
    key_formulas: [
      '\\text{pBR322 Plasmid Vector: Selectable markers: } amp^R \\text{ (contains } Pst\\text{ I, } Pvu\\text{ I)} \\text{ and } tet^R \\text{ (contains } Bam\\text{HI, } Sal\\text{ I)}',
      '\\text{Insertional Inactivation: Gene inserted at } Bam\\text{HI in } tet^R \\implies \\text{Recombinant loses tetracycline resistance (grows on ampicillin, dies on tetracycline)}',
      '\\text{PCR 3 Steps: 1. Denaturation (94-96}^\\circ\\text{C, separation of DNA strands); 2. Annealing (50-65}^\\circ\\text{C, primers bind); 3. Extension (72}^\\circ\\text{C, Taq polymerase from } \\textit{Thermus aquaticus}\\text{)}',
      '\\text{Bt Cotton: Soil bacterium } \\textit{Bacillus thuringiensis} \\text{ produces Cry toxins; inactive protoxin becomes active in alkaline gut pH of insect larva}',
      '\\text{ADA Gene Therapy: First clinical gene therapy (1990) for 4-year-old girl with Adenosine Deaminase deficiency using retroviral vector}',
    ],
    mnemonics: 'Restriction endonuclease EcoRI recognition palindrome: 5\'-GAATTC-3\' (cuts between G and A yielding sticky ends). Gel electrophoresis: DNA fragments are negatively charged and migrate toward ANODE (smaller fragments travel farthest).',
    ncert_highlights: 'NCERT Biology Class 12, Ch 11: Taq DNA polymerase is unique because it remains active at high temperatures (~95 deg C) required for thermal denaturation in PCR.',
  },
  {
    subject: 'Botany',
    chapter: 'Biology: Ecology & Environment Master Sheet',
    title: 'Population Growth Equations, Interspecific Interactions & Biodiversity',
    key_formulas: [
      '\\text{Exponential Growth: } \\frac{dN}{dt} = r N \\implies N_t = N_0 e^{rt} \\quad [J\\text{-shaped curve, unlimited resources}]',
      '\\text{Logistic Growth: } \\frac{dN}{dt} = r N \\left(\\frac{K - N}{K}\\right) \\quad [\\text{Sigmoid/S-shaped Verhulst-Pearl curve; } K = \\text{Carrying Capacity}]',
      '\\text{Species-Area Relationship (Alexander von Humboldt): } \\log S = \\log C + Z \\log A \\quad [Z = 0.1-0.2 \\text{ regional; } 0.6-1.2 \\text{ continents}]',
      '\\text{10\\% Energy Law: Only 10\\% energy transfers between trophic levels; Ecological pyramids of energy are ALWAYS upright}',
      '\\text{Population Interactions: Mutualism (+/+); Predation/Parasitism (+/-); Commensalism (+/0, e.g. orchid on mango, barnacles on whale); Amensalism (-/0, e.g. } \\textit{Penicillium} \\text{ inhibiting bacteria)}',
    ],
    mnemonics: 'The Evil Quartet of Biodiversity Loss: 1. Habitat loss & fragmentation (most important!), 2. Over-exploitation, 3. Alien species invasion (Nile perch, Water hyacinth/Eichhornia, Parthenium, African catfish Clarias), 4. Co-extinctions.',
    ncert_highlights: 'NCERT Biology Class 12, Ch 15: India possesses 8.1% of global species diversity despite occupying only 2.4% of the world\'s geographical land area, ranking among top 12 mega-diversity nations.',
  },
  {
    subject: 'Zoology',
    chapter: 'Biology: Human Physiology (Breathing & Circulation)',
    title: 'Lung Volumes, Oxyhemoglobin Dissociation Curve, Cardiac Cycle & ECG',
    key_formulas: [
      '\\text{Lung Volumes: TV } = 500\\text{ mL}; \\; \\text{IRV } = 2500-3000\\text{ mL}; \\; \\text{ERV } = 1000-1100\\text{ mL}; \\; \\text{RV } = 1100-1200\\text{ mL}',
      '\\text{Vital Capacity: } VC = ERV + TV + IRV \\approx 4000-4600\\text{ mL}; \\quad TLC = VC + RV \\approx 5800\\text{ mL}',
      '\\text{Bohr Effect: } O_2\\text{-Hb curve shifts RIGHT in tissues (unloads } O_2) \\implies \\text{High } pCO_2, \\text{ High } H^+ (\\text{low pH}), \\text{ High temperature}',
      '\\text{Cardiac Output} = \\text{Stroke Volume (SV)} \\times \\text{Heart Rate (HR)} = 70\\text{ mL} \\times 72\\text{ bpm} \\approx 5040\\text{ mL/min}',
      '\\text{Cardiac Cycle (0.8s): Atrial systole (0.1s) } \\rightarrow \\text{Ventricular systole (0.3s) } \\rightarrow \\text{Joint diastole (0.4s)}',
      '\\text{ECG: P-wave (Atrial depolarization); QRS complex (Ventricular depolarization, counting gives HR); T-wave (Ventricular repolarization)}',
    ],
    mnemonics: 'Heart Sounds: Lub (1st sound) = closure of bicuspid/mitral & tricuspid valves at onset of ventricular systole. Dub (2nd sound) = closure of semilunar valves at onset of ventricular diastole.',
    ncert_highlights: 'NCERT Biology Class 11, Ch 17 & 18: Every 100 mL of oxygenated blood delivers 5 mL of O2 to tissues; 100 mL of deoxygenated blood delivers 4 mL of CO2 to alveoli.',
  },
  {
    subject: 'Zoology',
    chapter: 'Biology: Human Physiology (Excretion & Locomotion)',
    title: 'Nephron Counter-Current Mechanism, RAAS Axis & Muscle Contraction',
    key_formulas: [
      '\\text{GFR (Glomerular Filtration Rate)} = 125\\text{ mL/min} = 180\\text{ L/day} \\implies >99\\% \\text{ of filtrate is reabsorbed into blood}',
      '\\text{Counter-Current Mechanism: Loop of Henle and Vasa Recta create 300 to 1200 mOsmol/L medullary gradient (NaCl and Urea)}',
      '\\text{RAAS Axis: Low GFR/blood pressure } \\rightarrow \\text{Renin (JGA) converts Angiotensinogen } \\rightarrow \\text{Angiotensin I } \\rightarrow \\text{Angiotensin II (vasoconstrictor) } \\rightarrow \\text{Aldosterone (adrenal cortex)}',
      '\\text{ANF (Atrial Natriuretic Factor): Released by heart atria in response to high BP, causes vasodilation and opposes RAAS}',
      '\\text{Sliding Filament Theory: Ca}^{2+} \\text{ binds to Troponin C, unmasking myosin-binding sites on actin; ATP hydrolysis drives power stroke}',
      '\\text{During Contraction: A-band retains constant width; I-band shortens; H-zone disappears}',
    ],
    mnemonics: 'Descending loop of Henle is permeable to WATER, impermeable to electrolytes. Ascending loop of Henle is impermeable to water, actively transports electrolytes out.',
    ncert_highlights: 'NCERT Biology Class 11, Ch 19 & 20: Human skeleton has 206 bones (Axial: 80, Appendicular: 126). 12 pairs of ribs: 1-7 true ribs (vertebrosternal), 8-10 false ribs (vertebrochondral), 11-12 floating ribs.',
  },
  {
    subject: 'Zoology',
    chapter: 'Biology: Human Physiology (Neural & Endocrine)',
    title: 'Nerve Impulse Action Potential, Endocrine Hormones & Feedback Loops',
    key_formulas: [
      '\\text{Resting Potential: } -70\\text{ mV (Axon interior negatively charged: high } K^+, \\text{ low } Na^+; \\text{ maintained by } 3 Na^+ \\text{ out } / \\; 2 K^+ \\text{ in pump)}',
      '\\text{Depolarization: Stimulus opens voltage-gated } Na^+ \\text{ channels } \\implies \\text{Rapid influx of } Na^+ \\implies \\text{Reverses to } +30\\text{ mV}',
      '\\text{Repolarization: } Na^+ \\text{ channels close, voltage-gated } K^+ \\text{ channels open } \\implies \\text{Efflux of } K^+ \\implies \\text{Restores negative potential}',
      '\\text{Peptide Hormones (Insulin, Glucagon, Pituitary, Hypothalamic): Bind to cell-surface receptors, generate 2nd messengers (cAMP, } IP_3, Ca^{2+})',
      '\\text{Steroid Hormones (Estrogen, Progesterone, Testosterone, Cortisol): Cross membrane, bind intracellular nuclear receptors}',
      '\\text{Calcium Balance: Calcitonin (Thyroid) LOWERS blood } Ca^{2+}; \\quad \\text{Parathormone (PTH) RAISES blood } Ca^{2+} \\text{ (Antagonistic pair)}',
    ],
    mnemonics: 'Calcium mnemonic: CalciTONIN TONES DOWN (lowers) blood calcium by depositing it in bones. PTH (Parathyroid) TAKES OUT calcium from bones and increases reabsorption in nephron.',
    ncert_highlights: 'NCERT Biology Class 11, Ch 21 & 22: Adrenal medulla secretes catecholamines (adrenaline/epinephrine and noradrenaline), called emergency hormones or 3F (Fight, Flight, Fright) hormones.',
  },
  {
    subject: 'Zoology',
    chapter: 'Biology: Human Reproduction & Embryonic Development',
    title: 'Spermatogenesis, Oogenesis, Menstrual Cycle Hormonal Spikes & Implantation',
    key_formulas: [
      '\\text{Spermatogenesis: 1 Spermatogonium (2n) } \\rightarrow 1 \\text{ Primary Spermatocyte (2n) } \\rightarrow 2 \\text{ Secondary (n) } \\rightarrow 4 \\text{ Spermatids (n) } \\rightarrow 4 \\text{ Spermatozoa (n)}',
      '\\text{Oogenesis: 1 Oogonium (2n) } \\rightarrow 1 \\text{ Primary Oocyte arrested at Prophase I (Diplotene) } \\rightarrow \\text{At puberty, yields 1 Secondary Oocyte (arrested at Metaphase II) } + 1 \\text{ First Polar Body}',
      '\\text{Menstrual Cycle (28 days): Follicular phase (Estrogen rises) } \\rightarrow \\text{Day 14: } \\mathbf{LH\\; Surge} \\text{ triggers ovulation } \\rightarrow \\text{Luteal phase (Corpus Luteum secretes Progesterone)}',
      '\\text{Fertilization occurs in the Ampullary region of Fallopian tube; Cleavage forms Morula (8-16 blastomeres) } \\rightarrow \\text{Blastocyst implants in Endometrium}',
    ],
    mnemonics: 'Sertoli cells nourish developing sperm and secrete inhibin. Leydig (interstitial) cells secrete androgens/testosterone under LH (ICSH) stimulation.',
    ncert_highlights: 'NCERT Biology Class 12, Ch 3: Acrosome of sperm is derived from Golgi apparatus and contains hyaluronidase (sperm lysin) to penetrate zona pellucida of ovum.',
  },
  {
    subject: 'Zoology',
    chapter: 'Biology: Reproductive Health & Evolution',
    title: 'Contraceptives, ART (ZIFT vs IUT), Hardy-Weinberg Equilibrium & Homology',
    key_formulas: [
      '\\text{Copper-releasing IUDs: CuT, Cu7, Multiload 375 } \\implies \\text{Cu ions suppress sperm motility and fertilizing capacity}',
      '\\text{Hormone-releasing IUDs: Progestasert, LNG-20 } \\implies \\text{Make uterus unsuitable for implantation and cervix hostile to sperm}',
      '\\text{ART: ZIFT (Zygote Intra-Fallopian Transfer): Zygote or embryo with } \\le 8 \\text{ blastomeres into fallopian tube}',
      '\\text{ART: IUT (Intra-Uterine Transfer): Embryo with } > 8 \\text{ blastomeres into uterus}',
      '\\text{Hardy-Weinberg Principle: } p^2 + 2pq + q^2 = 1, \\quad p + q = 1 \\quad [p = \\text{freq of allele } A, \\; q = \\text{freq of allele } a]',
      '\\text{Homologous Organs (Divergent Evolution): Same origin/anatomy, different functions (Forelimbs of human, cheetah, whale, bat; Thorn of } \\textit{Bougainvillea} \\text{ & Tendril of } \\textit{Cucurbita}\\text{)}',
      '\\text{Analogous Organs (Convergent Evolution): Different origin, similar function (Wings of butterfly & bird; Eye of octopus & mammal; Flippers of penguin & dolphin)}',
    ],
    mnemonics: 'Human evolution order: Ramapithecus (more man-like, 15 mya) -> Australopithecus (fruit eater, 2 mya) -> Homo habilis (650-800 cc, tool maker, vegetarian) -> Homo erectus (900 cc, ate meat) -> Neanderthal (1400 cc, buried dead) -> Homo sapiens.',
    ncert_highlights: 'NCERT Biology Class 12, Ch 4 & 7: Industrial melanism in Biston betularia in England is an authentic example of natural selection (directional selection).',
  },
];

async function seedExhaustiveCheatsheets() {
  console.log('=== STARTING EXHAUSTIVE NCERT REVISION HANDBOOK SEEDING ===');
  console.log(`Total Hand-Crafted Modules: ${COMPREHENSIVE_CHEATSHEETS.length}`);

  const counts = {};
  COMPREHENSIVE_CHEATSHEETS.forEach(c => {
    counts[c.subject] = (counts[c.subject] || 0) + 1;
  });
  console.log('Subject Breakdown:', counts);

  // 1. Clear previous cheatsheets to prevent stale or duplicate entries
  console.log('Clearing old cheatsheets table in Supabase...');
  const { error: delError } = await supabase.from('cheatsheets').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (delError) {
    console.warn('Note on table clear:', delError.message);
  }

  // 2. Insert all 70 modules in clean chunks of 10
  const chunkSize = 10;
  let totalInserted = 0;

  for (let i = 0; i < COMPREHENSIVE_CHEATSHEETS.length; i += chunkSize) {
    const chunk = COMPREHENSIVE_CHEATSHEETS.slice(i, i + chunkSize);
    const { data, error } = await supabase.from('cheatsheets').insert(chunk).select('id');

    if (error) {
      console.error(`Error inserting chunk ${i / chunkSize + 1}:`, error.message);
    } else {
      totalInserted += data.length;
      console.log(`Inserted chunk ${i / chunkSize + 1} (${data.length} modules) -> Total in Supabase: ${totalInserted}`);
    }
  }

  // 3. Save local persistent JSON copy
  const jsonPath = path.join(__dirname, '..', 'data', 'cheatsheets.json');
  fs.writeFileSync(jsonPath, JSON.stringify(COMPREHENSIVE_CHEATSHEETS, null, 2), 'utf8');
  console.log(`Saved backup copy to: ${jsonPath}`);

  // 4. Verify in database
  const { count } = await supabase.from('cheatsheets').select('*', { count: 'exact', head: true });
  console.log(`=== SEEDING VERIFIED: All ${count} NCERT Hand-Book Modules are live in Supabase! ===`);
}

seedExhaustiveCheatsheets().catch(err => {
  console.error('Fatal handbook seeding error:', err);
  process.exit(1);
});
