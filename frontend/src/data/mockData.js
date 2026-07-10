// ===================================================
// SHARED MOCK DATA — FSB EduCRM
// ===================================================

export const TEACHERS = [
  { id: 't1', nom: 'Bejaoui', prenom: 'Yosr', grade: 'Maître de conférences', departement: 'Informatique', email: 'yosr.bejaoui@fsb.edu.tn', modules: ['Développement Web Avancé', 'Projet intégré'] },
  { id: 't2', nom: 'Ben Ali', prenom: 'Karim', grade: 'Maître de conférences', departement: 'Informatique', email: 'karim.benali@fsb.edu.tn', modules: ['Algorithmique 2', 'Réseaux Informatiques'] },
  { id: 't3', nom: 'Mansouri', prenom: 'Hichem', grade: 'Professeur', departement: 'Informatique', email: 'hichem.mansouri@fsb.edu.tn', modules: ['Bases de Données Avancées', 'Conception Systèmes'] },
  { id: 't4', nom: 'Gharbi', prenom: 'Nadia', grade: 'Maître assistante', departement: 'Informatique', email: 'nadia.gharbi@fsb.edu.tn', modules: ["Systèmes d'exploitation"] },
  { id: 't5', nom: 'Trabelsi', prenom: 'Salma', grade: 'Maître assistante', departement: 'Informatique', email: 'salma.trabelsi@fsb.edu.tn', modules: ['Génie Logiciel', 'Conception Systèmes'] },
  { id: 't6', nom: 'Trabelsi', prenom: 'Ahmed', grade: 'Professeur', departement: 'Sciences', email: 'ahmed.trabelsi@fsb.edu.tn', modules: ["Mathématiques de l'ingénieur", 'Analyse Numérique'] },
  { id: 't7', nom: 'Youssef', prenom: 'Maher', grade: 'Maître de conférences', departement: 'Sciences', email: 'maher.youssef@fsb.edu.tn', modules: ['Physique Quantique'] },
  { id: 't8', nom: 'Jlassi', prenom: 'Rim', grade: 'Assistante', departement: 'Langues', email: 'rim.jlassi@fsb.edu.tn', modules: ['Anglais Technique'] },
];

