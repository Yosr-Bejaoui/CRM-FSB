import { useState, useMemo } from 'react';
import { MOCK_USERS, ROLES, can } from '../config/roles';
import { AuthContext } from './authContext';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(MOCK_USERS[ROLES.AGENT_ADMINISTRATIF]);

  const switchRole = (role) => {
    if (MOCK_USERS[role]) {
      setUser(MOCK_USERS[role]);
    }
  };

  const value = useMemo(
    () => ({
      user,
      role: user.role,
      switchRole,
      can: (permission) => can(user.role, permission),
      isStudent: user.role === ROLES.ETUDIANT,
      isTeacher: user.role === ROLES.ENSEIGNANT,
      isAdmin: user.role === ROLES.ADMIN,
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
