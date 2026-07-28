import { createContext, useState, useMemo, useCallback, useEffect } from 'react';
import { MOCK_USERS, ROLES, can } from '../config/roles';
import { getMe } from '../auth/auth';
import { setTokenGetter as setUseApiTokenGetter } from '../hooks/useApi';
import { setTokenGetter as setApiClientTokenGetter } from '../api/client';
import { setTokenGetter as setStudentStoreTokenGetter } from '../data/studentRequestsStore';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUserState] = useState(() => {
    try {
      const stored = localStorage.getItem('crm-user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('crm-token'));
  const [booting, setBooting] = useState(() => !!localStorage.getItem('crm-token'));

  useEffect(() => {
    const getter = () => token;
    setUseApiTokenGetter(getter);
    setApiClientTokenGetter(getter);
    setStudentStoreTokenGetter(getter);
  }, [token]);

  useEffect(() => {
    if (!token) {
      setUserState(null);
      localStorage.removeItem('crm-user');
      setBooting(false);
      return;
    }
    let cancelled = false;
    getMe(token)
      .then((res) => {
        if (cancelled) return;
        const fresh = res?.user || res;
        if (fresh?.role) {
          setUserState(fresh);
          localStorage.setItem('crm-user', JSON.stringify(fresh));
        } else {
          setUserState(null);
          setToken(null);
          localStorage.removeItem('crm-user');
          localStorage.removeItem('crm-token');
        }
      })
      .catch(() => {
        if (cancelled) return;
        setUserState(null);
        setToken(null);
        localStorage.removeItem('crm-user');
        localStorage.removeItem('crm-token');
      })
      .finally(() => {
        if (!cancelled) setBooting(false);
      });
    return () => { cancelled = true; };
  }, []);

  const setUser = useCallback((nextUser, nextToken) => {
    setUserState(nextUser);
    if (nextToken) {
      setToken(nextToken);
      localStorage.setItem('crm-token', nextToken);
    }
    if (nextUser) {
      localStorage.setItem('crm-user', JSON.stringify(nextUser));
    }
  }, []);

  const logout = useCallback(() => {
    setUserState(null);
    setToken(null);
    localStorage.removeItem('crm-user');
    localStorage.removeItem('crm-token');
  }, []);

  const switchRole = useCallback((role) => {
    if (MOCK_USERS[role]) {
      const mockUser = MOCK_USERS[role];
      setUserState(mockUser);
      localStorage.setItem('crm-user', JSON.stringify(mockUser));
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      booting,
      role: user?.role ?? null,
      setUser,
      logout,
      switchRole,
      can: (permission) => (user ? can(user.role, permission) : false),
      isStudent: user?.role === ROLES.ETUDIANT,
      isTeacher: user?.role === ROLES.ENSEIGNANT,
      isAdmin: user?.role === ROLES.ADMIN,
    }),
    [user, token, booting, setUser, logout, switchRole],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
