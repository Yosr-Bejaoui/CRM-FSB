// ============================================================
// Mock student data — Phase 1
// Mirrors what academic-service (notes + absences) and
// user-service (profile + email) will eventually provide.
// Once Postgres is wired in, this file is replaced by calls to:
//   - academic-service  GET /notes?etudiantId=...
//   - academic-service  GET /absences?etudiantId=...
//   - user-service       GET /users/:id   (for email)
// ============================================================

export const mockStudents = [
  {
    id: 'etu-001',
    nom: 'Ben Salah',
    prenom: 'Yassine',
    email: 'ranimmegri@gmail.com',
    notes: [12, 19, 13, 10],       // /20 scale, matches FR-style grading
    absences: 6,                  // count of unjustified absences this term
  },
  {
    id: 'etu-002',
    nom: 'Trabelsi',
    prenom: 'Imen',
    email: 'imen.trabelsi@example.com',
    notes: [16, 14, 15, 17],
    absences: 1,
  },
  {
    id: 'etu-003',
    nom: 'Gharbi',
    prenom: 'Mehdi',
    email: 'mehdi.gharbi@example.com',
    notes: [7, 6, 9, 5],
    absences: 9,
  },
  {
    id: 'etu-004',
    nom: 'Cherif',
    prenom: 'Salma',
    email: 'salma.cherif@example.com',
    notes: [13, 11, 12, 14],
    absences: 3,
  },
  {
    id: 'etu-005',
    nom: 'Ayari',
    prenom: 'Karim',
    email: 'karim.ayari@example.com',
    notes: [8, 10, 7, 6],
    absences: 7,
  },
];
