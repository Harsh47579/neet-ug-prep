'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { Activity, BookOpen, ShieldCheck, Database, LogOut } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, role, logout, isSupabaseLive } = useAuth();
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-40 backdrop-blur-md bg-white/90 dark:bg-neutral-900/90 border-b border-neutral-200 dark:border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-bold text-sm text-neutral-900 dark:text-white">
            NEET <span className="text-emerald-600">UG Prep</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-neutral-500 px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800">
            <Database className={`w-3.5 h-3.5 ${isSupabaseLive ? 'text-emerald-500' : 'text-amber-500'}`} />
            <span>{isSupabaseLive ? 'Supabase Live' : 'Local Cache'}</span>
          </div>
          <ThemeToggle />
          {user ? (
            <Link
              href="/dashboard"
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};
