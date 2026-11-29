'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, UserRole, StudyTarget } from '@/types/database';
import { ADMIN_PROFILE, INITIAL_STUDENTS, INITIAL_STUDY_TARGETS } from '@/lib/mockData';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

interface AuthContextType {
  user: Profile | null;
  role: UserRole | null;
  isLoading: boolean;
  isSupabaseLive: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  loginAsMockUser: (email: string) => Promise<{ success: boolean; error?: string }>;
  loginWithSupabase: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  switchUser: (userId: string) => void;
  // Study Targets / Daily To-Do management
  targets: StudyTarget[];
  addTarget: (text: string, subject: StudyTarget['subject']) => Promise<void>;
  toggleTarget: (id: string) => Promise<void>;
  deleteTarget: (id: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [targets, setTargets] = useState<StudyTarget[]>([]);

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('neet_theme') as 'light' | 'dark' | null;
    const initialTheme = savedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setTheme(initialTheme);
    if (initialTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('neet_theme', newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Initialize User Session
  useEffect(() => {
    async function initAuth() {
      setIsLoading(true);
      try {
        if (isSupabaseConfigured && supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();

            if (profile) {
              setUser(profile);
              setRole(profile.role);
              await loadTargetsForUser(profile.id);
              setIsLoading(false);
              return;
            }
          }
        }

        // Check local storage for mock user
        const savedMockUserId = localStorage.getItem('neet_mock_user_id');
        if (savedMockUserId) {
          if (savedMockUserId === ADMIN_PROFILE.id) {
            setUser(ADMIN_PROFILE);
            setRole(ADMIN_PROFILE.role);
            loadTargetsForUser(ADMIN_PROFILE.id);
          } else {
            const student = INITIAL_STUDENTS.find(s => s.id === savedMockUserId);
            if (student) {
              setUser(student);
              setRole(student.role);
              loadTargetsForUser(student.id);
            } else {
              // Default to student 1 (Aarav Sharma)
              setUser(INITIAL_STUDENTS[0]);
              setRole('student');
              loadTargetsForUser(INITIAL_STUDENTS[0].id);
            }
          }
        } else {
          // Default to student 1 (Aarav Sharma)
          setUser(INITIAL_STUDENTS[0]);
          setRole('student');
          loadTargetsForUser(INITIAL_STUDENTS[0].id);
        }
      } catch (err) {
        console.error('Error during auth init:', err);
        // Fallback to student 1
        setUser(INITIAL_STUDENTS[0]);
        setRole('student');
        loadTargetsForUser(INITIAL_STUDENTS[0].id);
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();
  }, []);

  const loadTargetsForUser = async (userId: string) => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('todos')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (!error && data) {
          setTargets(data);
          return;
        }
      } catch (err) {
        console.warn('Falling back to local targets storage:', err);
      }
    }

    // LocalStorage fallback
    const key = `neet_targets_${userId}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        setTargets(JSON.parse(stored));
        return;
      } catch (e) {
        // ignore parse error
      }
    }

    const defaultTargets = INITIAL_STUDY_TARGETS[userId] || [
      { id: `tgt-${userId}-1`, user_id: userId, text: 'Revise 50 Botany NCERT diagrams', subject: 'Botany', completed: false, target_date: '2026-11-29', created_at: new Date().toISOString() },
      { id: `tgt-${userId}-2`, user_id: userId, text: 'Solve 30 Electrostatics numericals', subject: 'Physics', completed: true, target_date: '2026-11-29', created_at: new Date().toISOString() }
    ];
    setTargets(defaultTargets);
    localStorage.setItem(key, JSON.stringify(defaultTargets));
  };

  const loginWithSupabase = async (email: string, password: string) => {
    if (!isSupabaseConfigured || !supabase) {
      return loginAsMockUser(email);
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        return { success: false, error: error.message };
      }

      if (data.user) {
        const { data: profile, error: profError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        if (profError || !profile) {
          return { success: false, error: 'User profile not found in database.' };
        }

        setUser(profile);
        setRole(profile.role);
        await loadTargetsForUser(profile.id);
        return { success: true };
      }
      return { success: false, error: 'Sign in failed.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Login failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const loginAsMockUser = async (email: string) => {
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 200)); // micro delay for responsive feel
    const normalized = email.toLowerCase().trim();

    if (normalized === ADMIN_PROFILE.email.toLowerCase()) {
      setUser(ADMIN_PROFILE);
      setRole(ADMIN_PROFILE.role);
      localStorage.setItem('neet_mock_user_id', ADMIN_PROFILE.id);
      loadTargetsForUser(ADMIN_PROFILE.id);
      setIsLoading(false);
      return { success: true };
    }

    const student = INITIAL_STUDENTS.find(s => s.email.toLowerCase() === normalized);
    if (student) {
      setUser(student);
      setRole(student.role);
      localStorage.setItem('neet_mock_user_id', student.id);
      loadTargetsForUser(student.id);
      setIsLoading(false);
      return { success: true };
    }

    setIsLoading(false);
    return {
      success: false,
      error: 'Access restricted: Account not in authorized 10-student + 1-admin roster. Public registration is disabled.',
    };
  };

  const switchUser = (userId: string) => {
    if (userId === ADMIN_PROFILE.id) {
      setUser(ADMIN_PROFILE);
      setRole(ADMIN_PROFILE.role);
      localStorage.setItem('neet_mock_user_id', ADMIN_PROFILE.id);
      loadTargetsForUser(ADMIN_PROFILE.id);
    } else {
      const student = INITIAL_STUDENTS.find(s => s.id === userId);
      if (student) {
        setUser(student);
        setRole(student.role);
        localStorage.setItem('neet_mock_user_id', student.id);
        loadTargetsForUser(student.id);
      }
    }
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('neet_mock_user_id');
    setUser(null);
    setRole(null);
    setTargets([]);
  };

  // Study Target Tracker Methods
  const addTarget = async (text: string, subject: StudyTarget['subject']) => {
    if (!user) return;
    const newTarget: StudyTarget = {
      id: 'tgt-' + Date.now(),
      user_id: user.id,
      text,
      subject,
      completed: false,
      target_date: new Date().toISOString().split('T')[0],
      created_at: new Date().toISOString(),
    };

    const updated = [newTarget, ...targets];
    setTargets(updated);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('todos').insert({
          user_id: user.id,
          text,
          category: subject,
          completed: false,
          target_date: newTarget.target_date,
        });
      } catch (e) {
        console.error('Failed to sync target with Supabase:', e);
      }
    }

    localStorage.setItem(`neet_targets_${user.id}`, JSON.stringify(updated));
  };

  const toggleTarget = async (id: string) => {
    if (!user) return;
    const updated = targets.map(t => (t.id === id ? { ...t, completed: !t.completed } : t));
    setTargets(updated);

    const item = updated.find(t => t.id === id);
    if (isSupabaseConfigured && supabase && item) {
      try {
        await supabase.from('todos').update({ completed: item.completed }).eq('id', id);
      } catch (e) {
        console.error('Failed to update target in Supabase:', e);
      }
    }

    localStorage.setItem(`neet_targets_${user.id}`, JSON.stringify(updated));
  };

  const deleteTarget = async (id: string) => {
    if (!user) return;
    const updated = targets.filter(t => t.id !== id);
    setTargets(updated);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('todos').delete().eq('id', id);
      } catch (e) {
        console.error('Failed to delete target in Supabase:', e);
      }
    }

    localStorage.setItem(`neet_targets_${user.id}`, JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isLoading,
        isSupabaseLive: isSupabaseConfigured,
        theme,
        toggleTheme,
        loginAsMockUser,
        loginWithSupabase,
        logout,
        switchUser,
        targets,
        addTarget,
        toggleTarget,
        deleteTarget,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
