
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { api, clearTokens, getAccessToken } from '@/lib/api';

export interface User {
  id: string;
  email: string;
  role: string;
  is_staff?: boolean;
  user_metadata?: Record<string, unknown>;
}

interface Session {
  access_token: string;
  refresh_token: string;
  user: User;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    if (!getAccessToken()) {
      setSession(null);
      setLoading(false);
      return;
    }

    try {
      const user = await api<User>('/auth/me/');

      setSession({
        access_token: getAccessToken()!,
        refresh_token: localStorage.getItem('grh_refresh_token') || '',
        user,
      });
    } catch {
      clearTokens();
      setSession(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refreshUser();
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      refreshUser,
      signOut: async () => {
        clearTokens();
        setSession(null);
      },
    }),
    [session, loading]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
