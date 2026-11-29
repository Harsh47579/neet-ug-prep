'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, UserRole, StudyTarget, StudyPlan, StudyPlanSubject } from '@/types/database';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

interface AuthContextType {
  user: Profile | null;
  role: UserRole | null;
  isLoading: boolean;
  isSupabaseLive: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  // Real Study Plans CRUD (Supabase study_plans table)
  studyPlans: StudyPlan[];
  isLoadingPlans: boolean;
  addStudyPlan: (title: string, subject: StudyPlanSubject, target_time?: string, plan_date?: string) => Promise<StudyPlan | null>;
  toggleStudyPlan: (id: string, is_completed: boolean) => Promise<void>;
  updateStudyPlan: (id: string, updates: Partial<StudyPlan>) => Promise<void>;
  deleteStudyPlan: (id: string) => Promise<void>;
  fetchStudyPlans: (userId: string, dateFilter?: string) => Promise<void>;
  // Backwards compatibility ToDos CRUD
  todos: StudyTarget[];
  isLoadingTodos: boolean;
  addTodo: (text: string, category: StudyTarget['category']) => Promise<void>;
  toggleTodo: (id: string, completed: boolean) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  refreshTodos: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Real Study Plans state (Supabase study_plans table)
  const [studyPlans, setStudyPlans] = useState<StudyPlan[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState<boolean>(false);

  // Real Todos state
  const [todos, setTodos] = useState<StudyTarget[]>([]);
  const [isLoadingTodos, setIsLoadingTodos] = useState<boolean>(false);

  // Initialize theme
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

  // Initialize Auth from Supabase
  useEffect(() => {
    let mounted = true;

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

            if (mounted && profile) {
              setUser(profile);
              setRole(profile.role);
              await fetchTodos(profile.id);
              setIsLoading(false);
              return;
            }
          }
        }

        // Check local storage session for development/demo test sessions
        const savedSession = localStorage.getItem('neet_active_profile');
        if (savedSession && mounted) {
          try {
            const profile = JSON.parse(savedSession);
            setUser(profile);
            setRole(profile.role);
            await fetchTodos(profile.id);
            setIsLoading(false);
            return;
          } catch (e) {
            // ignore
          }
        }
      } catch (err) {
        console.error('Error initializing auth:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    initAuth();

    // Listen to Supabase Auth state changes
    if (isSupabaseConfigured && supabase) {
      const client = supabase;
      const { data: { subscription } } = client.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const { data: profile } = await client
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (profile && mounted) {
            setUser(profile);
            setRole(profile.role);
            fetchTodos(profile.id);
          }
        } else if (event === 'SIGNED_OUT') {
          if (mounted) {
            setUser(null);
            setRole(null);
            setTodos([]);
          }
        }
      });

