import { useMemo } from 'react';
import { useAuth } from './useAuth';
import { MOCK_STUDENTS } from '../data/mockData';

/**
 * Resolves the logged-in user's student record. Never falls back to another student.
 */
export function useStudent() {
  const { user } = useAuth();

  const student = useMemo(() => {
    if (!user) return null;
    return (
      MOCK_STUDENTS.find((s) => s.id === String(user.id))
      ?? MOCK_STUDENTS.find((s) => s.email === user.email)
      ?? MOCK_STUDENTS.find((s) => s.name === `${user.prenom} ${user.nom}`)
      ?? null
    );
  }, [user]);

  return {
    student,
    studentId: student?.id ?? null,
    found: Boolean(student),
  };
}
