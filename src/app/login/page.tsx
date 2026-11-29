'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  Lock, 
  Mail, 
  Key, 
  ShieldCheck, 
  AlertCircle, 
  Activity,
  ArrowRight
} from 'lucide-react';

const PRE_CREATED_ROSTER = [
  { name: 'Dr. Rajesh Khanna', email: 'admin@neet.prep', role: 'admin' as const },
  { name: 'Aarav Sharma', email: 'aarav.sharma@neet.prep', role: 'student' as const },
  { name: 'Diya Patel', email: 'diya.patel@neet.prep', role: 'student' as const },
  { name: 'Rohan Verma', email: 'rohan.verma@neet.prep', role: 'student' as const },
  { name: 'Ananya Iyer', email: 'ananya.iyer@neet.prep', role: 'student' as const },
  { name: 'Kabir Singh', email: 'kabir.singh@neet.prep', role: 'student' as const },
  { name: 'Priya Nair', email: 'priya.nair@neet.prep', role: 'student' as const },
  { name: 'Aditya Joshi', email: 'aditya.joshi@neet.prep', role: 'student' as const },
  { name: 'Meera Sen', email: 'meera.sen@neet.prep', role: 'student' as const },
  { name: 'Vikram Malhotra', email: 'vikram.malhotra@neet.prep', role: 'student' as const },
  { name: 'Sneha Kulkarni', email: 'sneha.kulkarni@neet.prep', role: 'student' as const },
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  
  const [email, setEmail] = useState('admin@neet.prep');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await login(email, password);
      if (result.success) {
        if (email.toLowerCase().includes('admin')) {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      } else {
        setError(result.error || 'Authentication failed. Please verify credentials.');
      }
    } catch (err: any) {
      setError(err?.message || 'Login encountered an unexpected error.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickFill = (targetEmail: string, role: 'admin' | 'student') => {
    setEmail(targetEmail);
    setPassword(role === 'admin' ? 'Admin@123' : 'Student@123');
    setError(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-[#0c0d0e]">
      <div className="max-w-md w-full space-y-6">
        
        {/* Header */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-600 text-white shadow-sm mb-3">
            <Activity className="w-6 h-6" />
          </Link>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white">
            NEET UG Prep Portal
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            High-Speed Preparation & Proctoring System &bull; Cohort 2027
          </p>

          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
            <Lock className="w-3.5 h-3.5 text-amber-600" />
            Strict Access &bull; Public Self-Signup Disabled
          </div>
        </div>

        {/* Login Box */}
        <div className="bg-white dark:bg-neutral-900 py-8 px-6 sm:px-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Authorized Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-neutral-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@neet.prep"
                  className="w-full text-xs sm:text-sm pl-9 pr-3 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                Password
              </label>
              <div className="relative">
                <Key className="w-4 h-4 absolute left-3 top-3 text-neutral-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-xs sm:text-sm pl-9 pr-3 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Pre-Created Accounts Quick-Fill Section */}
          <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 space-y-3">
            <div className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider text-center">
              Pre-Created Cohort Accounts (1 Admin + 10 Students)
            </div>

            {/* Admin Quick Fill */}
            <div>
              <button
                type="button"
                onClick={() => handleQuickFill('admin@neet.prep', 'admin')}
                className="w-full p-2.5 rounded-lg border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/50 dark:bg-indigo-950/20 hover:bg-indigo-100/50 text-left flex items-center justify-between text-xs transition-colors"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <div className="font-semibold text-indigo-950 dark:text-indigo-200">
                      Dr. Rajesh Khanna
                    </div>
                    <div className="text-[10px] text-indigo-600 dark:text-indigo-400">
                      Role: ADMIN &bull; admin@neet.prep
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-medium text-indigo-600 underline">Select</span>
              </button>
            </div>

            {/* Students Quick Fill */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-medium text-neutral-400">
                10 Enrolled Student Accounts:
              </div>
              <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-1">
                {PRE_CREATED_ROSTER.filter(r => r.role === 'student').map((std, i) => (
                  <button
                    key={std.email}
                    type="button"
                    onClick={() => handleQuickFill(std.email, 'student')}
                    className="p-1.5 rounded border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 hover:border-emerald-400 text-left text-[11px] truncate transition-colors"
                  >
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                      #{i + 1} {std.name.split(' ')[0]}
                    </span>
                    <span className="block text-[9px] text-neutral-400 truncate">
                      {std.email}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="text-center text-xs text-neutral-400">
          <Link href="/" className="hover:underline">
            &larr; Return to Home Page
          </Link>
        </div>
      </div>
    </div>
  );
}
