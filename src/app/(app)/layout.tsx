'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ThemeToggle } from '@/components/ThemeToggle';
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
  ChevronRight
} from 'lucide-react';

export default function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, role, logout, isSupabaseLive } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // If in the active mock exam (which is proctored fullscreen), hide the sidebar
  const isInsideActiveExam = pathname?.startsWith('/mock-test/') && pathname !== '/mock-test';

  if (isInsideActiveExam) {
    return <>{children}</>;
  }

  const navItems = [
    {
      name: 'Student Dashboard',
      href: '/dashboard',
      icon: BookOpen,
      badge: 'Stats & Targets',
    },
    {
      name: 'Formula Practice',
      href: '/practice/formula',
      icon: Zap,
      badge: 'Mode 1',
    },
    {
      name: 'Story & Clinical Cases',
      href: '/practice/story',
      icon: Stethoscope,
      badge: 'Mode 2',
    },
    {
      name: 'Proctored Mock Tests',
      href: '/mock-test',
      icon: Play,
      badge: 'Mode 3',
    },
    {
      name: 'High-Yield Cheatsheets',
      href: '/cheatsheets',
      icon: FileText,
      badge: 'Formulas',
    },
  ];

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

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0c0d0e] flex flex-col md:flex-row antialiased">
      
      {/* MOBILE TOP BAR */}
      <header className="md:hidden sticky top-0 z-40 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 px-4 h-14 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
            <Activity className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-sm text-neutral-900 dark:text-white">
            NEET <span className="text-emerald-600">UG Prep</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* MOBILE SLIDE-OUT DRAWER */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex flex-col justify-end">
          <div className="bg-white dark:bg-neutral-900 rounded-t-2xl p-5 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
              <span className="font-bold text-sm text-neutral-900 dark:text-white">Navigation</span>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-neutral-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="space-y-1">
              {navItems.map(item => {
                const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between p-3 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                        : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <item.icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>{item.name}</span>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-500">
                      {item.badge}
                    </span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <span className="text-xs text-neutral-400">{user?.full_name}</span>
              <button
                onClick={handleLogout}
                className="text-xs text-red-600 dark:text-red-400 font-semibold flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DESKTOP FIXED SIDEBAR */}
      <aside className="hidden md:flex w-64 lg:w-72 flex-col justify-between shrink-0 bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800 h-screen sticky top-0 z-30 transition-colors">
        
        {/* Brand & Nav */}
        <div className="p-5 space-y-6 overflow-y-auto">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm group-hover:bg-emerald-500 transition-colors">
              <Activity className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="font-extrabold text-base text-neutral-900 dark:text-white flex items-center gap-1.5">
                NEET <span className="text-emerald-600 dark:text-emerald-400">UG Prep</span>
              </div>
              <div className="text-[11px] text-neutral-400 flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live Supabase Connected</span>
              </div>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="space-y-1.5 pt-2">
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
              Study & Exam Engine
            </div>

            {navItems.map(item => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all group ${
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
          </nav>
        </div>

        {/* Bottom User Area */}
        <div className="p-4 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 space-y-3">
          
          {/* User profile card */}
          {user ? (
            <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 shadow-2xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-white shrink-0 ${
                  role === 'admin' ? 'bg-indigo-600' : 'bg-emerald-600'
                }`}>
                  {user.full_name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-xs text-neutral-900 dark:text-white truncate">
                    {user.full_name}
                  </div>
                  <div className="text-[10px] text-neutral-400 uppercase font-mono">
                    {role}
                  </div>
                </div>
              </div>

              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-1.5 text-neutral-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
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

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
