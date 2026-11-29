'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ADMIN_PROFILE, INITIAL_STUDENTS } from '@/lib/mockData';
import { KaTexFormula } from '@/components/KaTexFormula';
import { 
  Activity, 
  ShieldCheck, 
  BookOpen, 
  Zap, 
  CheckCircle2, 
  Target, 
  Award, 
  Flame, 
  Lock, 
  ArrowRight,
  Database,
  Cpu,
  Feather
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const { user, role, switchUser } = useAuth();

  const handleLaunchAsAdmin = () => {
    switchUser(ADMIN_PROFILE.id);
    router.push('/admin');
  };

  const handleLaunchAsStudent = (studentId: string) => {
    switchUser(studentId);
    router.push('/dashboard');
  };

  return (
    <div className="space-y-12 py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-neutral-900 text-white p-8 sm:p-12 border border-neutral-800 shadow-xl">
        {/* Subtle grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-25" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            <Zap className="w-3.5 h-3.5 fill-emerald-400" />
            <span>Ultra-Lightweight &bull; Instant Load on Low-End Laptops & Tablets</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            NEET UG Preparation & Cohort Intelligence Platform
          </h1>

          <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
            Engineered with Next.js App Router, Tailwind CSS, KaTeX equation rendering, and Supabase PostgreSQL. Enforces a strict 10-student cohort with comparative admin analytics, proctoring violation detection, and personal daily target trackers.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={handleLaunchAsAdmin}
              className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-sm text-white flex items-center gap-2 shadow-lg transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Launch Admin Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => handleLaunchAsStudent(INITIAL_STUDENTS[0].id)}
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-sm text-white flex items-center gap-2 shadow-lg transition-all"
            >
              <BookOpen className="w-4 h-4" />
              <span>Launch Student Dashboard (Aarav #1)</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              href="/login"
              className="px-4 py-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 font-medium text-sm text-neutral-200 border border-neutral-700 transition-colors"
            >
              Custom Sign In
            </Link>
          </div>

          {/* Performance Architecture Badges */}
          <div className="pt-4 flex flex-wrap items-center gap-4 text-xs text-neutral-400">
            <span className="flex items-center gap-1.5">
              <Feather className="w-4 h-4 text-emerald-400" />
              0 Heavy Animations
            </span>
            <span className="flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-blue-400" />
              Fast KaTeX Math Engine
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-amber-400" />
              Strict 10-Student Roster
            </span>
            <span className="flex items-center gap-1.5">
              <Database className="w-4 h-4 text-emerald-400" />
              Supabase PostgreSQL + RLS
            </span>
          </div>
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1 */}
        <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-neutral-900 dark:text-white">
            1. Admin Comparative Leaderboard
          </h3>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
            Real-time ranking of all 10 students across Physics, Chemistry, Botany, and Zoology out of 720 marks, along with proctoring violation alerts (tab switching, multi-face flags).
          </p>
          <div className="pt-2">
            <button
              onClick={handleLaunchAsAdmin}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
            >
              Open /admin leaderboard &rarr;
            </button>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-neutral-900 dark:text-white">
            2. Personal Charts & Daily Targets
          </h3>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
            Lightweight SVG trajectory tracking questions solved, accuracy percentage, and mock test scores out of 720. Students check off daily study targets with Supabase persistence.
          </p>
          <div className="pt-2">
            <button
              onClick={() => handleLaunchAsStudent(INITIAL_STUDENTS[0].id)}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              Open /dashboard &rarr;
            </button>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-neutral-900 dark:text-white">
            3. Strict 10-User Enforced Access
          </h3>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
            Public self-signup is completely disabled. Only the designated 1 Admin and up to 10 pre-registered Student accounts can log in, verified via Supabase Auth & RLS policies.
          </p>
          <div className="pt-2">
            <Link
              href="/login"
              className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1"
            >
              View authorized roster login &rarr;
            </Link>
          </div>
        </div>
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
              Instantly renders complex NEET equations without layout shifts or heavy external scripts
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

      {/* 10 Enrolled Students Cohort Direct Access Cards */}
      <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-600" />
              10-Student Batch Roster
            </h3>
            <p className="text-xs text-neutral-500">
              Click any student card to instantly switch sessions and inspect their personal dashboard
            </p>
          </div>
          <button
            onClick={handleLaunchAsAdmin}
            className="text-xs px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-semibold flex items-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Switch to Admin (Dr. Rajesh Khanna)
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {INITIAL_STUDENTS.map((std, idx) => (
            <button
              key={std.id}
              onClick={() => handleLaunchAsStudent(std.id)}
              className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/40 hover:border-emerald-500 dark:hover:border-emerald-500 text-left transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                  Rank #{idx + 1}
                </span>
                <span className="text-[10px] text-neutral-400">2027</span>
              </div>
              <div className="font-semibold text-xs text-neutral-900 dark:text-neutral-100 mt-2 group-hover:text-emerald-600 transition-colors">
                {std.full_name}
              </div>
              <div className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate">
                {std.email}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