export const MOCK_STUDENTS = [
  // GL-31
  { id: '1',  name: 'Yassine Ben Ali',      email: 'yassine.benali@fsb.edu.tn',       phone: '+216 98 123 456', cin: '12345678', group: 'GL-31', departement: 'Informatique', specialite: 'GL', niveau: 'L3', year: '2025-2026', status: 'Actif',    grade: '15.4' },
  { id: '2',  name: 'Mohamed Hammami',   email: 'med.hammami@fsb.edu.tn',         phone: '+216 97 234 567', cin: '23456789', group: 'GL-31', departement: 'Informatique', specialite: 'GL', niveau: 'L3', year: '2025-2026', status: 'Actif',    grade: '13.8' },
  { id: '3',  name: 'Rami Trabelsi',   email: 'rami.trabelsi@fsb.edu.tn',     phone: '+216 96 345 678', cin: '34567890', group: 'GL-31', departement: 'Informatique', specialite: 'GL', niveau: 'L3', year: '2025-2026', status: 'À risque', grade: '9.5'  },
  { id: '4',  name: 'Leila Hammami',     email: 'leila.hammami@fsb.edu.tn',       phone: '+216 95 456 789', cin: '45678901', group: 'GL-31', departement: 'Informatique', specialite: 'GL', niveau: 'L3', year: '2025-2026', status: 'Actif',    grade: '16.2' },
  { id: '5',  name: 'Sarra Ben Amor',    email: 'sarra.benamor@fsb.edu.tn',       phone: '+216 94 567 890', cin: '56789012', group: 'GL-31', departement: 'Informatique', specialite: 'GL', niveau: 'L3', year: '2025-2026', status: 'Actif',    grade: '14.7' },
  // GL-32
  { id: '6',  name: 'Omar Jebali',       email: 'omar.jebali@fsb.edu.tn',         phone: '+216 99 111 222', cin: '66666661', group: 'GL-32', departement: 'Informatique', specialite: 'GL', niveau: 'L3', year: '2025-2026', status: 'Actif',    grade: '12.0' },
  { id: '7',  name: 'Ines Ferchichi',    email: 'ines.ferchichi@fsb.edu.tn',      phone: '+216 99 333 444', cin: '77777772', group: 'GL-32', departement: 'Informatique', specialite: 'GL', niveau: 'L3', year: '2025-2026', status: 'Actif',    grade: '17.1' },
  { id: '8',  name: 'Yasmine Ferchichi', email: 'yasmine.ferchichi@fsb.edu.tn',   phone: '+216 99 555 666', cin: '88888883', group: 'GL-32', departement: 'Informatique', specialite: 'GL', niveau: 'L3', year: '2025-2026', status: 'À risque', grade: '8.3'  },
  // RT-21
  { id: '9',  name: 'Amina Gharbi',        email: 'amina.gharbi@fsb.edu.tn',          phone: '+216 99 777 888', cin: '99999994', group: 'RT-21', departement: 'Informatique', specialite: 'RT', niveau: 'L2', year: '2025-2026', status: 'Actif',    grade: '16.2' },
  { id: '10', name: 'Yassine Mejri',     email: 'yassine.mejri@fsb.edu.tn',       phone: '+216 99 000 111', cin: '11111115', group: 'RT-21', departement: 'Informatique', specialite: 'RT', niveau: 'L2', year: '2025-2026', status: 'Actif',    grade: '11.5' },
  // CI1
  { id: '11', name: 'Amira Tlili',       email: 'amira.tlili@fsb.edu.tn',         phone: '+216 22 100 200', cin: '21212121', group: 'CI1',   departement: 'Sciences',      specialite: 'CI', niveau: 'L1', year: '2025-2026', status: 'Actif',    grade: '13.2' },
  { id: '12', name: 'Bilel Saidi',       email: 'bilel.saidi@fsb.edu.tn',         phone: '+216 22 300 400', cin: '31313131', group: 'CI1',   departement: 'Sciences',      specialite: 'CI', niveau: 'L1', year: '2025-2026', status: 'Actif',    grade: '15.8' },
  { id: '13', name: 'Cyrine Nasri',      email: 'cyrine.nasri@fsb.edu.tn',        phone: '+216 22 500 600', cin: '41414141', group: 'CI1',   departement: 'Sciences',      specialite: 'CI', niveau: 'L1', year: '2025-2026', status: 'Actif',    grade: '18.0' },
  { id: '14', name: 'Dali Ben Youssef',  email: 'dali.benyoussef@fsb.edu.tn',     phone: '+216 22 700 800', cin: '51515151', group: 'CI1',   departement: 'Sciences',      specialite: 'CI', niveau: 'L1', year: '2025-2026', status: 'À risque', grade: '7.9'  },
  { id: '15', name: 'Emna Chaabene',     email: 'emna.chaabene@fsb.edu.tn',       phone: '+216 22 900 010', cin: '61616161', group: 'CI1',   departement: 'Sciences',      specialite: 'CI', niveau: 'L1', year: '2025-2026', status: 'Actif',    grade: '14.1' },
];

