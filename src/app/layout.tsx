import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'NEET UG 2027 Preparation & Cohort Intelligence Platform',
  description: 'Ultra-fast NEET UG performance analytics, comparative admin leaderboard, and personal target tracking.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 dark:bg-[#0c0d0e] text-neutral-900 dark:text-neutral-100 flex flex-col antialiased">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">
            {children}
          </main>
          <footer className="border-t border-neutral-200 dark:border-neutral-800 py-6 text-center text-xs text-neutral-500 dark:text-neutral-400">
            <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
              <div>
                NEET UG Preparation Platform &bull; Cohort 10 &bull; Built with Next.js, Tailwind CSS, KaTeX & Supabase
              </div>
              <div className="text-[11px] text-neutral-400">
                Lightweight Build &bull; High Performance
              </div>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
