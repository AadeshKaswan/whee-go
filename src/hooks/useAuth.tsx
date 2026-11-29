import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { wheegoApi } from '@/services/api';
import { supabase, hasSupabaseConfig } from '@/lib/supabase';
import { demoEngine, subscribeDemoStore } from '@/lib/demo/engine';
import type { UserProfile } from '@/types/domain';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isDemoMode: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  switchDemoUser: (userId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();
  const refreshIdRef = useRef(0);

  const refreshUser = useCallback(async () => {
    const requestId = ++refreshIdRef.current;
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

    if (hasSupabaseConfig && supabase) {
      const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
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
        sub.subscription.unsubscribe();
      };
    }

    const unsubDemo = subscribeDemoStore(() => {
      setUser(demoEngine.getCurrentUser());
      void queryClient.invalidateQueries();
    });
    return unsubDemo;
  }, [queryClient, refreshUser]);

  const logout = useCallback(async () => {
    await wheegoApi.logout();
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const switchDemoUser = useCallback(
    async (userId: string) => {
      if (hasSupabaseConfig) return;
      const profile = demoEngine.loginAsDemoAccount(userId);
      setUser(profile);
      await queryClient.invalidateQueries();
    },
    [queryClient]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode: !hasSupabaseConfig,
        refreshUser,
        logout,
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