export const MOCK_NOTES = {
  // GL-31 student
  '1': [
    { matiere: 'Développement Web Avancé', cc: 14, tp: 16, examen: 15.5, moyenne: 15.2, credits: 6, semestre: 'S2' },
    { matiere: 'Algorithmique 2',          cc: 13, tp: 15, examen: 16.0, moyenne: 15.0, credits: 4, semestre: 'S2' },
    { matiere: 'Bases de Données',         cc: 16, tp: null, examen: 15.0, moyenne: 15.4, credits: 6, semestre: 'S2' },
    { matiere: 'Génie Logiciel',           cc: 15, tp: 14, examen: 16.0, moyenne: 15.5, credits: 4, semestre: 'S2' },
    { matiere: 'Réseaux Informatiques',    cc: 12, tp: 16, examen: 15.0, moyenne: 14.6, credits: 4, semestre: 'S2' },
    { matiere: 'Programmation Orientée Objet', cc: 14, tp: 13, examen: 14.5, moyenne: 14.0, credits: 6, semestre: 'S1' },
    { matiere: 'Structures de Données',       cc: 12, tp: 14, examen: 13.0, moyenne: 13.2, credits: 4, semestre: 'S1' },
    { matiere: 'Systèmes d\'Exploitation',     cc: 11, tp: 12, examen: 12.5, moyenne: 12.1, credits: 4, semestre: 'S1' },
  ],
  '3': [
    { matiere: 'Développement Web Avancé', cc: 8,  tp: 10, examen: 9.5,  moyenne: 9.2,  credits: 6, semestre: 'S2' },
    { matiere: 'Algorithmique 2',          cc: 9,  tp: 11, examen: 8.0,  moyenne: 9.0,  credits: 4, semestre: 'S2' },
    { matiere: 'Bases de Données',         cc: 10, tp: null, examen: 9.5, moyenne: 9.7,  credits: 6, semestre: 'S2' },
    { matiere: 'Génie Logiciel',           cc: 8,  tp: 9,  examen: 10.0, moyenne: 9.2,  credits: 4, semestre: 'S2' },
    { matiere: 'Réseaux Informatiques',    cc: 7,  tp: 12, examen: 9.5,  moyenne: 9.5,  credits: 4, semestre: 'S2' },
  ],
  // CI1 student
  '11': [
    { matiere: "Mathématiques de l'ingénieur", cc: 12, tp: null, examen: 14.0, moyenne: 13.2, credits: 6, semestre: 'S2' },
    { matiere: 'Physique Quantique',            cc: 13, tp: 14, examen: 13.0, moyenne: 13.3, credits: 4, semestre: 'S2' },
    { matiere: 'Programmation C++',             cc: 11, tp: 15, examen: 12.0, moyenne: 12.7, credits: 6, semestre: 'S2' },
    { matiere: 'Anglais Technique',             cc: 15, tp: null, examen: 14.0, moyenne: 14.4, credits: 2, semestre: 'S2' },
  ],
};

export const MOCK_ABSENCES = {
  '1': [
    { date: '2026-03-10', matiere: 'Algorithmique 2', type: 'TD', justifie: true,  motif: 'Maladie' },
    { date: '2026-04-02', matiere: 'Réseaux Informatiques', type: 'TP', justifie: false, motif: null },
  ],
  '3': [
    { date: '2026-02-28', matiere: 'Développement Web Avancé', type: 'Cours', justifie: false, motif: null },
    { date: '2026-03-05', matiere: 'Algorithmique 2', type: 'TD', justifie: false, motif: null },
    { date: '2026-03-12', matiere: 'Bases de Données', type: 'Cours', justifie: true, motif: 'Convocation administrative' },
    { date: '2026-04-01', matiere: 'Réseaux Informatiques', type: 'TP', justifie: false, motif: null },
    { date: '2026-04-15', matiere: 'Génie Logiciel', type: 'Cours', justifie: false, motif: null },
  ],
  '11': [
    { date: '2026-03-18', matiere: 'Physique Quantique', type: 'TP', justifie: true, motif: 'Famille' },
  ],
};

// Salles fixes du campus — référence pour l'emploi du temps (pas de CRUD quotidien)
export const FSB_CAMPUS_ROOMS = [
  { id: 'r1', name: 'Amphi A', type: 'Amphithéâtre', capacity: 200 },
  { id: 'r2', name: 'Amphi B', type: 'Amphithéâtre', capacity: 150 },
  { id: 'r3', name: 'Labo Info 1', type: 'Laboratoire', capacity: 30 },
  { id: 'r4', name: 'Labo Info 2', type: 'Laboratoire', capacity: 30 },
  { id: 'r5', name: 'Salle TD 101', type: 'Salle TD', capacity: 40 },
  { id: 'r6', name: 'Salle TD 102', type: 'Salle TD', capacity: 40 },
];

