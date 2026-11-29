import type { Metadata } from 'next';
import 'katex/dist/katex.min.css';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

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
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
