'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { ADMIN_PROFILE, INITIAL_STUDENTS } from '@/lib/mockData';
import { 
  Activity, 
  ShieldCheck, 
  User, 
  ChevronDown, 
  LogOut, 
  BookOpen, 
  Award,
  Database,
  CheckCircle2,
  Zap,
  Stethoscope,
  Play
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, role, logout, switchUser, isSupabaseLive } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [modesDropdownOpen, setModesDropdownOpen] = useState(false);

  // If inside the mock exam hall (which is full-screen proctored), we can hide the navbar
  if (pathname?.startsWith('/mock-test/') && pathname !== '/mock-test') {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const handleSelectUser = (id: string) => {
    switchUser(id);
    setDropdownOpen(false);
    if (id === ADMIN_PROFILE.id) {
      router.push('/admin');
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <nav className="sticky top-0 z-40 backdrop-blur-md bg-white/90 dark:bg-neutral-900/90 border-b border-neutral-200 dark:border-neutral-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <Link href="/" className="flex items-center space-x-2.5 group">
              <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm group-hover:bg-emerald-500 transition-colors">
                <Activity className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <span className="text-base font-bold tracking-tight text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
                  NEET <span className="text-emerald-600 dark:text-emerald-400">UG Prep</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-300 dark:border-emerald-800">
                    Cohort 10
                  </span>
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400 block">
                  Ultra-Fast Engine
                </span>
              </div>
            </Link>

            {/* Navigation Links */}
            {user && (
              <div className="hidden md:flex items-center ml-6 space-x-1">
                {role === 'admin' && (
                  <Link
                    href="/admin"
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                      pathname === '/admin'
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                        : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:white hover:bg-neutral-100 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Admin Leaderboard
                  </Link>
                )}
                
                <Link
                  href="/dashboard"
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    pathname === '/dashboard'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:white hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  {role === 'admin' ? 'Student View' : 'My Dashboard'}
                </Link>

                {/* Study & Exam Modes Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setModesDropdownOpen(!modesDropdownOpen)}
                    className="px-3 py-1.5 rounded-md text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-1"
                  >
                    <span>Practice & Mock Exams</span>
                    <ChevronDown className="w-3 h-3 text-neutral-400" />
                  </button>

                  {modesDropdownOpen && (
                    <div
                      onMouseLeave={() => setModesDropdownOpen(false)}
                      className="absolute left-0 mt-2 w-64 bg-white dark:bg-neutral-800 rounded-xl shadow-xl border border-neutral-200 dark:border-neutral-700 py-2 z-50 text-xs"
                    >
                      <Link
                        href="/practice/formula"
                        onClick={() => setModesDropdownOpen(false)}
                        className="px-3.5 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-700 flex items-start gap-2.5 transition-colors"
                      >
                        <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-neutral-900 dark:text-white">Mode 1: Formula Practice</div>
                          <div className="text-[10px] text-neutral-400">Filter by chapter, instant feedback & tricks</div>
                        </div>
                      </Link>

                      <Link
                        href="/practice/story"
                        onClick={() => setModesDropdownOpen(false)}
                        className="px-3.5 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-700 flex items-start gap-2.5 transition-colors"
                      >
                        <Stethoscope className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-neutral-900 dark:text-white">Mode 2: Story & Clinical Cases</div>
                          <div className="text-[10px] text-neutral-400">NCERT clinical and Assertion-Reason cases</div>
                        </div>
                      </Link>

                      <div className="my-1 border-t border-neutral-100 dark:border-neutral-700" />

                      <Link
                        href="/mock-test"
                        onClick={() => setModesDropdownOpen(false)}
                        className="px-3.5 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-700 flex items-start gap-2.5 transition-colors"
                      >
                        <Play className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-neutral-900 dark:text-white">Mode 3: Proctored Mock Exam</div>
                          <div className="text-[10px] text-neutral-400">10 Sets &bull; 180 Qs (720M) &bull; 3-Hour Timer</div>
                        </div>
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Actions */}
          <div className="flex items-center space-x-3">
            {/* Supabase status indicator */}
            <div 
              title={isSupabaseLive ? "Supabase Live Connected" : "Running on Fast Local Persistence (Demo/Seed Mode)"}
              className="hidden lg:flex items-center gap-1 text-xs px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700"
            >
              <Database className={`w-3 h-3 ${isSupabaseLive ? 'text-emerald-500' : 'text-amber-500'}`} />
              <span>{isSupabaseLive ? 'Supabase' : 'Offline / Seed'}</span>
            </div>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* User Account / Switcher */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 pl-2 pr-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/80 hover:bg-neutral-100 dark:hover:bg-neutral-700 text-xs sm:text-sm font-medium text-neutral-800 dark:text-neutral-200 focus:outline-none"
                >
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs text-white ${
                    role === 'admin' ? 'bg-indigo-600' : 'bg-emerald-600'
                  }`}>
                    {role === 'admin' ? 'A' : user.full_name.charAt(0)}
                  </div>
                  <span className="hidden sm:inline-block max-w-[120px] truncate">{user.full_name}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-semibold ${
                    role === 'admin'
                      ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                  }`}>
                    {role}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-neutral-800 rounded-lg shadow-xl border border-neutral-200 dark:border-neutral-700 py-2 z-50 text-xs">
                    <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-700">
                      <p className="font-semibold text-neutral-800 dark:text-neutral-200">{user.full_name}</p>
                      <p className="text-neutral-500 dark:text-neutral-400 truncate">{user.email}</p>
                      <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                        Role: {role?.toUpperCase()}
                      </p>
                    </div>

                    <div className="py-1">
                      <div className="px-3 py-1 font-semibold text-[10px] uppercase tracking-wider text-neutral-400">
                        Quick Switch Roster (1 Admin + 10 Students)
                      </div>

                      <button
                        onClick={() => handleSelectUser(ADMIN_PROFILE.id)}
                        className={`w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-neutral-100 dark:hover:bg-neutral-700 ${
                          user.id === ADMIN_PROFILE.id ? 'bg-neutral-50 dark:bg-neutral-700/50 font-semibold' : ''
                        }`}
                      >
                        <span className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {ADMIN_PROFILE.full_name}
                        </span>
                        {user.id === ADMIN_PROFILE.id && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                      </button>

                      <div className="my-1 border-t border-neutral-100 dark:border-neutral-700" />

                      <div className="max-h-48 overflow-y-auto">
                        {INITIAL_STUDENTS.map((std, idx) => (
                          <button
                            key={std.id}
                            onClick={() => handleSelectUser(std.id)}
                            className={`w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-neutral-100 dark:hover:bg-neutral-700 ${
                              user.id === std.id ? 'bg-neutral-50 dark:bg-neutral-700/50 font-semibold' : ''
                            }`}
                          >
                            <span className="truncate text-neutral-700 dark:text-neutral-300">
                              #{idx + 1} {std.full_name}
                            </span>
                            {user.id === std.id && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-neutral-100 dark:border-neutral-700 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-1.5"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-medium transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
