import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { ROLES, can } from '../config/roles';
import { AuthContext } from './authContext';
import { setTokenGetter as setUseApiTokenGetter } from '../hooks/useApi';
import { setTokenGetter as setApiClientTokenGetter } from '../api/client';
import { setTokenGetter as setStudentStoreTokenGetter } from '../data/studentRequestsStore';

export const AuthProvider = ({ children }) => {
  // Keep session state and Bearer token strictly in memory (no localStorage JWT persistence)
  const [user, setUserState] = useState(null);
  const [token, setToken] = useState(null);
  const [booting, setBooting] = useState(false);
  const tokenRef = useRef(null);

  const registerTokenGetters = useCallback(() => {
    const getter = () => tokenRef.current;
    setUseApiTokenGetter(getter);
    setApiClientTokenGetter(getter);
    setStudentStoreTokenGetter(getter);
  }, []);

  // Clean up any legacy token entries from prior versions and bind token getters on mount
  useEffect(() => {
    registerTokenGetters();
    try {
      localStorage.removeItem('crm-token');
      localStorage.removeItem('crm-user');
      sessionStorage.removeItem('crm-token');
      sessionStorage.removeItem('crm-user');
    } catch {
      // ignore storage errors
    }
    setBooting(false);
  }, [registerTokenGetters]);

  const setUser = useCallback((nextUser, nextToken) => {
    if (nextToken !== undefined) {
      // Update ref synchronously so child effects firing on the login render immediately have the Bearer token
      tokenRef.current = nextToken;
      registerTokenGetters();
      setToken(nextToken);
    }
    setUserState(nextUser);
  }, [registerTokenGetters]);

  const logout = useCallback(() => {
    tokenRef.current = null;
    setToken(null);
    setUserState(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      booting,
      role: user?.role ?? null,
      setUser,
      logout,
      can: (permission) => (user ? can(user.role, permission) : false),
      isStudent: user?.role === ROLES.ETUDIANT,
      isTeacher: user?.role === ROLES.ENSEIGNANT,
      isAdmin: user?.role === ROLES.ADMIN,
    }),
    [user, token, booting, setUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
