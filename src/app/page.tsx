'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { ThemeToggle } from '@/components/ThemeToggle';
import { KaTexFormula } from '@/components/KaTexFormula';
import { 
  Activity, 
  ShieldCheck, 
  BookOpen, 
  Zap, 
  Target, 
  Award, 
  Lock, 
  ArrowRight, 
  Database, 
  Cpu, 
  Feather,
  Stethoscope,
  Play,
  FileText
} from 'lucide-react';

export default function HomePage() {
  const { user, isSupabaseLive } = useAuth();

  return (
    <div className="min-h-screen flex flex-col justify-between">
      {/* Top Simple Landing Header */}
      <header className="border-b border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              <Activity className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                NEET <span className="text-emerald-600 dark:text-emerald-400">UG Prep</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-semibold">
                  Cohort 10
                </span>
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-neutral-500 px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800">
              <Database className={`w-3.5 h-3.5 ${isSupabaseLive ? 'text-emerald-500' : 'text-amber-500'}`} />
              <span>{isSupabaseLive ? 'Supabase Live' : 'Local Persistence'}</span>
            </div>
            <ThemeToggle />
            <Link
              href={user ? "/dashboard" : "/login"}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors shadow-xs"
            >
              {user ? 'Enter App &rarr;' : 'Sign In'}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl bg-neutral-900 text-white p-8 sm:p-12 border border-neutral-800 shadow-xl">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-25" />

          <div className="relative z-10 max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
              <Zap className="w-3.5 h-3.5 fill-emerald-400" />
              <span>Smooth Single-Page App &bull; Instant Client-Side Transitions</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              NEET UG Preparation & Cohort Intelligence Platform
            </h1>

            <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
              Full-stack Next.js App Router application integrated with Supabase PostgreSQL. Features persistent App Shell navigation, zero fake data, anti-cheating browser proctoring, KaTeX equation rendering, and real user analytics.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/dashboard"
                prefetch={true}
                className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-sm text-white flex items-center gap-2 shadow-lg transition-all"
              >
                <BookOpen className="w-4 h-4" />
                <span>Open Student Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/mock-test"
                prefetch={true}
                className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-sm text-white flex items-center gap-2 shadow-lg transition-all"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>10 Proctored Mock Tests</span>
              </Link>

              <Link
                href="/cheatsheets"
                prefetch={true}
                className="px-4 py-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 font-medium text-sm text-neutral-200 border border-neutral-700 transition-colors"
              >
                High-Yield Cheatsheets
              </Link>
            </div>
          </div>
        </div>

        {/* 3 Practice & Exam Engines Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            href="/practice/formula"
            prefetch={true}
            className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-amber-500 dark:hover:border-amber-500 transition-all shadow-xs group space-y-3"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-neutral-900 dark:text-white group-hover:text-amber-600 transition-colors">
              Mode 1: Formula & Trick Practice
            </h3>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Filtered by Subject & Chapter. Instant answer verification and mnemonic shortcut formulas with KaTeX rendering.
            </p>
            <div className="text-xs font-semibold text-amber-600 inline-flex items-center gap-1 pt-1">
              Start Formula Practice &rarr;
            </div>
          </Link>

          <Link
            href="/practice/story"
            prefetch={true}
            className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-blue-500 dark:hover:border-blue-500 transition-all shadow-xs group space-y-3"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center">
              <Stethoscope className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-neutral-900 dark:text-white group-hover:text-blue-600 transition-colors">
              Mode 2: Story & Clinical Cases
            </h3>
            <p className="text-xs text-neutral-500 leading-relaxed">
              NCERT patient diagnostic cases, Assertion-Reason questions, and step-by-step diagnostic breakdown.
            </p>
            <div className="text-xs font-semibold text-blue-600 inline-flex items-center gap-1 pt-1">
              Start Case Practice &rarr;
            </div>
          </Link>

          <Link
            href="/mock-test"
            prefetch={true}
            className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-emerald-500 dark:hover:border-emerald-500 transition-all shadow-xs group space-y-3"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
              <Play className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-neutral-900 dark:text-white group-hover:text-emerald-600 transition-colors">
              Mode 3: Proctored Mock Exam (720M)
            </h3>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Exact NTA pattern (180 questions, 3 hours). Fullscreen lock, tab switch detection, and 3-strike anti-cheating policy.
            </p>
            <div className="text-xs font-semibold text-emerald-600 inline-flex items-center gap-1 pt-1">
              Explore 10 Mock Sets &rarr;
            </div>
          </Link>
        </div>

        {/* KaTeX High-Yield Formula Showcase */}
        <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-600" />
                Ultra-Fast KaTeX Mathematical & Chemical Formula Engine
              </h3>
              <p className="text-xs text-neutral-500">
                Lightweight zero-latency math rendering across all questions and cheatsheets
              </p>
            </div>
            <span className="text-xs px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 font-mono">
              KaTeX 0.16
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80">
              <span className="text-[10px] font-bold text-blue-600 uppercase">Physics &bull; Optics</span>
              <div className="my-2 text-center text-sm">
                <KaTexFormula math="\frac{1}{f} = (\mu - 1)\left(\frac{1}{R_1} - \frac{1}{R_2}\right)" block />
              </div>
              <span className="text-[10px] text-neutral-400 block text-center">Lens Maker Formula</span>
            </div>

            <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80">
              <span className="text-[10px] font-bold text-amber-600 uppercase">Chemistry &bull; Kinetics</span>
              <div className="my-2 text-center text-sm">
                <KaTexFormula math="k = A e^{-\frac{E_a}{RT}} \implies \ln k = \ln A - \frac{E_a}{RT}" block />
              </div>
              <span className="text-[10px] text-neutral-400 block text-center">Arrhenius Equation</span>
            </div>

            <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80">
              <span className="text-[10px] font-bold text-emerald-600 uppercase">Botany &bull; Photosynthesis</span>
              <div className="my-2 text-center text-sm">
                <KaTexFormula math="6\text{CO}_2 + 12\text{H}_2\text{O} \xrightarrow{h\nu} \text{C}_6\text{H}_{12}\text{O}_6 + 6\text{O}_2 + 6\text{H}_2\text{O}" block />
              </div>
              <span className="text-[10px] text-neutral-400 block text-center">Calvin Cycle Net Stoichiometry</span>
            </div>

            <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80">
              <span className="text-[10px] font-bold text-teal-600 uppercase">Zoology &bull; Respiration</span>
              <div className="my-2 text-center text-sm">
                <KaTexFormula math="\text{RQ} = \frac{\text{Volume of } \text{CO}_2 \text{ evolved}}{\text{Volume of } \text{O}_2 \text{ consumed}}" block />
              </div>
              <span className="text-[10px] text-neutral-400 block text-center">Respiratory Quotient</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-200 dark:border-neutral-800 py-6 text-center text-xs text-neutral-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            NEET UG Preparation Platform &bull; Built with Next.js App Router, Tailwind CSS, KaTeX & Supabase
          </div>
          <div className="text-neutral-400">
            Strict 10-Student Cohort &bull; Real Database Integration
          </div>
        </div>
      </footer>
    </div>
  );
}
