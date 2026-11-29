'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ThemeToggle } from '@/components/ThemeToggle';
import { AIDoubtTutorDrawer } from '@/components/AIDoubtTutorDrawer';
import { 
  Activity, 
  BookOpen, 
  Zap, 
  Stethoscope, 
  Play, 
  FileText, 
  ShieldCheck, 
  LogOut, 
  Menu, 
  X, 
  Database,
  User,
  Bot,
  Sparkles,
  ChevronRight,
  GraduationCap,
  BookmarkCheck
} from 'lucide-react';

export default function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, role, isLoading, logout, isSupabaseLive } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAITutorOpen, setIsAITutorOpen] = useState(false);

  // Client-Side Session Check (Strict Auth Guard for all protected routes)
  React.useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.replace('/login');
      } else if (pathname?.startsWith('/admin') && role !== 'admin') {
        router.replace('/dashboard');
      }
    }
  }, [isLoading, user, role, pathname, router]);

  // Periodic 2-minute activity heartbeat
  React.useEffect(() => {
    if (!user) return;
    const sendHeartbeat = () => {
      fetch('/api/heartbeat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, email: user.email }),
      }).catch(() => {});
    };

    sendHeartbeat(); // Immediate on mount
    const interval = setInterval(sendHeartbeat, 120000); // Every 2 minutes
    return () => clearInterval(interval);
  }, [user]);

  // Prevent flicker for unauthenticated visitors while redirecting to /login
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0c0d0e] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-neutral-500">Verifying secure portal session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (pathname?.startsWith('/admin') && role !== 'admin') {
    return null;
  }

  // Auto-hide the sidebar/menu during active 3-hour Proctored Mock Test
  const isInsideActiveExam = (pathname?.startsWith('/mock-test/') && pathname !== '/mock-test') || pathname?.startsWith('/proctored-test');

  if (isInsideActiveExam) {
    return <>{children}</>;
  }

  // Complete Menu Items matching user specifications
  const navItems = [
    {
      name: 'Dashboard & Planner',
      href: '/dashboard',
      icon: BookOpen,
      badge: 'Stats',
    },
    {
      name: 'Formula & Trick Practice',
      href: '/practice/formula',
      icon: Zap,
      badge: 'Mode 1',
    },
    {
      name: 'Story & Case-Based Mode',
      href: '/practice/story',
      icon: Stethoscope,
      badge: 'Mode 2',
    },
    {
      name: 'NEET Mock Tests (10 Sets)',
      href: '/mock-test',
      icon: Play,
      badge: '720M',
    },
    {
      name: 'Revision Cheatsheets',
      href: '/cheatsheets',
      icon: FileText,
      badge: 'Formulas',
    },
    {
      name: 'Mistake Notebook & Stars',
      href: '/mistakes',
      icon: BookmarkCheck,
      badge: 'Master',
    },
  ];

  // Role-Based Item: Admin Panel is ONLY visible if role === 'admin'
  if (role === 'admin') {
    navItems.push({
      name: 'Admin Panel',
      href: '/admin',
      icon: ShieldCheck,
      badge: 'Leaderboard',
    });
  }

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  // Find active item title for top header bar
  const currentItem = navItems.find(
    i => pathname === i.href || (i.href !== '/dashboard' && pathname?.startsWith(i.href))
  ) || { name: 'NEET UG Portal' };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0c0d0e] flex flex-col md:flex-row antialiased overflow-x-hidden">
      
      {/* MOBILE TOP BAR WITH HAMBURGER & QUICK AI TUTOR BUTTON */}
      <header className="md:hidden sticky top-0 z-40 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 px-4 h-14 flex items-center justify-between shrink-0">
        <Link href="/dashboard" prefetch={true} className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
            <Activity className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-sm text-neutral-900 dark:text-white">
            NEET <span className="text-emerald-600">UG Prep</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAITutorOpen(true)}
            className="px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-xs font-semibold flex items-center gap-1"
          >
            <Bot className="w-3.5 h-3.5" />
            <span>AI Tutor</span>
          </button>
          
          <ThemeToggle />

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 focus:outline-none"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* MOBILE SLIDE-OUT DRAWER MENU */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex flex-col justify-end">
          <div className="bg-white dark:bg-neutral-900 rounded-t-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
              <span className="font-bold text-sm text-neutral-900 dark:text-white">
                Navigation Menu
              </span>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-neutral-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="space-y-1">
              {navItems.map(item => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between p-3 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <item.icon className="w-4 h-4" />
                      <span>{item.name}</span>
                    </div>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                      isActive ? 'bg-emerald-700 text-emerald-100' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400'
                    }`}>
                      {item.badge}
                    </span>
                  </Link>
                );
              })}

              {/* AI Doubt Tutor Trigger in Mobile Menu */}
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsAITutorOpen(true);
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl text-sm font-semibold bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800"
              >
                <div className="flex items-center gap-2.5">
                  <Bot className="w-4 h-4 text-purple-600" />
                  <span>AI Doubt Tutor</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-200 dark:bg-purple-900 text-purple-800 dark:text-purple-200 font-bold">
                  Ask Doubt
                </span>
              </button>
            </nav>

            {/* User Profile Footer on Mobile */}
            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs">
              <div>
                <div className="font-semibold text-neutral-800 dark:text-neutral-200 truncate max-w-[180px]">
                  {user?.full_name || 'Enrolled Student'}
                </div>
                <div className="text-[10px] text-neutral-400 truncate max-w-[180px]">
                  {user?.email || 'student@neet.prep'}
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="text-xs text-red-600 dark:text-red-400 font-semibold flex items-center gap-1 p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/30"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DESKTOP FIXED LEFT SIDEBAR */}
      <aside className="hidden md:flex w-64 lg:w-72 flex-col justify-between shrink-0 bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800 h-screen sticky top-0 z-30 transition-colors">
        
        {/* Brand Header & Menu Links */}
        <div className="p-5 space-y-6 overflow-y-auto">
          {/* Logo */}
          <Link href="/dashboard" prefetch={true} className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm group-hover:bg-emerald-500 transition-colors">
              <Activity className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="font-extrabold text-base text-neutral-900 dark:text-white flex items-center gap-1.5">
                NEET <span className="text-emerald-600 dark:text-emerald-400">UG Prep</span>
              </div>
              <div className="text-[11px] text-neutral-400 flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Cohort 10 Portal</span>
              </div>
            </div>
          </Link>

          {/* Navigation Items with Active Highlighting */}
          <nav className="space-y-1 pt-1">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
              NEET Study & Exam Navigation
            </div>

            {navItems.map(item => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all group ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'
                    }`} />
                    <span>{item.name}</span>
                  </div>

                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-medium ${
                    isActive
                      ? 'bg-emerald-700 text-emerald-100'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400'
                  }`}>
                    {item.badge}
                  </span>
                </Link>
              );
            })}

            {/* AI Doubt Tutor Trigger Button in Menu */}
            <div className="pt-2">
              <button
                onClick={() => setIsAITutorOpen(true)}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-purple-500/10 to-indigo-500/10 hover:from-purple-500/20 hover:to-indigo-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/80 transition-all shadow-2xs group"
              >
                <div className="flex items-center gap-3">
                  <Bot className="w-4 h-4 text-purple-600 group-hover:scale-110 transition-transform" />
                  <span>AI Doubt Tutor</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-600 text-white font-bold flex items-center gap-1 shadow-xs">
                  <Sparkles className="w-2.5 h-2.5" />
                  Ask
                </span>
              </button>
            </div>
          </nav>
        </div>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 space-y-3">
          {user ? (
            <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 shadow-2xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-white shrink-0 ${
                  role === 'admin' ? 'bg-indigo-600' : 'bg-emerald-600'
                }`}>
                  {user.full_name?.charAt(0) || 'U'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-xs text-neutral-900 dark:text-white truncate">
                    {user.full_name}
                  </div>
                  <div className="text-[10px] text-neutral-400 truncate">
                    {user.email}
                  </div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-1.5 text-neutral-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg transition-colors shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              prefetch={true}
              className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1"
            >
              <User className="w-3.5 h-3.5" />
              Sign In
            </Link>
          )}

          {/* Database indicator and Theme Toggle */}
          <div className="flex items-center justify-between text-xs text-neutral-500 pt-1">
            <div className="flex items-center gap-1.5 text-[11px]">
              <Database className={`w-3.5 h-3.5 ${isSupabaseLive ? 'text-emerald-500' : 'text-amber-500'}`} />
              <span>{isSupabaseLive ? 'Supabase Live' : 'Local Persistence'}</span>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA (Clean single view on desktop, no duplicate top header) */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* PAGE CONTENT */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* AI DOUBT TUTOR SLIDE-OVER DRAWER */}
      <AIDoubtTutorDrawer
        isOpen={isAITutorOpen}
        onClose={() => setIsAITutorOpen(false)}
      />
    </div>
  );
}
