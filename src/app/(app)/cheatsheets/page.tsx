'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Subject, Cheatsheet } from '@/types/database';
import { MathText } from '@/components/MathText';
import { 
  FileText, 
  Sparkles, 
  BookOpen, 
  Lightbulb, 
  Search,
  Atom,
  TestTubes,
  Leaf,
  Dna,
  CheckCircle2,
  Circle,
  BookmarkCheck,
  RotateCcw,
  Layers,
  Flame,
  Check
} from 'lucide-react';

type SubFilter = 'All' | 'Organic' | 'Inorganic' | 'Physical';

export default function CheatsheetsPage() {
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'All'>('All');
  const [chemSubFilter, setChemSubFilter] = useState<SubFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cheatsheets, setCheatsheets] = useState<Cheatsheet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [revisedIds, setRevisedIds] = useState<Set<string>>(new Set());
  const [isClientLoaded, setIsClientLoaded] = useState(false);

  // Load revised state from localStorage
  useEffect(() => {
    setIsClientLoaded(true);
    try {
      const saved = localStorage.getItem('neet_cheatsheet_revised');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setRevisedIds(new Set(parsed));
        }
      }
    } catch (e) {
      console.warn('Failed to load revised cheatsheets:', e);
    }
  }, []);

  // Save revised state to localStorage
  const toggleRevised = (cardKey: string) => {
    setRevisedIds(prev => {
      const next = new Set(prev);
      if (next.has(cardKey)) {
        next.delete(cardKey);
      } else {
        next.add(cardKey);
      }
      try {
        localStorage.setItem('neet_cheatsheet_revised', JSON.stringify(Array.from(next)));
      } catch (e) {
        console.warn('Failed to save revised state:', e);
      }
      return next;
    });
  };

  const resetAllProgress = () => {
    if (window.confirm('Are you sure you want to reset all revision marks?')) {
      setRevisedIds(new Set());
      try {
        localStorage.removeItem('neet_cheatsheet_revised');
      } catch (e) {
        console.warn(e);
      }
    }
  };

  // Fetch live cheatsheets
  useEffect(() => {
    async function loadCheatsheets() {
      setIsLoading(true);
      try {
        const url = selectedSubject !== 'All' 
          ? `/api/cheatsheets?subject=${encodeURIComponent(selectedSubject)}` 
          : '/api/cheatsheets';
        const res = await fetch(url);
        const json = await res.json();

        if (json.success && json.cheatsheets && json.cheatsheets.length > 0) {
          setCheatsheets(json.cheatsheets);
          setIsLoading(false);
          return;
        }
      } catch (err) {
        console.warn('API cheatsheet fetch error:', err);
      }
      setIsLoading(false);
    }

    loadCheatsheets();
  }, [selectedSubject]);

  // Client-side search and chemistry sub-filter
  const filteredCards = useMemo(() => {
    let list = cheatsheets;

    // Apply chemistry sub-filters if in Chemistry mode
    if (selectedSubject === 'Chemistry' && chemSubFilter !== 'All') {
      if (chemSubFilter === 'Organic') {
        list = list.filter(c => 
          c.chapter.toLowerCase().includes('organic') || 
          c.title.toLowerCase().includes('organic') ||
          c.title.toLowerCase().includes('reagent') ||
          c.title.toLowerCase().includes('reaction') ||
          c.chapter.toLowerCase().includes('hydrocarbon') ||
          c.chapter.toLowerCase().includes('biomolecules')
        );
      } else if (chemSubFilter === 'Inorganic') {
        list = list.filter(c => 
          c.chapter.toLowerCase().includes('bonding') || 
          c.chapter.toLowerCase().includes('coordination') ||
          c.chapter.toLowerCase().includes('d & f block') ||
          c.chapter.toLowerCase().includes('salt') ||
          c.chapter.toLowerCase().includes('inorganic') ||
          c.title.toLowerCase().includes('inorganic')
        );
      } else if (chemSubFilter === 'Physical') {
        list = list.filter(c => 
          c.chapter.toLowerCase().includes('thermodynamics') || 
          c.chapter.toLowerCase().includes('equilibrium') ||
          c.chapter.toLowerCase().includes('electrochemistry') ||
          c.chapter.toLowerCase().includes('kinetics') ||
          c.chapter.toLowerCase().includes('solutions') ||
          c.chapter.toLowerCase().includes('atomic') ||
          c.chapter.toLowerCase().includes('physical')
        );
      }
    }

    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(c => 
      c.title.toLowerCase().includes(q) ||
      c.chapter.toLowerCase().includes(q) ||
      (c.mnemonics && c.mnemonics.toLowerCase().includes(q)) ||
      (c.ncert_highlights && c.ncert_highlights.toLowerCase().includes(q)) ||
      (c.key_formulas && c.key_formulas.some(f => f.toLowerCase().includes(q)))
    );
  }, [cheatsheets, selectedSubject, chemSubFilter, searchQuery]);

  // Overall revision stats
  const totalCards = cheatsheets.length;
  const revisedCount = useMemo(() => {
    return cheatsheets.filter(c => revisedIds.has(c.id || c.title)).length;
  }, [cheatsheets, revisedIds]);

  const progressPercentage = totalCards > 0 ? Math.round((revisedCount / totalCards) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-6 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 font-semibold border border-teal-300 dark:border-teal-800 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 fill-teal-500 text-teal-500" />
              NEET UG 2027 NCERT Rapid Revision Handbook
            </span>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 font-medium">
              65+ Curated High-Yield Modules
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white mt-1.5 tracking-tight">
            Comprehensive Revision Cheatsheets
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1 max-w-2xl leading-relaxed">
            All NCERT organic reagents, named reactions, inorganic rules, physical formulas, physics derivations & biology summary tables formatted with authentic scientific notation.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search chapters, reagents, formulas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-xs text-neutral-800 dark:text-neutral-100 focus:ring-2 focus:ring-teal-500 outline-none transition-shadow"
          />
        </div>
      </div>

      {/* Revision Tracker Progress Banner */}
      {isClientLoaded && (
        <div className="bg-gradient-to-r from-teal-500/10 via-emerald-500/10 to-indigo-500/10 border border-teal-200 dark:border-teal-900/60 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3.5 w-full sm:w-auto">
            <div className="w-11 h-11 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <BookmarkCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                  NCERT Revision Progress Tracker
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-300 font-extrabold">
                  {progressPercentage}% Completed
                </span>
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
                <span className="font-semibold text-teal-700 dark:text-teal-300">{revisedCount}</span> of <span className="font-semibold">{totalCards}</span> modules marked as thoroughly revised
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 w-full sm:w-72">
            <div className="flex-1 bg-neutral-200 dark:bg-neutral-800 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-teal-500 to-emerald-500 h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            {revisedCount > 0 && (
              <button
                onClick={resetAllProgress}
                title="Reset revision marks"
                className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors p-1"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="space-y-2">
        <div className="bg-white dark:bg-neutral-900 p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs flex items-center gap-2 text-xs overflow-x-auto">
          {(['All', 'Physics', 'Chemistry', 'Botany', 'Zoology'] as const).map(subj => (
            <button
              key={subj}
              onClick={() => {
                setSelectedSubject(subj);
                if (subj !== 'Chemistry') setChemSubFilter('All');
              }}
              className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 shrink-0 ${
                selectedSubject === subj
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              {subj === 'Physics' && <Atom className="w-3.5 h-3.5" />}
              {subj === 'Chemistry' && <TestTubes className="w-3.5 h-3.5" />}
              {subj === 'Botany' && <Leaf className="w-3.5 h-3.5" />}
              {subj === 'Zoology' && <Dna className="w-3.5 h-3.5" />}
              {subj === 'All' && <Layers className="w-3.5 h-3.5" />}
              <span>{subj}</span>
            </button>
          ))}
        </div>

        {/* Sub-Discipline Filter for Chemistry */}
        {selectedSubject === 'Chemistry' && (
          <div className="flex items-center gap-2 pl-1 pt-1 overflow-x-auto text-xs">
            <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Sub-Discipline:</span>
            {(['All', 'Organic', 'Inorganic', 'Physical'] as SubFilter[]).map(sub => (
              <button
                key={sub}
                onClick={() => setChemSubFilter(sub)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  chemSubFilter === sub
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 hover:bg-amber-100'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Cheatsheets Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="h-64 rounded-2xl bg-neutral-100 dark:bg-neutral-800 animate-pulse border border-neutral-200 dark:border-neutral-700" />
          ))}
        </div>
      ) : filteredCards.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-8 space-y-3">
          <FileText className="w-12 h-12 text-neutral-400 mx-auto opacity-50" />
          <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-200">
            No Cheatsheets Found
          </h3>
          <p className="text-xs text-neutral-500 max-w-md mx-auto">
            No revision handbook cards match your filter or search query &quot;{searchQuery}&quot;. Clear search to view all cards.
          </p>
          <button
            onClick={() => { setSearchQuery(''); setChemSubFilter('All'); }}
            className="px-4 py-2 bg-teal-600 text-white rounded-lg text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredCards.map(card => {
            const cardKey = card.id || card.title;
            const isRevised = revisedIds.has(cardKey);

            const subjectColors: Record<Subject, { bg: string; text: string; border: string }> = {
              Physics: { bg: 'bg-blue-50 dark:bg-blue-950/40', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-200 dark:border-blue-800' },
              Chemistry: { bg: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800' },
              Botany: { bg: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800' },
              Zoology: { bg: 'bg-teal-50 dark:bg-teal-950/40', text: 'text-teal-700 dark:text-teal-300', border: 'border-teal-200 dark:border-teal-800' },
            };
            const col = subjectColors[card.subject] || subjectColors.Physics;

            return (
              <div
                key={cardKey}
                className={`bg-white dark:bg-neutral-900 rounded-2xl border p-5 shadow-xs space-y-4 transition-all flex flex-col justify-between ${
                  isRevised 
                    ? 'border-emerald-400 dark:border-emerald-700/80 ring-1 ring-emerald-400/40' 
                    : 'border-neutral-200 dark:border-neutral-800 hover:border-teal-500/50'
                }`}
              >
                <div className="space-y-3">
                  {/* Subject, Chapter & Revision Toggle Badge */}
                  <div className="flex items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-2 truncate">
                      <span className={`px-2.5 py-0.5 rounded-full font-bold border shrink-0 ${col.bg} ${col.text} ${col.border}`}>
                        {card.subject}
                      </span>
                      <span className="text-neutral-500 dark:text-neutral-400 text-[11px] font-medium truncate">
                        {card.chapter}
                      </span>
                    </div>

                    {/* Mark as Revised Action */}
                    <button
                      onClick={() => toggleRevised(cardKey)}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all shrink-0 ${
                        isRevised
                          ? 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700'
                          : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 border border-neutral-200 dark:border-neutral-700'
                      }`}
                    >
                      {isRevised ? (
                        <>
                          <Check className="w-3 h-3 stroke-[3]" />
                          <span>Revised</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-3 h-3 text-neutral-400" />
                          <span>Mark Revised</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white leading-snug">
                    <MathText text={card.title} />
                  </h3>

                  {/* Key Mathematical & Chemical Formulas / Reactions */}
                  <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      Key NCERT Rules, Reactions & Formulas
                    </div>
                    <div className="space-y-2 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 divide-y divide-neutral-200/50 dark:divide-neutral-700/50">
                      {card.key_formulas && card.key_formulas.map((f, i) => (
                        <div key={i} className="pt-2 first:pt-0 overflow-x-auto">
                          <MathText text={f} block />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mnemonics & Memory Shortcuts */}
                  {card.mnemonics && (
                    <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                      <div className="font-bold flex items-center gap-1 text-amber-700 dark:text-amber-400">
                        <Lightbulb className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                        Memory Shortcut / Mnemonic:
                      </div>
                      <div className="leading-relaxed">
                        <MathText text={card.mnemonics} />
                      </div>
                    </div>
                  )}

                  {/* NCERT High-Yield Focus */}
                  {card.ncert_highlights && (
                    <div className="p-3 rounded-xl bg-teal-50/70 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-900/50 text-xs text-teal-900 dark:text-teal-200 space-y-1">
                      <div className="font-bold flex items-center gap-1 text-teal-700 dark:text-teal-400">
                        <BookOpen className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                        NCERT High-Yield Focus Pointers:
                      </div>
                      <div className="leading-relaxed">
                        <MathText text={card.ncert_highlights} />
                      </div>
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
