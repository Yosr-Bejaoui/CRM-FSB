export const ROLES = {
  ETUDIANT: 'ETUDIANT',
  ENSEIGNANT: 'ENSEIGNANT',
  AGENT_ADMINISTRATIF: 'AGENT_ADMINISTRATIF',
  CHEF_DEPARTEMENT: 'CHEF_DEPARTEMENT',
  DIRECTION: 'DIRECTION',
  ADMIN: 'ADMIN',
  CANDIDAT: 'CANDIDAT',
  PARTENAIRE: 'PARTENAIRE',
};

export const ROLE_LABELS = {
  [ROLES.ETUDIANT]: 'Étudiant',
  [ROLES.ENSEIGNANT]: 'Enseignant',
  [ROLES.AGENT_ADMINISTRATIF]: 'Administration',
  [ROLES.CHEF_DEPARTEMENT]: 'Chef de département',
  [ROLES.DIRECTION]: 'Direction',
  [ROLES.ADMIN]: 'Admin système',
  [ROLES.CANDIDAT]: 'Candidat',
  [ROLES.PARTENAIRE]: 'Partenaire',
};

export const PERMISSIONS = {
  [ROLES.ETUDIANT]: [
    'dashboard.view',
    'profile.viewOwn',
    'notes.viewOwn',
    'absences.viewOwn',
    'documents.viewOwn',
    'alerts.viewOwn',
    'assistant.use',
  ],
  [ROLES.CANDIDAT]: [
    'dashboard.view',
    'profile.viewOwn',
  ],
  [ROLES.PARTENAIRE]: [
    'dashboard.view',
    'partner.offers.manage',
    'partner.projects.manage',
    'partner.interventions.manage',
    'partner.sponsorship.manage',
  ],
  [ROLES.ENSEIGNANT]: [
    'dashboard.view',
    'students.listGroups',
    'students.view360',
    'absences.manage',
    'notes.manage',
    'alerts.view',
    'planning.view',
  ],
  [ROLES.AGENT_ADMINISTRATIF]: [
    'dashboard.view',
    'students.list',
    'students.create',
    'students.edit',
    'students.view360',
    'students.search',
    'absences.view',
    'notes.view',
    'documents.manage',
    'alerts.view',
    'candidates.manage',
  ],
  [ROLES.CHEF_DEPARTEMENT]: [
    'dashboard.view',
    'students.listDepartment',
    'students.view360',
    'students.search',
    'absences.view',
    'notes.view',
    'analytics.department',
    'alerts.view',
  ],
  [ROLES.DIRECTION]: [
    'dashboard.view',
    'students.list',
    'students.view360',
    'analytics.direction',
    'absences.view',
    'notes.view',
    'alerts.view',
  ],
  [ROLES.ADMIN]: [
    'dashboard.view',
    'students.list',
    'students.create',
    'students.edit',
    'students.delete',
    'students.view360',
    'students.search',
    'absences.view',
    'absences.manage',
    'notes.view',
    'notes.manage',
    'documents.manage',
    'alerts.view',
    'analytics.direction',
    'users.manage',
    'candidates.manage',
  ],
};


export const MOCK_USERS = {
  [ROLES.ETUDIANT]: {
    id: '1',
    nom: 'Dupont',
    prenom: 'Alice',
    email: 'alice.dupont@fsb.edu.tn',
    role: ROLES.ETUDIANT,
    departement: 'Informatique',
    specialite: 'GL',
    niveau: 'L3',
    groupe: 'GL-31',
    anneeUniversitaire: '2025-2026',
    CIN: '12345678',
  },
  [ROLES.ENSEIGNANT]: {
    id: '2',
    nom: 'Ben Ali',
    prenom: 'Karim',
    email: 'karim.benali@fsb.edu.tn',
    role: ROLES.ENSEIGNANT,
    departement: 'Informatique',
    grade: 'Maître de conférences',
    modules: ['Base de données', 'Java avancé'],
  },
  [ROLES.AGENT_ADMINISTRATIF]: {
    id: '3',
    nom: 'Trabelsi',
    prenom: 'Salma',
    email: 'salma.trabelsi@fsb.edu.tn',
    role: ROLES.AGENT_ADMINISTRATIF,
    departement: 'Scolarité',
  },
  [ROLES.CHEF_DEPARTEMENT]: {
    id: '4',
    nom: 'Mansouri',
    prenom: 'Hichem',
    email: 'hichem.mansouri@fsb.edu.tn',
    role: ROLES.CHEF_DEPARTEMENT,
    departement: 'Informatique',
  },
  [ROLES.DIRECTION]: {
    id: '5',
    nom: 'Gharbi',
    prenom: 'Nadia',
    email: 'nadia.gharbi@fsb.edu.tn',
    role: ROLES.DIRECTION,
  },
  [ROLES.ADMIN]: {
    id: '6',
    nom: 'Système',
    prenom: 'Admin',
    email: 'admin@fsb.edu.tn',
    role: ROLES.ADMIN,
  },
  [ROLES.CANDIDAT]: {
    id: '7',
    nom: 'Ben Salah',
    prenom: 'Ahmed',
    email: 'ahmed.bensalah@gmail.com',
    role: ROLES.CANDIDAT,
  },
  [ROLES.PARTENAIRE]: {
    id: '8',
    nom: 'TechCorp',
    prenom: 'Contact',
    email: 'contact@techcorp.com',
    role: ROLES.PARTENAIRE,
  },
};

export const can = (role, permission) => PERMISSIONS[role]?.includes(permission) ?? false;

