import { useState, useMemo } from 'react';
import { ROLES, can } from '../config/roles';
import { AuthContext } from './authContext';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('crm-user');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const switchRole = (role) => {
    // Demo mode switch - for testing with real DB
    console.warn('switchRole is deprecated - use real database authentication instead');
  };

  const setAuthenticatedUser = (nextUser) => {
    const safeUser = { ...nextUser, role: nextUser.role };
    setUser(safeUser);
    localStorage.setItem('crm-user', JSON.stringify(safeUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('crm-user');
  };

  const value = useMemo(
    () => ({
      user,
      role: user?.role ?? null,
      switchRole,
      setUser: setAuthenticatedUser,
      logout,
      can: (permission) => user ? can(user.role, permission) : false,
      isStudent: user?.role === ROLES.ETUDIANT,
      isTeacher: user?.role === ROLES.ENSEIGNANT,
      isAdmin: user?.role === ROLES.ADMIN,
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
