import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Profile } from '../lib/types';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signUp: (email: string, password: string, metadata: Record<string, string>) => Promise<{ needsConfirmation: boolean }>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*, college:colleges(*), department:departments(*)')
        .eq('id', userId)
        .maybeSingle();
      if (error) {
        console.error('[Auth] Profile fetch error:', error.message);
      } else if (data) {
        setProfile(data as Profile);
      } else {
        // Profile doesn't exist yet - trigger may have failed
        // Try to create it manually
        console.warn('[Auth] No profile found for user, attempting manual creation');
        await ensureProfile(userId);
      }
    } catch (err) {
      console.error('[Auth] Profile fetch exception:', err);
    }
  }, []);

  const ensureProfile = async (userId: string) => {
    try {
      // Get the current user to access metadata
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) return;

      const meta = currentUser.user_metadata || {};
      const fullName = meta.full_name || '';
      const collegeName = meta.college || '';
      const deptName = meta.department || '';
      const year = meta.year || '1';
      const rollNumber = meta.roll_number || '';
      let username = meta.username || currentUser.email?.split('@')[0] || 'user';

      // Resolve college UUID
      let collegeId: string | null = null;
      if (collegeName) {
        const { data: collegeData } = await supabase
          .from('colleges')
          .select('id')
          .ilike('name', collegeName)
          .limit(1)
          .maybeSingle();
        collegeId = collegeData?.id || null;
      }

      // Resolve department UUID
      let deptId: string | null = null;
      if (deptName) {
        const query = collegeId
          ? supabase.from('departments').select('id').ilike('name', deptName).eq('college_id', collegeId).limit(1).maybeSingle()
          : supabase.from('departments').select('id').ilike('name', deptName).limit(1).maybeSingle();
        const { data: deptData } = await query;
        deptId = deptData?.id || null;
      }

      // Check if username is taken
      const { data: existingUser } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', username)
        .maybeSingle();

      if (existingUser) {
        username = username + Math.floor(Math.random() * 1000);
      }

      const { data: newProfile, error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          username,
          full_name: fullName,
          college_id: collegeId,
          department_id: deptId,
          year: parseInt(year) || 1,
          roll_number: rollNumber,
          trust_score: 0,
          trust_level: 'bronze',
          is_verified: false,
          is_admin: false,
          badges: [],
        })
        .select('*, college:colleges(*), department:departments(*)')
        .maybeSingle();

      if (insertError) {
        console.error('[Auth] Manual profile creation failed:', insertError.message);
      } else if (newProfile) {
        console.log('[Auth] Profile created manually:', newProfile.username);
        setProfile(newProfile as Profile);
      }
    } catch (err) {
      console.error('[Auth] ensureProfile exception:', err);
    }
  };

  const refreshProfile = useCallback(async () => {
    if (user) await fetchProfile(user.id);
  }, [user, fetchProfile]);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (!mounted) return;
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) {
        fetchProfile(s.user.id).finally(() => mounted && setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      if (!mounted) return;
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) {
        fetchProfile(s.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const signUp = async (email: string, password: string, metadata: Record<string, string>) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: metadata },
    });

    if (error) {
      if (error.message.includes('already registered')) {
        throw new Error('This email is already registered. Try logging in instead.');
      }
      if (error.message.includes('Password')) {
        throw new Error('Password does not meet requirements. Use at least 6 characters.');
      }
      console.error('[Auth] signUp error:', error.message, error.status);
      throw new Error(error.message);
    }

    // Check if email confirmation is required
    // If session is returned, email confirmation is disabled and user is auto-confirmed
    // If session is null but user exists, confirmation email was sent
    const needsConfirmation = !data.session && !!data.user;

    if (!needsConfirmation && data.user) {
      // User is auto-confirmed - profile should be created by trigger
      // But just in case, we'll check on the next fetchProfile call
      console.log('[Auth] User auto-confirmed, id:', data.user.id);
    } else if (needsConfirmation) {
      console.log('[Auth] Confirmation email sent to:', email);
    }

    return { needsConfirmation };
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      if (error.message.includes('Invalid login')) {
        throw new Error('Invalid email or password. Please check your credentials and try again.');
      }
      if (error.message.includes('Email not confirmed')) {
        throw new Error('Please confirm your email address before signing in. Check your inbox for the confirmation link.');
      }
      if (error.message.includes('too many requests')) {
        throw new Error('Too many login attempts. Please wait a moment and try again.');
      }
      console.error('[Auth] signIn error:', error.message, error.status);
      throw new Error(error.message);
    }
    console.log('[Auth] signIn success for:', email);
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('[Auth] signOut error:', error.message);
      throw new Error(error.message);
    }
    setProfile(null);
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      console.error('[Auth] resetPassword error:', error.message);
      throw new Error(error.message);
    }
  };

  const updatePassword = async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      console.error('[Auth] updatePassword error:', error.message);
      throw new Error(error.message);
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, profile, loading, signUp, signIn, signOut, resetPassword, updatePassword, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