export const COURSE_ASSIGNMENTS = [
  {
    id: 'c1',
    matiere: 'Developpement Web Avance',
    teacherId: 't1',
    group: 'GL-31',
    semester: 'S2',
    weeklyHours: 4,
    totalHours: 56,
    type: 'Cours/TP',
  },
  {
    id: 'c2',
    matiere: 'Algorithmique 2',
    teacherId: 't2',
    group: 'GL-31',
    semester: 'S2',
    weeklyHours: 3,
    totalHours: 42,
    type: 'Cours/TD',
  },
  {
    id: 'c3',
    matiere: 'Reseaux Informatiques',
    teacherId: 't2',
    group: 'GL-31',
    semester: 'S2',
    weeklyHours: 3,
    totalHours: 42,
    type: 'Cours/TP',
  },
  {
    id: 'c4',
    matiere: 'Genie Logiciel',
    teacherId: 't5',
    group: 'GL-31',
    semester: 'S2',
    weeklyHours: 3,
    totalHours: 42,
    type: 'Cours/TD',
  },
  {
    id: 'c5',
    matiere: 'Developpement Web Avance',
    teacherId: 't1',
    group: 'GL-32',
    semester: 'S2',
    weeklyHours: 4,
    totalHours: 56,
    type: 'Cours/TP',
  },
  {
    id: 'c6',
    matiere: 'Systemes d exploitation',
    teacherId: 't4',
    group: 'GL-32',
    semester: 'S2',
    weeklyHours: 3,
    totalHours: 42,
    type: 'Cours/TD',
  },
  {
    id: 'c7',
    matiere: "Mathematiques de l'ingenieur",
    teacherId: 't6',
    group: 'CI1',
    semester: 'S2',
    weeklyHours: 4,
    totalHours: 56,
    type: 'Cours/TD',
  },
  {
    id: 'c8',
    matiere: 'Physique Quantique',
    teacherId: 't7',
    group: 'CI1',
    semester: 'S2',
    weeklyHours: 3,
    totalHours: 42,
    type: 'Cours/TP',
  },
];

export const COURSE_SESSIONS = [
  { id: 's1', courseId: 'c1', date: '2026-04-07', start: '08:30', end: '10:30', hours: 2, room: 'Labo Info 1', status: 'Ouverte' },
  { id: 's2', courseId: 'c1', date: '2026-04-09', start: '10:45', end: '12:45', hours: 2, room: 'Labo Info 1', status: 'A saisir' },
  { id: 's3', courseId: 'c2', date: '2026-04-08', start: '08:30', end: '10:00', hours: 1.5, room: 'Salle TD 101', status: 'Validee' },
  { id: 's4', courseId: 'c3', date: '2026-04-10', start: '14:00', end: '16:00', hours: 2, room: 'Labo Info 2', status: 'Validee' },
  { id: 's5', courseId: 'c5', date: '2026-04-07', start: '14:00', end: '16:00', hours: 2, room: 'Labo Info 1', status: 'Ouverte' },
  { id: 's6', courseId: 'c7', date: '2026-04-08', start: '10:45', end: '12:45', hours: 2, room: 'Amphi A', status: 'Validee' },
  { id: 's7', courseId: 'c8', date: '2026-04-09', start: '08:30', end: '10:30', hours: 2, room: 'Labo Physique', status: 'Validee' },
];

export const MOCK_SCHEDULES = COURSE_SESSIONS.map(session => {
  const course = COURSE_ASSIGNMENTS.find(c => c.id === session.courseId);
  return {
    _id: session.id,
    title: course?.matiere || 'Cours Inconnu',
    type: course?.type.includes('Cours') ? 'Cours' : 'TD/TP',
    group: course?.group || 'Inconnu',
    teacherId: course?.teacherId || 'Inconnu',
    startTime: `${session.date}T${session.start}:00Z`,
    endTime: `${session.date}T${session.end}:00Z`,
    room: { name: session.room }
  };
});


export const SESSION_ATTENDANCE = {
  s1: {
    '1': 'present',
    '2': 'absent',
    '3': 'absent',
    '4': 'present',
    '5': 'present',
  },
  s3: {
    '1': 'absent',
    '2': 'present',
    '3': 'absent',
    '4': 'present',
    '5': 'present',
  },
  s4: {
    '1': 'absent',
    '2': 'present',
    '3': 'absent',
    '4': 'present',
    '5': 'present',
  },
  s5: {
    '6': 'present',
    '7': 'present',
    '8': 'absent',
  },
  s6: {
    '11': 'present',
    '12': 'present',
    '13': 'present',
    '14': 'absent',
    '15': 'present',
  },
  s7: {
    '11': 'absent',
    '12': 'present',
    '13': 'present',
    '14': 'absent',
    '15': 'present',
  },
};

