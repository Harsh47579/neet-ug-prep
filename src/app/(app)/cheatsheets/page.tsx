'use client';

import React, { useState, useEffect } from 'react';
import { Subject, Cheatsheet } from '@/types/database';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { KaTexFormula } from '@/components/KaTexFormula';
import { 
  FileText, 
  Sparkles, 
  BookOpen, 
  Lightbulb, 
  Database, 
  Filter, 
  Plus, 
  CheckCircle2,
  Atom,
  TestTubes,
  Leaf,
  Dna
} from 'lucide-react';

const ESSENTIAL_CHEATSHEETS: Omit<Cheatsheet, 'id' | 'created_at'>[] = [
  {
    subject: 'Physics',
    chapter: 'Ray Optics & Optical Instruments',
    title: 'Lens Formulas, Power & Refraction at Spherical Surfaces',
    key_formulas: [
      '\\frac{1}{f} = (\\mu - 1)\\left(\\frac{1}{R_1} - \\frac{1}{R_2}\\right) \\quad \\text{[Lens Maker Formula]}',
      'P = \\frac{1}{f\\text{ (in meters)}} = \\frac{100}{f\\text{ (in cm)}} \\quad \\text{[Power in Diopters]}',
      '\\frac{\\mu_2}{v} - \\frac{\\mu_1}{u} = \\frac{\\mu_2 - \\mu_1}{R} \\quad \\text{[Spherical Surface Refraction]}',
      'm = \\frac{v}{u} = \\frac{f}{f + u} = \\frac{f - v}{f} \\quad \\text{[Linear Magnification]}',
    ],
    mnemonics: 'For lenses: Real image is INVERTED (+v on other side); Virtual image is ERECT (-v on same side). Glass in water: Focal length quadruples (4x)!',
    ncert_highlights: 'NCERT Physics Part 2, Ch 9: Minimum distance between real object and real image for convex lens is 4f.',
  },
  {
    subject: 'Physics',
    chapter: 'Current Electricity',
    title: 'Drift Velocity, Resistance & Kirchhoff Rules',
    key_formulas: [
      'v_d = \\frac{e E \\tau}{m} = \\frac{I}{n e A} \\quad \\text{[Drift Velocity]}',
      'R = \\rho \\frac{l}{A} \\quad \\text{Stretched } n\\text{-times} \\implies R\' = n^2 R',
      '\\sum I_{in} = \\sum I_{out} \\quad \\text{[KCL: Charge Conservation]}',
      '\\sum \\Delta V = 0 \\quad \\text{[KVL: Energy Conservation]}',
    ],
    mnemonics: 'BB ROY of Great Britain had Very Good Wife (Color code: 0 to 9: Black, Brown, Red, Orange, Yellow, Green, Blue, Violet, Grey, White).',
    ncert_highlights: 'NCERT Physics Part 1, Ch 3: Resistance of semiconductor DECREASES with temperature (negative temperature coefficient of resistance).',
  },
  {
    subject: 'Chemistry',
    chapter: 'Chemical Kinetics',
    title: 'Integrated Rate Laws & Half-Life Relationships',
    key_formulas: [
      'k = \\frac{1}{t} \\left([A]_0 - [A]\\right) \\implies t_{1/2} = \\frac{[A]_0}{2k} \\quad \\text{[Zero Order]}',
      'k = \\frac{2.303}{t} \\log\\frac{[A]_0}{[A]} \\implies t_{1/2} = \\frac{0.693}{k} \\quad \\text{[First Order]}',
      't_{99.9\\%} = 10 \\times t_{1/2} \\quad \\text{[First Order 10x Shortcut]}',
      '\\ln \\frac{k_2}{k_1} = \\frac{E_a}{R} \\left(\\frac{1}{T_1} - \\frac{1}{T_2}\\right) \\quad \\text{[Arrhenius Equation]}',
    ],
    mnemonics: 'First-order half-life is strictly INDEPENDENT of initial concentration. Rate constant units: (mol/L)^(1-n) * s^(-1).',
    ncert_highlights: 'NCERT Chemistry Part 1, Ch 4: Catalyst lowers activation energy (Ea) equally for forward and backward reactions; does NOT alter Delta G or equilibrium constant.',
  },
  {
    subject: 'Chemistry',
    chapter: 'Thermodynamics & Energetics',
    title: 'First & Second Laws, Enthalpy & Spontaneity',
    key_formulas: [
      '\\Delta U = q + w = q - P \\Delta V \\quad \\text{[First Law of Thermodynamics]}',
      '\\Delta H = \\Delta U + \\Delta n_g R T',
      '\\Delta G = \\Delta H - T \\Delta S \\quad \\text{[Gibbs Helmholtz]}',
      '\\Delta G^\\circ = -RT \\ln K_{eq} = -2.303 R T \\log K_{eq}',
    ],
    mnemonics: 'Spontaneity: Delta G < 0 always spontaneous. If Delta H < 0 and Delta S > 0, spontaneous at ALL temperatures!',
    ncert_highlights: 'NCERT Chemistry Part 1, Ch 6: Standard enthalpy of formation of elementary substances in standard state is ZERO (e.g., O2 gas, C graphite, Br2 liquid).',
  },
  {
    subject: 'Botany',
    chapter: 'Photosynthesis in Higher Plants',
    title: 'Light Reaction, Z-Scheme, C3 & C4 Pathways',
    key_formulas: [
      '6\\text{CO}_2 + 18\\text{ATP} + 12\\text{NADPH} \\rightarrow \\text{Glucose} + 18\\text{ADP} + 12\\text{NADP}^+ \\quad \\text{[C3 Calvin Cycle]}',
      '\\text{C4 Plant Requirement: } 30\\text{ ATP} + 12\\text{ NADPH per Glucose molecule}',
      '\\text{Photosystem II (P680) } \\rightarrow \\text{ Splitting of water on inner thylakoid membrane: } 2\\text{H}_2\\text{O} \\rightarrow 4\\text{H}^+ + \\text{O}_2 + 4e^-',
    ],
    mnemonics: 'C4 Kranz anatomy: Mesophyll has PEPcase (no RuBisCO); Bundle sheath has RuBisCO (no PEPcase, agranal chloroplasts, no photorespiration).',
    ncert_highlights: 'NCERT Biology Class 11, Ch 13: RuBisCO is the most abundant enzyme on Earth. In C3 plants, photorespiration wastes ~25% of fixed CO2.',
  },
  {
    subject: 'Zoology',
    chapter: 'Human Physiology: Circulation & ECG',
    title: 'Cardiac Cycle, Output & Standard Electrocardiogram',
    key_formulas: [
      '\\text{Cardiac Output (CO)} = \\text{Stroke Volume (SV)} \\times \\text{Heart Rate (HR)} = 70\\text{ mL} \\times 72\\text{ bpm} \\approx 5040\\text{ mL/min}',
      '\\text{Stroke Volume} = \\text{End Diastolic Volume (EDV)} - \\text{End Systolic Volume (ESV)} = 120 - 50 = 70\\text{ mL}',
      '\\text{Duration of Cardiac Cycle} = \\frac{60}{72} = 0.8\\text{ seconds (0.1s Atrial systole + 0.3s Ventricular systole + 0.4s Joint diastole)}',
    ],
    mnemonics: 'ECG Waves: P = Atrial depolarization; QRS = Ventricular depolarization (counting QRS gives heart rate!); T = Ventricular repolarization.',
    ncert_highlights: 'NCERT Biology Class 11, Ch 18: SAN (Sino-atrial node) generates maximum number of action potentials (70-75/min) and is called pacemaker.',
  },
];

