import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { wheegoApi } from '@/services/api';
import { supabase, hasSupabaseConfig } from '@/lib/supabase';
import { demoEngine, enterDemoSession, isRuntimeDemoActive, subscribeDemoStore } from '@/lib/demo/engine';
import type { UserProfile } from '@/types/domain';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isDemoMode: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  enterDemoMode: (userId?: string) => Promise<void>;
  switchDemoUser: (userId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(() => !hasSupabaseConfig || isRuntimeDemoActive());
  const queryClient = useQueryClient();
  const refreshIdRef = useRef(0);

  const refreshUser = useCallback(async () => {
    const requestId = ++refreshIdRef.current;
    const demoActive = !hasSupabaseConfig || isRuntimeDemoActive();
    setIsDemoMode(demoActive);
    try {
      const profile = await wheegoApi.getSessionUser();
      if (requestId === refreshIdRef.current) {
        setUser(profile);
      }
    } catch {
      if (requestId === refreshIdRef.current) {
        setUser(null);
      }
    } finally {
      if (requestId === refreshIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void refreshUser();

    const unsubDemo = subscribeDemoStore(() => {
      if (isRuntimeDemoActive()) {
        setIsDemoMode(true);
        setUser(demoEngine.getCurrentUser());
        void queryClient.invalidateQueries();
      }
    });

    if (hasSupabaseConfig && supabase) {
      const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
        if (isRuntimeDemoActive()) return;
        if (event === 'SIGNED_OUT' || !session) {
          refreshIdRef.current += 1;
          setUser(null);
          setLoading(false);
        } else {
          void refreshUser();
        }
        void queryClient.invalidateQueries();
      });
      return () => {
        unsubDemo();
        sub.subscription.unsubscribe();
      };
    }

    return unsubDemo;
  }, [queryClient, refreshUser]);

  const logout = useCallback(async () => {
    await wheegoApi.logout();
    refreshIdRef.current += 1;
    setIsDemoMode(!hasSupabaseConfig || isRuntimeDemoActive());
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const enterDemoMode = useCallback(
    async (userId = 'demo-user-aarav') => {
      refreshIdRef.current += 1;
      const profile = enterDemoSession(userId);
      setIsDemoMode(true);
      setUser(profile);
      setLoading(false);
      queryClient.clear();
    },
    [queryClient]
  );

  const switchDemoUser = useCallback(
    async (userId: string) => {
      await enterDemoMode(userId);
    },
    [enterDemoMode]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode,
        refreshUser,
        logout,
        enterDemoMode,
        switchDemoUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