export const MOCK_DOCUMENTS = {
  '1': [
    { id: 'd1', nom: "Attestation d'inscription", type: 'Attestation', date: '2025-09-15', statut: 'Disponible' },
    { id: 'd2', nom: 'Relevé de notes S1',         type: 'Relevé',       date: '2026-02-01', statut: 'Disponible' },
    { id: 'd3', nom: 'Convention de stage',         type: 'Stage',        date: null,         statut: 'Non fourni' },
  ],
  '2': [
    { id: 'd10', nom: "Attestation d'inscription", type: 'Attestation', date: '2025-09-15', statut: 'Disponible' },
    { id: 'd11', nom: 'Relevé de notes S1',        type: 'Relevé',       date: null,         statut: 'En attente' },
    { id: 'd12', nom: 'Certificat médical',        type: 'Autre',        date: '2026-04-01', statut: 'En attente' },
  ],
  '3': [
    { id: 'd4', nom: "Attestation d'inscription", type: 'Attestation', date: '2025-09-15', statut: 'Disponible' },
    { id: 'd5', nom: 'Relevé de notes S1',         type: 'Relevé',       date: null,         statut: 'En attente' },
    { id: 'd6', nom: 'Convention de stage',         type: 'Stage',        date: null,         statut: 'Non fourni' },
    { id: 'd7', nom: 'Certificat médical',          type: 'Autre',        date: '2026-03-10', statut: 'Disponible' },
  ],
  '6': [
    { id: 'd13', nom: "Attestation d'inscription", type: 'Attestation', date: '2025-09-15', statut: 'En attente' },
    { id: 'd14', nom: 'Relevé de notes S1',        type: 'Relevé',       date: '2026-02-01', statut: 'Disponible' },
  ],
  '8': [
    { id: 'd15', nom: "Attestation d'inscription", type: 'Attestation', date: null,         statut: 'Non fourni' },
    { id: 'd16', nom: 'Convention de stage',       type: 'Stage',        date: null,         statut: 'Non fourni' },
  ],
  '11': [
    { id: 'd8', nom: "Attestation d'inscription", type: 'Attestation', date: '2025-09-15', statut: 'Disponible' },
    { id: 'd9', nom: 'Relevé de notes S1',         type: 'Relevé',       date: '2026-02-01', statut: 'Disponible' },
  ],
  '14': [
    { id: 'd17', nom: "Attestation d'inscription", type: 'Attestation', date: '2025-09-15', statut: 'Disponible' },
    { id: 'd18', nom: 'Convention de stage',       type: 'Stage',        date: null,         statut: 'Non fourni' },
    { id: 'd19', nom: 'Certificat médical',        type: 'Autre',        date: '2026-05-12', statut: 'En attente' },
  ],
};

export const MOCK_ALERTS = [
  { id: 'a1', type: 'danger',  title: 'Étudiant à risque',        message: 'Rami Trabelsi (GL-31) : moyenne 9.5 — 5 absences non justifiées.',         date: '2026-06-17', cible: 'Enseignant / Admin', lu: false },
  { id: 'a2', type: 'danger',  title: 'Étudiant à risque',        message: 'Dali Ben Youssef (CI1) : moyenne 7.9 — convocation recommandée.',             date: '2026-06-17', cible: 'Enseignant / Admin', lu: false },
  { id: 'a3', type: 'warning', title: 'Conflit emploi du temps',  message: 'Chevauchement détecté : Labo Info 1 — Mercredi 10h15.',                        date: '2026-06-16', cible: 'Admin',              lu: true  },
  { id: 'a4', type: 'info',    title: 'Document manquant',        message: "Rami Trabelsi n'a pas fourni sa convention de stage avant le 30 juin.",      date: '2026-06-15', cible: 'Admin',              lu: true  },
  { id: 'a5', type: 'info',    title: 'Session de rattrapage',    message: 'Inscriptions au rattrapage ouvertes jusqu\'au 25 juin 2026.',                   date: '2026-06-14', cible: 'Tous',               lu: false },
  { id: 'a6', type: 'success', title: 'Relevés générés',          message: '248 relevés de notes S1 générés et disponibles au téléchargement.',            date: '2026-06-10', cible: 'Admin',              lu: true  },
];

// Helper to get a student by ID
export const getStudentById = (id) => MOCK_STUDENTS.find(s => s.id === String(id));
