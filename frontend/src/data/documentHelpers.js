import { MOCK_STUDENTS, MOCK_DOCUMENTS } from './mockData';

export const DOCUMENT_TYPES = ['Attestation', 'Relevé', 'Stage', 'Autre'];

export const DOCUMENT_TABS = [
  { id: 'pending', label: 'À traiter', statut: 'En attente' },
  { id: 'missing', label: 'Manquants', statut: 'Non fourni' },
  { id: 'validated', label: 'Validés', statut: 'Disponible' },
  { id: 'all', label: 'Tous', statut: null },
];

const TAB_PREDICATES = {
  pending: (d) => d.statut === 'En attente',
  missing: (d) => d.statut === 'Non fourni',
  validated: (d) => d.statut === 'Disponible',
  all: () => true,
};

export function flattenAllDocuments() {
  return MOCK_STUDENTS.flatMap((student) => {
    const docs = MOCK_DOCUMENTS[student.id] ?? [];
    return docs.map((doc) => ({
      ...doc,
      studentId: student.id,
      studentName: student.name,
      group: student.group,
      departement: student.departement,
      cin: student.cin,
    }));
  });
}

export function getDocumentStats() {
  const all = flattenAllDocuments();
  return {
    disponible: all.filter((d) => d.statut === 'Disponible').length,
    enAttente: all.filter((d) => d.statut === 'En attente').length,
    nonFourni: all.filter((d) => d.statut === 'Non fourni').length,
    total: all.length,
  };
}

export function getUniqueGroups() {
  return [...new Set(MOCK_STUDENTS.map((s) => s.group))].sort();
}

export function getUniqueDepartments() {
  return [...new Set(MOCK_STUDENTS.map((s) => s.departement))].sort();
}

export function filterDocuments({
  tab = 'all',
  group = '',
  departement = '',
  type = '',
  search = '',
} = {}) {
  const predicate = TAB_PREDICATES[tab] ?? TAB_PREDICATES.all;
  let items = flattenAllDocuments().filter(predicate);

  if (group) items = items.filter((d) => d.group === group);
  if (departement) items = items.filter((d) => d.departement === departement);
  if (type) items = items.filter((d) => d.type === type);
  if (search) {
    const q = search.toLowerCase();
    items = items.filter(
      (d) =>
        d.nom.toLowerCase().includes(q) ||
        d.studentName.toLowerCase().includes(q) ||
        d.cin.includes(q) ||
        d.group.toLowerCase().includes(q)
    );
  }

  const statusOrder = { 'En attente': 0, 'Non fourni': 1, Disponible: 2 };
  return items.sort(
    (a, b) =>
      (statusOrder[a.statut] ?? 3) - (statusOrder[b.statut] ?? 3) ||
      a.group.localeCompare(b.group) ||
      a.studentName.localeCompare(b.studentName)
  );
}

export function getDocumentsForStudent(studentId) {
  return MOCK_DOCUMENTS[String(studentId)] ?? [];
}

export function getStudentDocumentsByName(prenom, nom) {
  const student = MOCK_STUDENTS.find((s) => s.name === `${prenom} ${nom}`);
  return student ? getDocumentsForStudent(student.id) : [];
}

export function getActionQueue(limit = 5) {
  return filterDocuments({ tab: 'pending' }).slice(0, limit);
}
