import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, UNAUTHENTICATED_EVENT, type Me, type Permission } from './api';

type SessionState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'anonymous'; setupNeeded: boolean }
  | { status: 'authenticated'; me: Required<Pick<Me, 'stage' | 'user' | 'permissions'>> & Me };

interface SessionValue {
  state: SessionState;
  refresh(): Promise<void>;
  logout(): Promise<void>;
  can(permission: Permission): boolean;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ status: 'loading' });

  const refresh = useCallback(async () => {
    try {
      const me = await api<Me>('/auth/me');
      if (me.authenticated && me.stage && me.user && me.permissions) {
        setState({ status: 'authenticated', me: { ...me, stage: me.stage, user: me.user, permissions: me.permissions } });
      } else {
        const setup = await api<{ needed: boolean }>('/setup');
        setState({ status: 'anonymous', setupNeeded: setup.needed });
      }
    } catch (error) {
      setState({ status: 'error', message: error instanceof Error ? error.message : 'Erreur inattendue.' });
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api('/auth/logout', { method: 'POST', body: {} });
    } finally {
      await refresh();
    }
  }, [refresh]);

  useEffect(() => {
    void refresh();
    const onUnauthenticated = () => void refresh();
    window.addEventListener(UNAUTHENTICATED_EVENT, onUnauthenticated);
    return () => window.removeEventListener(UNAUTHENTICATED_EVENT, onUnauthenticated);
  }, [refresh]);

  const value = useMemo<SessionValue>(
    () => ({
      state,
      refresh,
      logout,
      can: (permission) => state.status === 'authenticated' && state.me.stage === 'full' && state.me.permissions.includes(permission),
    }),
    [state, refresh, logout],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession doit être utilisé dans SessionProvider.');
  return value;
}
