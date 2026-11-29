'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { Sun, Moon } from 'lucide-react';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, toggleTheme } = useAuth();

  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      className={`relative inline-flex items-center justify-center p-2 rounded-lg border text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
        theme === 'dark'
          ? 'bg-neutral-800 border-neutral-700 text-amber-400 hover:bg-neutral-700'
          : 'bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-100'
      } ${className}`}
      title={`Toggle theme (currently ${theme})`}
    >
      {theme === 'dark' ? (
        <Sun className="w-4 h-4 transition-transform duration-200 rotate-0" />
      ) : (
        <Moon className="w-4 h-4 transition-transform duration-200 rotate-0" />
      )}
      <span className="sr-only">Toggle theme</span>
    </button>
  );
};