export const getNavForRole = (role) => {
  const nav = {
    [ROLES.ETUDIANT]: {
      main: [
        { name: 'Tableau de bord', path: '/', permission: 'dashboard.view' },
        { name: 'Mon dossier', path: '/mon-dossier', permission: 'profile.viewOwn' },
        { name: 'Mes notes', path: '/notes', permission: 'notes.viewOwn' },
        { name: 'Mes absences', path: '/absences', permission: 'absences.viewOwn' },
      ],
      secondary: [
        { name: 'Documents', path: '/documents', permission: 'documents.viewOwn' },
        { name: 'Notifications', path: '/alerts', permission: 'alerts.viewOwn' },
        { name: 'Assistant IA', path: '/assistant', permission: 'assistant.use' },
      ],
    },
    [ROLES.CANDIDAT]: {
      main: [
        { name: 'Candidature', path: '/', permission: 'dashboard.view' },
      ],
      secondary: [
        { name: 'Mon profil', path: '/mon-dossier', permission: 'profile.viewOwn' },
      ],
    },
    [ROLES.PARTENAIRE]: {
      main: [
        { name: 'Tableau de bord', path: '/', permission: 'dashboard.view' },
        { name: 'Offres & Stages', path: '/partner/offers', permission: 'partner.offers.manage' },
        { name: 'Projets Tutorés', path: '/partner/projects', permission: 'partner.projects.manage' },
      ],
      secondary: [
        { name: 'Interventions', path: '/partner/interventions', permission: 'partner.interventions.manage' },
        { name: 'Mécénat', path: '/partner/sponsorship', permission: 'partner.sponsorship.manage' },
      ],
    },
    [ROLES.ENSEIGNANT]: {
      main: [
        { name: 'Tableau de bord', path: '/', permission: 'dashboard.view' },
        { name: 'Mes groupes', path: '/students', permission: 'students.listGroups' },
        { name: 'Absences', path: '/absences', permission: 'absences.manage' },
        { name: 'Notes', path: '/notes', permission: 'notes.manage' },
      ],
      secondary: [
        { name: 'Emploi du temps', path: '/planning', permission: 'planning.view' },
        { name: 'Notifications', path: '/alerts', permission: 'alerts.view' },
      ],
    },
    [ROLES.AGENT_ADMINISTRATIF]: {
      main: [
        { name: 'Tableau de bord', path: '/', permission: 'dashboard.view' },
        { name: 'Étudiants', path: '/students', permission: 'students.list' },
        { name: 'Absences', path: '/absences', permission: 'absences.view' },
        { name: 'Notes', path: '/notes', permission: 'notes.view' },
      ],
      secondary: [
        { name: 'Documents', path: '/documents', permission: 'documents.manage' },
        { name: 'Alertes', path: '/alerts', permission: 'alerts.view' },
        { name: 'Candidats', path: '/candidates', permission: 'candidates.manage' },
      ],
    },
    [ROLES.CHEF_DEPARTEMENT]: {
      main: [
        { name: 'Tableau de bord', path: '/', permission: 'dashboard.view' },
        { name: 'Étudiants', path: '/students', permission: 'students.listDepartment' },
        { name: 'Statistiques', path: '/analytics', permission: 'analytics.department' },
        { name: 'Absences', path: '/absences', permission: 'absences.view' },
      ],
      secondary: [
        { name: 'Notes', path: '/notes', permission: 'notes.view' },
        { name: 'Alertes IA', path: '/alerts', permission: 'alerts.view' },
      ],
    },
    [ROLES.DIRECTION]: {
      main: [
        { name: 'Tableau de bord', path: '/', permission: 'dashboard.view' },
        { name: 'Analytics', path: '/analytics', permission: 'analytics.direction' },
        { name: 'Étudiants à risque', path: '/students', permission: 'students.list' },
        { name: 'Absences', path: '/absences', permission: 'absences.view' },
      ],
      secondary: [
        { name: 'Notes', path: '/notes', permission: 'notes.view' },
        { name: 'Alertes', path: '/alerts', permission: 'alerts.view' },
      ],
    },
    [ROLES.ADMIN]: {
      main: [
        { name: 'Tableau de bord', path: '/', permission: 'dashboard.view' },
        { name: 'Étudiants', path: '/students', permission: 'students.list' },
        { name: 'Utilisateurs', path: '/users', permission: 'users.manage' },
        { name: 'Absences', path: '/absences', permission: 'absences.view' },
      ],
      secondary: [
        { name: 'Documents', path: '/documents', permission: 'documents.manage' },
        { name: 'Notes', path: '/notes', permission: 'notes.view' },
        { name: 'Alertes', path: '/alerts', permission: 'alerts.view' },
        { name: 'Assistant IA', path: '/assistant', permission: 'assistant.use' },
        { name: 'Candidats', path: '/candidates', permission: 'candidates.manage' },
      ],
    },
  };

  return nav[role] ?? nav[ROLES.ETUDIANT];
};

export const ROUTE_LABELS = {
  '/': 'Tableau de bord',
  '/mon-dossier': 'Mon dossier',
  '/students': 'Étudiants',
  '/students/:id': 'Dossier étudiant',
  '/absences': 'Absences',
  '/notes': 'Notes',
  '/documents': 'Documents',
  '/alerts': 'Alertes',
  '/analytics': 'Analytics',
  '/planning': 'Emploi du temps',
  '/assistant': 'Assistant IA',
  '/users': 'Utilisateurs',
  '/candidates': 'Candidats',
  '/partner/offers': 'Offres',
  '/partner/projects': 'Projets Tutorés',
  '/partner/interventions': 'Interventions & Jurys',
  '/partner/sponsorship': 'Mécénat & Sponsoring',
};
