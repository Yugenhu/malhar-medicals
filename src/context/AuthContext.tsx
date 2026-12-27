import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export type RoleCode =
  | 'super_admin'
  | 'store_owner'
  | 'pharmacist'
  | 'inventory_manager'
  | 'content_editor'
  | 'read_only_staff';

export interface StaffProfile {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  is_active: boolean;
  preferred_locale: 'en' | 'hi';
  preferred_theme: 'light' | 'dark';
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: StaffProfile | null;
  roles: RoleCode[];
  loading: boolean;
  hasAnyRole: (allowed: RoleCode[]) => boolean;
  signInWithPassword: (email: string, password: string) => Promise<{ error: string | null; mfaRequired?: boolean }>;
  sendEmailOtp: (email: string) => Promise<{ error: string | null }>;
  verifyEmailOtp: (email: string, token: string) => Promise<{ error: string | null }>;
  sendPasswordReset: (email: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  signOutAllDevices: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StaffProfile | null>(null);
  const [roles, setRoles] = useState<RoleCode[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAuthorization = useCallback(async (u: User | null) => {
    if (!supabase || !u) {
      setProfile(null);
      setRoles([]);
      return;
    }

    const [{ data: prof }, { data: roleRows }] = await Promise.all([
      supabase
        .from('malhar_profiles')
        .select('id, full_name, email, phone, is_active, preferred_locale, preferred_theme')
        .eq('id', u.id)
        .maybeSingle(),
      supabase
        .from('malhar_user_roles')
        .select('role_code')
        .eq('user_id', u.id),
    ]);

    setProfile((prof as StaffProfile | null) ?? null);
    setRoles(((roleRows ?? []) as Array<{ role_code: RoleCode }>).map((r) => r.role_code));
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      await loadAuthorization(data.session?.user ?? null);
      if (active) setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      // Avoid async deadlock inside auth callback
      setTimeout(() => {
        void loadAuthorization(nextSession?.user ?? null);
      }, 0);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [loadAuthorization]);

  const hasAnyRole = useCallback(
    (allowed: RoleCode[]) => {
      if (!profile?.is_active) return false;
      return roles.some((r) => allowed.includes(r));
    },
    [profile, roles]
  );

  const signInWithPassword = async (email: string, password: string) => {
    if (!supabase) return { error: 'Supabase is not configured. Check environment variables.' };
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { error: error.message };

    // Check if MFA factor is enrolled & required
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
      return { error: null, mfaRequired: true };
    }

    await loadAuthorization(data.user);
    return { error: null };
  };

  const sendEmailOtp = async (email: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: false },
    });
    return { error: error ? error.message : null };
  };

  const verifyEmailOtp = async (email: string, token: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { data, error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: token.trim(),
      type: 'email',
    });
    if (error) return { error: error.message };
    await loadAuthorization(data.user);
    return { error: null };
  };

  const sendPasswordReset = async (email: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const redirectTo = `${window.location.origin}/admin`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    return { error: error ? error.message : null };
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut({ scope: 'local' });
    setProfile(null);
    setRoles([]);
  };

  const signOutAllDevices = async () => {
    if (!supabase) return;
    await supabase.auth.signOut({ scope: 'global' });
    setProfile(null);
    setRoles([]);
  };

  const refreshProfile = async () => {
    await loadAuthorization(user);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        roles,
        loading,
        hasAnyRole,
        signInWithPassword,
        sendEmailOtp,
        verifyEmailOtp,
        sendPasswordReset,
        signOut,
        signOutAllDevices,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
