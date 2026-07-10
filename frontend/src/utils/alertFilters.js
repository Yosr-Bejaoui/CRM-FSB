import { MOCK_STUDENTS } from '../data/mockData';
import { ROLES } from '../config/roles';

export const getStudentRecord = (user) =>
  MOCK_STUDENTS.find((s) => s.id === String(user?.id))
  ?? MOCK_STUDENTS.find((s) => s.name === `${user?.prenom} ${user?.nom}`);

export const filterAlertsForUser = (alerts, role, user) => {
  const student = getStudentRecord(user);
  const fullName = user ? `${user.prenom} ${user.nom}` : '';

  return alerts.filter((alert) => {
    if (alert.cible === 'Tous') return true;

    if (role === ROLES.ETUDIANT) {
      return (
        alert.cible === 'Etudiant'
        || alert.cible === 'Étudiant'
        || alert.message.includes(fullName)
        || (student?.group && alert.message.includes(student.group))
      );
    }

    if (role === ROLES.ENSEIGNANT) {
      return alert.cible.includes('Enseignant');
    }

    if (role === ROLES.AGENT_ADMINISTRATIF || role === ROLES.ADMIN) {
      return alert.cible.includes('Admin');
    }

    if (role === ROLES.DIRECTION) {
      return alert.type === 'danger' || alert.cible.includes('Direction');
    }

    if (role === ROLES.CHEF_DEPARTEMENT) {
      return alert.cible.includes('Enseignant') || alert.cible.includes('Admin');
    }

    return false;
  });
};
