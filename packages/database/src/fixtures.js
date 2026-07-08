// Stable IDs aligned with the Postgres schema in prisma/schema.prisma
export const IDS = {
  admin: '00000000-0000-4000-8000-000000000001',
  enseignant: '00000000-0000-4000-8000-000000000002',
  student1: '00000000-0000-4000-8000-000000000010',
  student2: '00000000-0000-4000-8000-000000000011',
  departement: '00000000-0000-4000-8000-000000000050',
  groupe: '00000000-0000-4000-8000-000000000100',
  niveau: '00000000-0000-4000-8000-000000000101',
  cours1: '00000000-0000-4000-8000-000000000200',
  cours2: '00000000-0000-4000-8000-000000000201',
  note1: '00000000-0000-4000-8000-000000000300',
  note2: '00000000-0000-4000-8000-000000000301',
  note3: '00000000-0000-4000-8000-000000000302',
  absence1: '00000000-0000-4000-8000-000000000400',
  absence2: '00000000-0000-4000-8000-000000000401',
  alert1: '00000000-0000-4000-8000-000000000500',
  alert2: '00000000-0000-4000-8000-000000000501',
}

// bcrypt hash for "password123"
export const MOCK_PASSWORD_HASH = '$2b$10$G7G1v2OkgIyd8xfaDkFode3ce9DzPfmVegnoXGBqfbLG3MPwbR/rW'

const now = new Date('2026-01-15T09:00:00.000Z')

const users = [
  {
    id: IDS.admin,
    nom: 'Admin',
    prenom: 'FSB',
    email: 'admin@fsb.tn',
    motDePasse: MOCK_PASSWORD_HASH,
    role: 'admin',
    statut: true,
    telephone: '+216 71 000 001',
    createdAt: now,
    updatedAt: now,
  },
]

const enseignants = [
  {
    id: IDS.enseignant,
    nom: 'Ben Ali',
    prenom: 'Karim',
    email: 'karim.benali@fsb.tn',
    motDePasse: MOCK_PASSWORD_HASH,
    role: 'enseignant',
    grade: 'Maître de conférences',
    departementId: IDS.departement,
    chargeHoraire: 12,
    telephone: '+216 71 000 002',
    isActive: true,
    statut: true,
    createdAt: now,
    updatedAt: now,
  },
]

const students = [
  {
    id: IDS.student1,
    nom: 'Trabelsi',
    prenom: 'Amira',
    email: 'amira.trabelsi@fsb.tn',
    motDePasse: MOCK_PASSWORD_HASH,
    CIN: '12345678',
    role: 'etudiant',
    statut: 'actif',
    telephone: '+216 20 000 010',
    groupeId: IDS.groupe,
    anneeUniversitaire: '2025-2026',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: IDS.student2,
    nom: 'Mansouri',
    prenom: 'Youssef',
    email: 'youssef.mansouri@fsb.tn',
    motDePasse: MOCK_PASSWORD_HASH,
    CIN: '87654321',
    role: 'etudiant',
    statut: 'actif',
    telephone: '+216 20 000 011',
    groupeId: IDS.groupe,
    anneeUniversitaire: '2025-2026',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
]

const cours = [
  {
    id: IDS.cours1,
    intitule: 'Algorithmique avancée',
    type: 'cours',
    dateHeure: new Date('2026-02-10T08:30:00.000Z'),
    duree: 90,
    credits: 3,
    enseignantId: IDS.enseignant,
    groupeId: IDS.groupe,
    niveauId: IDS.niveau,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: IDS.cours2,
    intitule: 'Base de données',
    type: 'TD',
    dateHeure: new Date('2026-02-12T10:00:00.000Z'),
    duree: 60,
    credits: 2,
    enseignantId: IDS.enseignant,
    groupeId: IDS.groupe,
    niveauId: IDS.niveau,
    createdAt: now,
    updatedAt: now,
  },
]

const notes = [
  {
    id: IDS.note1,
    etudiantId: IDS.student1,
    coursId: IDS.cours1,
    valeur: 14.5,
    session: 'ordinaire',
    semestre: 1,
    anneeUniversitaire: '2025-2026',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: IDS.note2,
    etudiantId: IDS.student1,
    coursId: IDS.cours2,
    valeur: 12,
    session: 'ordinaire',
    semestre: 1,
    anneeUniversitaire: '2025-2026',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: IDS.note3,
    etudiantId: IDS.student2,
    coursId: IDS.cours1,
    valeur: 8.5,
    session: 'ordinaire',
    semestre: 1,
    anneeUniversitaire: '2025-2026',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
]

const absences = [
  {
    id: IDS.absence1,
    etudiantId: IDS.student2,
    coursId: IDS.cours1,
    date: new Date('2026-02-10T08:30:00.000Z'),
    justifiee: false,
    type: 'non justifiée',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: IDS.absence2,
    etudiantId: IDS.student2,
    coursId: IDS.cours2,
    date: new Date('2026-02-12T10:00:00.000Z'),
    justifiee: true,
    type: 'justifiée',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
]

const alerts = [
  {
    id: IDS.alert1,
    titre: 'Rattrapage algorithmique',
    contenu: 'La séance de rattrapage aura lieu le 20 février en salle B12.',
    enseignantId: IDS.enseignant,
    groupeId: IDS.groupe,
    type: 'annonce',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: IDS.alert2,
    titre: 'Remise des projets',
    contenu: 'Les projets de base de données sont à déposer avant vendredi.',
    enseignantId: IDS.enseignant,
    groupeId: IDS.groupe,
    type: 'notification',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  },
]

export const fixtures = {
  user: users,
  enseignant: enseignants,
  student: students,
  cours,
  note: notes,
  absence: absences,
  alert: alerts,
}

export const MOCK_CREDENTIALS = {
  admin: { email: 'admin@fsb.tn', password: 'password123' },
  enseignant: { email: 'karim.benali@fsb.tn', password: 'password123' },
  student: { email: 'amira.trabelsi@fsb.tn', password: 'password123' },
}

export function getServiceFixtures(service) {
  switch (service) {
    case 'auth':
      return {
        user: fixtures.user.map(({ nom, prenom, telephone, statut, createdAt, updatedAt, ...rest }) => rest),
      }
    case 'user':
      return {
        user: structuredClone(fixtures.user),
        student: structuredClone(fixtures.student),
        enseignant: structuredClone(fixtures.enseignant),
      }
    case 'academic':
      return {
        cours: structuredClone(fixtures.cours),
        note: structuredClone(fixtures.note),
        absence: structuredClone(fixtures.absence),
      }
    case 'notification':
      return {
        alert: structuredClone(fixtures.alert),
      }
    default:
      throw new Error(`Unknown mock service: ${service}`)
  }
}