export default function CheatsheetsPage() {
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'All'>('All');
  const [cheatsheets, setCheatsheets] = useState<Cheatsheet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);

  // Fetch real cheatsheets from Supabase
  const loadCheatsheets = async () => {
    setIsLoading(true);
    if (isSupabaseConfigured && supabase) {
      try {
        let query = supabase.from('cheatsheets').select('*').order('subject');
        if (selectedSubject !== 'All') {
          query = query.eq('subject', selectedSubject);
        }
        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          setCheatsheets(data as Cheatsheet[]);
          setIsLoading(false);
          return;
        }
      } catch (e) {
        console.warn('Supabase cheatsheet fetch failed:', e);
      }
    }

    // Local cached fallback
    const local = JSON.parse(localStorage.getItem('neet_cheatsheets') || 'null');
    if (local && local.length > 0) {
      const filtered = selectedSubject === 'All' ? local : local.filter((c: Cheatsheet) => c.subject === selectedSubject);
      setCheatsheets(filtered);
    } else {
      // Clean empty state if not seeded yet
      setCheatsheets([]);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadCheatsheets();
  }, [selectedSubject]);

  // Seed cheatsheets into Supabase / storage
  const handleSeedEssentialCheatsheets = async () => {
    setIsSeeding(true);
    const withIds: Cheatsheet[] = ESSENTIAL_CHEATSHEETS.map((c, i) => ({
      ...c,
      id: `cs-${Date.now()}-${i}`,
      created_at: new Date().toISOString(),
    }));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('cheatsheets').insert(withIds);
      } catch (e) {
        console.error('Supabase cheatsheet insert error:', e);
      }
    }

    localStorage.setItem('neet_cheatsheets', JSON.stringify(withIds));
    await loadCheatsheets();
    setIsSeeding(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
              NEET UG High-Yield Cheatsheets
            </span>
            <span className="text-xs text-neutral-400">
              Instant KaTeX Formula Cards
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white mt-1">
            Quick-Revision Formulas, Mnemonics & NCERT Traps
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Essential high-frequency formulas and NCERT textbook reference points for rapid last-minute revision.
          </p>
        </div>

        {cheatsheets.length === 0 && !isLoading && (
          <button
            onClick={handleSeedEssentialCheatsheets}
            disabled={isSeeding}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            {isSeeding ? 'Seeding...' : 'Load Essential NEET Cheatsheets'}
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="bg-white dark:bg-neutral-900 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs flex items-center gap-2 text-xs overflow-x-auto">
        {(['All', 'Physics', 'Chemistry', 'Botany', 'Zoology'] as const).map(subj => (
          <button
            key={subj}
            onClick={() => setSelectedSubject(subj)}
            className={`px-3.5 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
              selectedSubject === subj
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200'
            }`}
          >
            {subj === 'Physics' && <Atom className="w-3.5 h-3.5" />}
            {subj === 'Chemistry' && <TestTubes className="w-3.5 h-3.5" />}
            {subj === 'Botany' && <Leaf className="w-3.5 h-3.5" />}
            {subj === 'Zoology' && <Dna className="w-3.5 h-3.5" />}
            <span>{subj}</span>
          </button>
        ))}
      </div>

      {/* Cheatsheets Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="h-64 rounded-2xl bg-neutral-100 dark:bg-neutral-800 animate-pulse border border-neutral-200 dark:border-neutral-700" />
          ))}
        </div>
      ) : cheatsheets.length === 0 ? (
        <div className="py-20 text-center bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-8 space-y-4">
          <FileText className="w-12 h-12 text-neutral-400 mx-auto opacity-50" />
          <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-200">
            No Cheatsheets Found for this Subject
          </h3>
          <p className="text-xs text-neutral-500 max-w-md mx-auto">
            The cheatsheets table in Supabase currently has no records for this filter. Click below to load essential high-yield formula cards.
          </p>
          <button
            onClick={handleSeedEssentialCheatsheets}
            disabled={isSeeding}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs inline-flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            {isSeeding ? 'Populating...' : 'Seed High-Yield NEET Cheatsheets'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {cheatsheets.map(card => {
            const subjectColors: Record<Subject, { bg: string; text: string; border: string }> = {
              Physics: { bg: 'bg-blue-50 dark:bg-blue-950/40', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-200 dark:border-blue-800' },
              Chemistry: { bg: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800' },
              Botany: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800' },
              Zoology: { bg: 'bg-teal-50 dark:bg-teal-950/40', text: 'text-teal-700 dark:text-teal-300', border: 'border-teal-200 dark:border-teal-800' },
            };
            const col = subjectColors[card.subject] || subjectColors.Physics;

            return (
              <div
                key={card.id}
                className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-xs space-y-4 hover:border-emerald-500/50 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Subject & Chapter Pill */}
                  <div className="flex items-center justify-between text-xs">
                    <span className={`px-2.5 py-0.5 rounded-full font-bold border ${col.bg} ${col.text} ${col.border}`}>
                      {card.subject}
                    </span>
                    <span className="text-[11px] text-neutral-400 font-medium">
                      {card.chapter}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                    {card.title}
                  </h3>

                  {/* Key Formulas */}
                  <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      Key Mathematical & Chemical Formulas
                    </div>
                    <div className="space-y-2 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200">
                      {card.key_formulas.map((f, i) => (
                        <div key={i} className="py-0.5 overflow-x-auto">
                          <KaTexFormula math={f} block />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mnemonics */}
                  {card.mnemonics && (
                    <div className="p-3 rounded-lg bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                      <div className="font-bold flex items-center gap-1 text-amber-700 dark:text-amber-400">
                        <Lightbulb className="w-3.5 h-3.5 fill-amber-400" />
                        Memory Trick / Mnemonic:
                      </div>
                      <p className="leading-relaxed">{card.mnemonics}</p>
                    </div>
                  )}

                  {/* NCERT Highlights */}
                  {card.ncert_highlights && (
                    <div className="p-3 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 text-xs text-emerald-900 dark:text-emerald-200 space-y-1">
                      <div className="font-bold flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <BookOpen className="w-3.5 h-3.5" />
                        NCERT High-Yield Focus:
                      </div>
                      <p className="leading-relaxed">{card.ncert_highlights}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