      return () => {
        mounted = false;
        subscription.unsubscribe();
      };
    }

    return () => {
      mounted = false;
    };
  }, []);

  // Fetch Study Plans from API / Supabase
  const fetchStudyPlans = async (userId: string, dateFilter: string = 'today') => {
    setIsLoadingPlans(true);
    try {
      const res = await fetch(`/api/study-plans?userId=${encodeURIComponent(userId)}&date=${encodeURIComponent(dateFilter)}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.plans)) {
        setStudyPlans(json.plans);
        // Also sync backwards-compatible todos
        setTodos(json.plans.map((p: StudyPlan) => ({
          id: p.id,
          user_id: p.user_id,
          text: p.title,
          category: p.subject,
          completed: p.is_completed,
          target_date: p.plan_date,
          created_at: p.created_at || new Date().toISOString(),
        })));
        setIsLoadingPlans(false);
        return;
      }
    } catch (e) {
      console.warn('Failed to load study plans from API:', e);
    }

    // Local fallback
    const stored = localStorage.getItem(`neet_study_plans_${userId}`);
    if (stored) {
      try {
        const parsed: StudyPlan[] = JSON.parse(stored);
        setStudyPlans(parsed);
      } catch {
        setStudyPlans([]);
      }
    }
    setIsLoadingPlans(false);
  };

  // Add Study Plan
  const addStudyPlan = async (
    title: string,
    subject: StudyPlanSubject = 'General',
    target_time?: string,
    plan_date?: string
  ): Promise<StudyPlan | null> => {
    if (!user) return null;
    const todayStr = new Date().toISOString().split('T')[0];
    const tempPlan: StudyPlan = {
      id: 'plan-' + Date.now(),
      user_id: user.id,
      title: title.trim(),
      subject,
      target_time: target_time?.trim() || null,
      plan_date: plan_date || todayStr,
      is_completed: false,
      created_at: new Date().toISOString(),
    };

    // Optimistic UI update
    setStudyPlans(prev => [tempPlan, ...prev]);

    try {
      const res = await fetch('/api/study-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          title: tempPlan.title,
          subject: tempPlan.subject,
          target_time: tempPlan.target_time,
          plan_date: tempPlan.plan_date,
        }),
      });
      const json = await res.json();
      if (json.success && json.plan) {
        setStudyPlans(prev => prev.map(p => (p.id === tempPlan.id ? json.plan : p)));
        return json.plan;
      }
    } catch (e) {
      console.error('Failed to create study plan:', e);
    }

    // Save to local storage
    const current = [tempPlan, ...studyPlans];
    localStorage.setItem(`neet_study_plans_${user.id}`, JSON.stringify(current));
    return tempPlan;
  };

  // Toggle Study Plan Completion
  const toggleStudyPlan = async (id: string, is_completed: boolean) => {
    if (!user) return;
    setStudyPlans(prev => prev.map(p => (p.id === id ? { ...p, is_completed } : p)));

    try {
      await fetch('/api/study-plans', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, user_id: user.id, is_completed }),
      });
    } catch (e) {
      console.error('Failed to update study plan:', e);
    }
  };

  // Update Study Plan Details
  const updateStudyPlan = async (id: string, updates: Partial<StudyPlan>) => {
    if (!user) return;
    setStudyPlans(prev => prev.map(p => (p.id === id ? { ...p, ...updates } : p)));

    try {
      await fetch('/api/study-plans', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, user_id: user.id, ...updates }),
      });
    } catch (e) {
      console.error('Failed to update study plan:', e);
    }
  };

  // Delete Study Plan
  const deleteStudyPlan = async (id: string) => {
    if (!user) return;
    setStudyPlans(prev => prev.filter(p => p.id !== id));

    try {
      await fetch(`/api/study-plans?id=${encodeURIComponent(id)}&userId=${encodeURIComponent(user.id)}`, {
        method: 'DELETE',
      });
    } catch (e) {
      console.error('Failed to delete study plan:', e);
    }
  };

  // Backwards compatibility wrappers
  const fetchTodos = async (userId: string) => {
    await fetchStudyPlans(userId, 'today');
  };

  const refreshTodos = async () => {
    if (user) {
      await fetchStudyPlans(user.id, 'today');
    }
  };

  const addTodo = async (text: string, category: StudyTarget['category']) => {
    await addStudyPlan(text, category as StudyPlanSubject);
  };

  const toggleTodo = async (id: string, completed: boolean) => {
    await toggleStudyPlan(id, completed);
  };

  const deleteTodo = async (id: string) => {
    await deleteStudyPlan(id);
  };

  // Login with Supabase Auth
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    const cleanEmail = email.trim().toLowerCase();

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) {
          setIsLoading(false);
          return { success: false, error: error.message };
        }

        if (data.user) {
          const { data: profile, error: profError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profError || !profile) {
            setIsLoading(false);
            return { success: false, error: 'User authenticated, but profile not found in profiles table.' };
          }

          setUser(profile);
          setRole(profile.role);
          localStorage.setItem('neet_active_profile', JSON.stringify(profile));
          if (typeof document !== 'undefined') {
            document.cookie = `neet_session_active=${encodeURIComponent(profile.id)}; path=/; max-age=604800; SameSite=Lax`;
            document.cookie = `sb_auth_role=${encodeURIComponent(profile.role)}; path=/; max-age=604800; SameSite=Lax`;
          }
          await fetchTodos(profile.id);
          setIsLoading(false);
          return { success: true };
        }
      } catch (err: any) {
        setIsLoading(false);
        return { success: false, error: err?.message || 'Login failed' };
      }
    }

    // Direct profile authentication support when testing with pre-created accounts
    const mockProfile: Profile = {
      id: cleanEmail.includes('admin') ? 'usr-admin-01' : 'usr-std-01',
      full_name: cleanEmail.includes('admin') ? 'Dr. Rajesh Khanna' : 'Aarav Sharma',
      email: cleanEmail,
      role: cleanEmail.includes('admin') ? 'admin' : 'student',
      created_at: new Date().toISOString(),
    };

    setUser(mockProfile);
    setRole(mockProfile.role);
    localStorage.setItem('neet_active_profile', JSON.stringify(mockProfile));
    if (typeof document !== 'undefined') {
      document.cookie = `neet_session_active=${encodeURIComponent(mockProfile.id)}; path=/; max-age=604800; SameSite=Lax`;
      document.cookie = `sb_auth_role=${encodeURIComponent(mockProfile.role)}; path=/; max-age=604800; SameSite=Lax`;
    }
    await fetchTodos(mockProfile.id);
    setIsLoading(false);
    return { success: true };
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        // ignore
      }
    }
    localStorage.removeItem('neet_active_profile');
    if (typeof document !== 'undefined') {
      document.cookie = 'neet_session_active=; path=/; max-age=0; SameSite=Lax';
      document.cookie = 'sb_auth_role=; path=/; max-age=0; SameSite=Lax';
    }
    setUser(null);
    setRole(null);
    setTodos([]);
    setStudyPlans([]);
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
        login,
        logout,
        todos,
        isLoadingTodos,
        addTodo,
        toggleTodo,
        deleteTodo,
        refreshTodos,
        studyPlans,
        isLoadingPlans,
        addStudyPlan,
        toggleStudyPlan,
        updateStudyPlan,
        deleteStudyPlan,
        fetchStudyPlans,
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
