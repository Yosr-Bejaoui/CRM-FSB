import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

const MONGODB_URI = process.env.MONGODB_URI;

const DEPS = ['Informatique', 'Mathematiques', 'Physique', 'Electronique'];
const NIVEAUX = ['Licence 1', 'Licence 2', 'Licence 3', 'Master 1', 'Master 2'];
const GROUPES = ['L1 Info G1', 'L1 Info G2', 'L2 Info G1', 'L2 Info G2', 'L3 Info G1', 'L3 Info G2', 'M1 Info', 'M2 Info'];

const ENSEIGNANTS = [
  { nom: 'Ben Ali', prenom: 'Karim', email: 'karim.benali@fsb.tn', telephone: '216 98 123 456', grade: 'Professeur', dep: 'Informatique' },
  { nom: 'Mansouri', prenom: 'Hichem', email: 'hichem.mansouri@fsb.tn', telephone: '216 99 234 567', grade: 'Maitre Assistant', dep: 'Mathematiques' },
  { nom: 'Gharbi', prenom: 'Nadia', email: 'nadia.gharbi@fsb.tn', telephone: '216 97 345 678', grade: 'Maitre Conferencier', dep: 'Physique' },
  { nom: 'Trabelsi', prenom: 'Ahmed', email: 'ahmed.trabelsi@fsb.tn', telephone: '216 96 456 789', grade: 'Assistant', dep: 'Electronique' },
  { nom: 'Chaabane', prenom: 'Leila', email: 'leila.chaabane@fsb.tn', telephone: '216 95 567 890', grade: 'Professeur', dep: 'Informatique' },
];

const NIVEAU_LABELS = ['L1', 'L2', 'L3', 'M1', 'M2'];
const STATUT_CANDIDATURE = ['NOUVEAU', 'INCOMPLET', 'EN_ETUDE', 'ACCEPTE', 'REFUSE'];

const ETUDIANTS = [
  { CIN: '12345678', nom: 'Trabelsi', prenom: 'Amira', email: 'amira.trabelsi@fsb.tn', telephone: '216 55 111 222', spec: 'GL', niv: 0, grp: 0, moy: 14.2, abs: 3, cred: 24, statut: 'actif' },
  { CIN: '23456789', nom: 'Mansouri', prenom: 'Youssef', email: 'youssef.mansouri@fsb.tn', telephone: '216 55 222 333', spec: 'AI', niv: 1, grp: 2, moy: 16.8, abs: 1, cred: 48, statut: 'actif' },
  { CIN: '34567890', nom: 'Ben Salah', prenom: 'Ahmed', email: 'ahmed.bensalah@gmail.com', telephone: '216 55 333 444', spec: 'Data', niv: 2, grp: 4, moy: 9.5, abs: 8, cred: 68, statut: 'a_risque' },
  { CIN: '45678901', nom: 'Khelifi', prenom: 'Fatma', email: 'fatma.khelifi@fsb.tn', telephone: '216 55 444 555', spec: 'GL', niv: 0, grp: 1, moy: 15.1, abs: 2, cred: 22, statut: 'actif' },
  { CIN: '56789012', nom: 'Bouazizi', prenom: 'Mohamed', email: 'mohamed.bouazizi@fsb.tn', telephone: '216 55 555 666', spec: 'Securite', niv: 1, grp: 3, moy: 7.8, abs: 12, cred: 42, statut: 'a_risque' },
  { CIN: '67890123', nom: 'Jaziri', prenom: 'Ines', email: 'ines.jaziri@fsb.tn', telephone: '216 55 666 777', spec: 'Reseaux', niv: 2, grp: 5, moy: 13.6, abs: 4, cred: 72, statut: 'actif' },
  { CIN: '78901234', nom: 'Hamdi', prenom: 'Omar', email: 'omar.hamdi@fsb.tn', telephone: '216 55 777 888', spec: 'AI', niv: 0, grp: 0, moy: 11.2, abs: 6, cred: 20, statut: 'actif' },
  { CIN: '89012345', nom: 'Boujee', prenom: 'Sarra', email: 'sarra.boujee@fsb.tn', telephone: '216 55 888 999', spec: 'GL', niv: 1, grp: 2, moy: 17.4, abs: 0, cred: 50, statut: 'actif' },
  { CIN: '90123456', nom: 'Nasri', prenom: 'Yassine', email: 'yassine.nasri@fsb.tn', telephone: '216 55 999 000', spec: 'Data', niv: 0, grp: 1, moy: 12.9, abs: 5, cred: 18, statut: 'actif' },
  { CIN: '01234567', nom: 'Saadi', prenom: 'Rim', email: 'rim.saadi@fsb.tn', telephone: '216 55 000 111', spec: 'Securite', niv: 2, grp: 4, moy: 14.7, abs: 2, cred: 70, statut: 'actif' },
  { CIN: '11223344', nom: 'Brahmi', prenom: 'Yasmine', email: 'yasmine.brahmi@fsb.tn', telephone: '216 56 111 222', spec: 'GL', niv: 3, grp: 6, moy: 15.8, abs: 1, cred: 96, statut: 'actif' },
  { CIN: '22334455', nom: 'Ferchichi', prenom: 'Ali', email: 'ali.ferchichi@fsb.tn', telephone: '216 56 222 333', spec: 'AI', niv: 4, grp: 7, moy: 16.2, abs: 0, cred: 120, statut: 'actif' },
  { CIN: '33445566', nom: 'Mejri', prenom: 'Houda', email: 'houda.mejri@fsb.tn', telephone: '216 56 333 444', spec: 'Reseaux', niv: 1, grp: 3, moy: 6.3, abs: 15, cred: 38, statut: 'suspendu' },
  { CIN: '44556677', nom: 'Sassi', prenom: 'Wassim', email: 'wassim.sassi@fsb.tn', telephone: '216 56 444 555', spec: 'Data', niv: 2, grp: 5, moy: 13.1, abs: 3, cred: 66, statut: 'actif' },
  { CIN: '55667788', nom: 'Bennour', prenom: 'Selma', email: 'selma.bennour@fsb.tn', telephone: '216 56 555 666', spec: 'GL', niv: 0, grp: 0, moy: 10.4, abs: 7, cred: 16, statut: 'a_risque' },
  { CIN: '66778899', nom: 'Tlili', prenom: 'Mehdi', email: 'mehdi.tlili@fsb.tn', telephone: '216 56 666 777', spec: 'Securite', niv: 3, grp: 6, moy: 14.9, abs: 2, cred: 94, statut: 'actif' },
  { CIN: '77889900', nom: 'Cherni', prenom: 'Asma', email: 'asma.cherni@fsb.tn', telephone: '216 56 777 888', spec: 'AI', niv: 1, grp: 2, moy: 15.5, abs: 1, cred: 46, statut: 'actif' },
  { CIN: '88990011', nom: 'Guedri', prenom: 'Rami', email: 'rami.guedri@fsb.tn', telephone: '216 56 888 999', spec: 'Reseaux', niv: 4, grp: 7, moy: 17.1, abs: 0, cred: 124, statut: 'actif' },
  { CIN: '99001122', nom: 'Zouari', prenom: 'Nour', email: 'nour.zouari@fsb.tn', telephone: '216 56 999 000', spec: 'Data', niv: 0, grp: 1, moy: 8.9, abs: 10, cred: 14, statut: 'a_risque' },
  { CIN: '00112233', nom: 'Barkallah', prenom: 'Skander', email: 'skander.barkallah@fsb.tn', telephone: '216 56 000 111', spec: 'GL', niv: 3, grp: 6, moy: 13.8, abs: 4, cred: 88, statut: 'actif' },
];

const COURS_LIST = [
  { intitule: 'Algorithmique et Structures de Donnees', type: 'Cours', duree: 60, credits: 3, grpIdx: 0, nivIdx: 0 },
  { intitule: 'Bases de Donnees', type: 'Cours', duree: 54, credits: 3, grpIdx: 2, nivIdx: 1 },
  { intitule: 'Programmation Web', type: 'TP', duree: 45, credits: 2, grpIdx: 4, nivIdx: 2 },
  { intitule: 'Reseaux Informatiques', type: 'Cours', duree: 42, credits: 2, grpIdx: 5, nivIdx: 2 },
  { intitule: 'Intelligence Artificielle', type: 'Cours', duree: 56, credits: 3, grpIdx: 6, nivIdx: 3 },
  { intitule: 'Genie Logiciel', type: 'TP', duree: 48, credits: 2, grpIdx: 6, nivIdx: 3 },
  { intitule: "Systemes d'Exploitation", type: 'Cours', duree: 44, credits: 2, grpIdx: 7, nivIdx: 4 },
  { intitule: 'Mathematiques Discretes', type: 'Cours', duree: 40, credits: 2, grpIdx: 0, nivIdx: 0 },
  { intitule: 'Physique Quantique', type: 'Cours', duree: 50, credits: 3, grpIdx: 1, nivIdx: 0 },
  { intitule: 'Electronique Numerique', type: 'TP', duree: 36, credits: 2, grpIdx: 3, nivIdx: 1 },
];

const PARTENAIRES = [
  { nom: 'TechCorp Tunisia', secteur: 'Technologie', email: 'contact@techcorp.com', telephone: '216 71 100 200', adresse: 'Les Berges du Lac, Tunis', type: 'ENTREPRISE' },
  { nom: 'Digital Solutions', secteur: 'Informatique', email: 'info@digitalsolutions.tn', telephone: '216 71 300 400', adresse: 'Centre Urbain Nord, Tunis', type: 'ENTREPRISE' },
  { nom: 'InnoSoft', secteur: 'Software', email: 'hello@innosoft.tn', telephone: '216 72 500 600', adresse: 'Sfax Technopole, Sfax', type: 'ENTREPRISE' },
  { nom: 'Laboratoire LAMSIN', secteur: 'Recherche', email: 'lamsin@ensi.rnu.tn', telephone: '216 71 871 000', adresse: 'ENSI, Ariana', type: 'LABORATOIRE' },
  { nom: 'Association FSBI', secteur: 'Education', email: 'contact@fsbi.tn', telephone: '216 71 234 567', adresse: 'Campus Universitaire, Ariana', type: 'ASSOCIATION' },
];

function pickRandom(arr, count) {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function oid() {
  return new mongoose.Types.ObjectId();
}

async function seed() {
  console.log('Connecting to MongoDB Atlas...');
  await mongoose.connect(MONGODB_URI);
  console.log('Connected.\n');

  const db = mongoose.connection.db;

  console.log('Seeding Departement...');
  await db.collection('Departement').deleteMany({});
  const depDocs = DEPS.map((nom) => ({ _id: oid(), nom, createdAt: new Date(), updatedAt: new Date() }));
  await db.collection('Departement').insertMany(depDocs);
  const depIds = depDocs.map(d => d._id.toHexString());

  console.log('Seeding Niveau...');
  await db.collection('Niveau').deleteMany({});
  const nivDocs = NIVEAUX.map((nom) => ({ _id: oid(), nom, createdAt: new Date(), updatedAt: new Date() }));
  await db.collection('Niveau').insertMany(nivDocs);
  const nivIds = nivDocs.map(n => n._id.toHexString());

  console.log('Seeding Groupe...');
  await db.collection('Groupe').deleteMany({});
  const grpDocs = GROUPES.map((nom, i) => ({
    _id: oid(), nom, niveauId: nivIds[i % nivIds.length], createdAt: new Date(), updatedAt: new Date(),
  }));
  await db.collection('Groupe').insertMany(grpDocs);
  const grpIds = grpDocs.map(g => g._id.toHexString());

  console.log('Seeding Enseignant...');
  await db.collection('Enseignant').deleteMany({});
  const ensDocs = ENSEIGNANTS.map((e, i) => ({
    _id: oid(), nom: e.nom, prenom: e.prenom, email: e.email, telephone: e.telephone,
    role: 'ENSEIGNANT', grade: e.grade,
    departementId: depIds.find((_, di) => depDocs[di].nom === e.dep) || depIds[i % depIds.length],
    chargeHoraire: 120 + i * 10, isActive: true, statut: true, createdAt: new Date(), updatedAt: new Date(),
  }));
  await db.collection('Enseignant').insertMany(ensDocs);
  const ensIds = ensDocs.map(e => e._id.toHexString());

  console.log('Seeding Student...');
  await db.collection('Student').deleteMany({});
  const studentDocs = ETUDIANTS.map((e) => ({
    _id: oid(), CIN: e.CIN, nom: e.nom, prenom: e.prenom, email: e.email,
    telephone: e.telephone, role: 'ETUDIANT', statut: e.statut,
    groupeId: grpIds[e.grp], specialite: e.spec, niveau: NIVEAU_LABELS[e.niv],
    anneeUniversitaire: '2025-2026', moyenne: e.moy, absences: e.abs, credits: e.cred,
    isActive: e.statut !== 'suspendu', createdAt: new Date(), updatedAt: new Date(),
  }));
  await db.collection('Student').insertMany(studentDocs);
  const studentIds = studentDocs.map(s => s._id.toHexString());

  console.log('Seeding Cours...');
  await db.collection('Cours').deleteMany({});
  const coursDocs = COURS_LIST.map((c, i) => ({
    _id: oid(), intitule: c.intitule, type: c.type,
    dateHeure: new Date(`2025-09-${15 + i}T08:00:00Z`),
    duree: c.duree, credits: c.credits,
    enseignantId: ensIds[i % ensIds.length],
    groupeId: grpIds[c.grpIdx], niveauId: nivIds[c.nivIdx],
    createdAt: new Date(), updatedAt: new Date(),
  }));
  await db.collection('Cours').insertMany(coursDocs);
  const coursIds = coursDocs.map(c => c._id.toHexString());

  console.log('Seeding Note...');
  await db.collection('Note').deleteMany({});
  const notesDocs = [];
  for (let si = 0; si < ETUDIANTS.length; si++) {
    const e = ETUDIANTS[si];
    const sid = studentIds[si];
    const matchingCours = coursDocs.filter(c => String(c.groupeId) === grpIds[e.grp]);
    for (const c of matchingCours) {
      const valeur = Math.max(2, Math.min(20, e.moy + (Math.random() * 4 - 2)));
      notesDocs.push({
        _id: oid(), etudiantId: sid, coursId: c._id.toHexString(),
        valeur: Math.round(valeur * 10) / 10,
        session: Math.random() > 0.3 ? 'ordinaire' : 'rattrapage',
        semestre: Math.ceil(Math.random() * 2),
        anneeUniversitaire: '2025-2026', isActive: true,
        createdAt: new Date(), updatedAt: new Date(),
      });
    }
  }
  await db.collection('Note').insertMany(notesDocs);

  console.log('Seeding Absence...');
  await db.collection('Absence').deleteMany({});
  const absencesDocs = [];
  for (let si = 0; si < ETUDIANTS.length; si++) {
    const e = ETUDIANTS[si];
    if (e.abs === 0) continue;
    for (let j = 0; j < e.abs; j++) {
      absencesDocs.push({
        _id: oid(), etudiantId: studentIds[si],
        coursId: coursIds[Math.floor(Math.random() * coursIds.length)],
        date: randomDate(new Date('2025-09-01'), new Date('2026-06-30')),
        justifiee: j < Math.floor(e.abs * 0.4),
        type: j % 3 === 0 ? 'retard' : 'absence',
        isActive: true, createdAt: new Date(), updatedAt: new Date(),
      });
    }
  }
  await db.collection('Absence').insertMany(absencesDocs);

  console.log('Seeding Alert...');
  await db.collection('Alert').deleteMany({});
  const alertsDocs = [
    { _id: oid(), titre: 'Absences repetees', contenu: `${ETUDIANTS[2].prenom} ${ETUDIANTS[2].nom} cumule ${ETUDIANTS[2].abs} absences non justifiees ce semestre`, enseignantId: ensIds[0], groupeId: grpIds[ETUDIANTS[2].grp], type: 'alerte', isActive: true, createdAt: new Date('2026-03-15'), updatedAt: new Date('2026-03-15') },
    { _id: oid(), titre: 'Note critique', contenu: `${ETUDIANTS[4].prenom} ${ETUDIANTS[4].nom} risque l'echec en Algorithmique (moyenne ${ETUDIANTS[4].moy}/20)`, enseignantId: ensIds[1], groupeId: grpIds[ETUDIANTS[4].grp], type: 'alerte', isActive: true, createdAt: new Date('2026-04-01'), updatedAt: new Date('2026-04-01') },
    { _id: oid(), titre: "Risque d'abandon", contenu: `${ETUDIANTS[12].prenom} ${ETUDIANTS[12].nom} presente des signes de decrochage (${ETUDIANTS[12].abs} absences, moyenne ${ETUDIANTS[12].moy}/20)`, enseignantId: ensIds[2], groupeId: grpIds[ETUDIANTS[12].grp], type: 'alerte', isActive: true, createdAt: new Date('2026-04-10'), updatedAt: new Date('2026-04-10') },
    { _id: oid(), titre: 'Annonce pedagogique', contenu: 'Le cours de Genie Logiciel est reporte au mercredi a partir du 15 avril', enseignantId: ensIds[3], groupeId: grpIds[6], type: 'annonce', isActive: true, createdAt: new Date('2026-04-05'), updatedAt: new Date('2026-04-05') },
    { _id: oid(), titre: 'Session de rattrapage', contenu: 'Session de rattrapage prevue du 20 au 30 juin pour les etudiants en echec', enseignantId: ensIds[0], groupeId: grpIds[0], type: 'annonce', isActive: true, createdAt: new Date('2026-05-01'), updatedAt: new Date('2026-05-01') },
    { _id: oid(), titre: 'Absence injustifiee TP', contenu: `${ETUDIANTS[6].prenom} ${ETUDIANTS[6].nom} absent au TP Reseaux sans justification`, enseignantId: ensIds[4], groupeId: grpIds[ETUDIANTS[6].grp], type: 'alerte', isActive: true, createdAt: new Date('2026-03-20'), updatedAt: new Date('2026-03-20') },
    { _id: oid(), titre: 'Echec en Physique Quantique', contenu: `${ETUDIANTS[14].prenom} ${ETUDIANTS[14].nom} a obtenu 4/20 au partiel de Physique Quantique`, enseignantId: ensIds[2], groupeId: grpIds[ETUDIANTS[14].grp], type: 'alerte', isActive: true, createdAt: new Date('2026-01-15'), updatedAt: new Date('2026-01-15') },
    { _id: oid(), titre: 'Mention Bien - Diplome', contenu: `${ETUDIANTS[11].prenom} ${ETUDIANTS[11].nom} admissible au diplome de Master avec mention Bien (moyenne ${ETUDIANTS[11].moy}/20)`, enseignantId: ensIds[0], groupeId: grpIds[ETUDIANTS[11].grp], type: 'annonce', isActive: true, createdAt: new Date('2026-06-15'), updatedAt: new Date('2026-06-15') },
    { _id: oid(), titre: 'Alerte IA - Decrochage', contenu: `L'agent IA a detecte un risque de decrochage pour ${ETUDIANTS[18].prenom} ${ETUDIANTS[18].nom} (${ETUDIANTS[18].abs} absences, moyenne ${ETUDIANTS[18].moy}/20)`, enseignantId: ensIds[1], groupeId: grpIds[ETUDIANTS[18].grp], type: 'alerte', isActive: true, createdAt: new Date('2026-05-20'), updatedAt: new Date('2026-05-20') },
    { _id: oid(), titre: 'Convocation parents', contenu: 'Les parents des etudiants a risque sont convoques le 25 mai a 14h', enseignantId: ensIds[3], groupeId: grpIds[2], type: 'annonce', isActive: true, createdAt: new Date('2026-05-10'), updatedAt: new Date('2026-05-10') },
  ];
  await db.collection('Alert').insertMany(alertsDocs);

  console.log('Seeding Form...');
  await db.collection('forms').deleteMany({});
  const formsDocs = [
    {
      _id: oid(), titre: 'Satisfaction des etudiants', description: "Evaluation de la qualite de l'enseignement semestre 2",
      categorie: 'evaluation_enseignant', cible: 'etudiant',
      fields: [
        { type: 'select', label: 'Qualite du cours', placeholder: '', required: true, options: ['Excellent', 'Bien', 'Moyen', 'Mauvais'] },
        { type: 'select', label: 'Disponibilite de l\'enseignant', placeholder: '', required: true, options: ['Toujours', 'Souvent', 'Parfois', 'Rarement'] },
        { type: 'textarea', label: 'Suggestions d\'amelioration', placeholder: 'Decrivez vos suggestions...', required: false, options: [] },
        { type: 'select', label: 'Rythme du cours', placeholder: '', required: true, options: ['Trop rapide', 'Correct', 'Trop lent'] },
        { type: 'select', label: 'Materiaux pedagogiques', placeholder: '', required: true, options: ['Tres bient', 'Suffisants', 'Insuffisants'] },
      ],
      statut: 'publie', createdBy: 'agent', responses: [], createdAt: new Date(), updatedAt: new Date(),
    },
    {
      _id: oid(), titre: 'Evaluation des infrastructures', description: 'Avis sur les locaux et equipements de la faculte',
      categorie: 'enquete', cible: 'tous',
      fields: [
        { type: 'select', label: 'Salles de cours adaptees', placeholder: '', required: true, options: ['Oui', 'Non', 'Partiellement'] },
        { type: 'select', label: 'Laboratoire informatique', placeholder: '', required: true, options: ['Tres bien', 'Bien', 'Moyen', 'Insuffisant'] },
        { type: 'textarea', label: 'Suggestions d\'amelioration', placeholder: 'Decrivez vos suggestions...', required: false, options: [] },
        { type: 'select', label: 'Climatisation', placeholder: '', required: true, options: ['Fonctionnelle', 'Parfois', 'Jamais'] },
        { type: 'select', label: 'WiFi dans la faculte', placeholder: '', required: true, options: ['Excellent', 'Correct', 'Faible', 'Absent'] },
      ],
      statut: 'publie', createdBy: 'agent', responses: [], createdAt: new Date(), updatedAt: new Date(),
    },
    {
      _id: oid(), titre: 'Besoins en formation', description: "Identifier les besoins des etudiants pour l'annee prochaine",
      categorie: 'evaluation_etudiant', cible: 'etudiant',
      fields: [
        { type: 'text', label: 'Sujet a approfondir', placeholder: 'Ex: Machine Learning, Cybersécurite...', required: true, options: [] },
        { type: 'select', label: 'Mode de cours prefere', placeholder: '', required: true, options: ['En ligne', 'Presentiel', 'Hybride'] },
        { type: 'text', label: 'Langages de programmation a apprendre', placeholder: 'Ex: Python, JavaScript, Java...', required: false, options: [] },
        { type: 'select', label: 'Niveau de difficulte souhaite', placeholder: '', required: true, options: ['Debutant', 'Intermediaire', 'Avance'] },
      ],
      statut: 'ferme', createdBy: 'admin', responses: [], createdAt: new Date(), updatedAt: new Date(),
    },
  ];
  await db.collection('forms').insertMany(formsDocs);

  console.log('Seeding Poll...');
  await db.collection('polls').deleteMany({});
  const pollsDocs = [
    {
      _id: oid(), titre: 'Horaires preferez', description: 'Quel creneau horaire preferez-vous pour les cours ?',
      cible: 'etudiant', anonymous: true,
      questions: [
        { text: 'Creneau ideal pour les cours ?', type: 'single', options: ['8h-10h', '10h-12h', '14h-16h', '16h-18h'], required: true },
        { text: 'Nombre de cours par semaine souhaite', type: 'single', options: ['10-12h', '12-15h', '15-18h', '18-20h'], required: true },
      ],
      statut: 'actif', createdBy: 'agent', responses: [], createdAt: new Date(), updatedAt: new Date(),
    },
    {
      _id: oid(), titre: 'Langages de programmation', description: 'Quel langage souhaitez-vous apprendre ?',
      cible: 'etudiant', anonymous: true,
      questions: [
        { text: 'Langage le plus interessant ?', type: 'single', options: ['Python', 'JavaScript', 'Java', 'C++', 'Rust', 'Go'], required: true },
        { text: 'Domaine d\'application prefere', type: 'single', options: ['Web', 'Mobile', 'Data Science', 'IA/ML', 'Embedded', 'Cybersecurite'], required: true },
      ],
      statut: 'actif', createdBy: 'agent', responses: [], createdAt: new Date(), updatedAt: new Date(),
    },
    {
      _id: oid(), titre: 'Activites parascolaires', description: 'Quelles activites souhaitez-vous voir dans la faculte ?',
      cible: 'etudiant', anonymous: false,
      questions: [
        { text: 'Activites preferees', type: 'multiple', options: ['Hackathons', 'Ateliers pratiques', 'Conferences', 'Sorties terrain', 'Projets d\'equipe'], required: true },
        { text: 'Frequence souhaitee', type: 'single', options: ['Hebdomadaire', 'Bimensuel', 'Mensuel'], required: true },
      ],
      statut: 'actif', createdBy: 'admin', responses: [], createdAt: new Date(), updatedAt: new Date(),
    },
  ];
  await db.collection('polls').insertMany(pollsDocs);

  console.log('Seeding Candidat...');
  await db.collection('candidats').deleteMany({});
  await db.collection('documents').deleteMany({});
  const bcrypt2 = await import('bcrypt');
  const candidatHash = await bcrypt2.default.hash('password123', 10);
  const candidatIndices = [0, 2, 5, 7, 10, 11, 14, 18];
  const candidatsDocs = candidatIndices.map((idx, i) => ({
    _id: oid(),
    nom: ETUDIANTS[idx].nom, prenom: ETUDIANTS[idx].prenom,
    email: ETUDIANTS[idx].email, telephone: ETUDIANTS[idx].telephone,
    motDePasse: candidatHash, CIN: ETUDIANTS[idx].CIN,
    statut: [false, false, true, true, false, true, false, false][i],
    documents: [], createdAt: new Date(), updatedAt: new Date(),
  }));
  await db.collection('candidats').insertMany(candidatsDocs);
  const candidatIds = candidatsDocs.map(c => c._id.toHexString());

  console.log('Seeding Documents for Candidats...');
  const DOCS_TYPES = ['RELEVE_NOTES', 'ATTESTATION', 'CONVENTION', 'RAPPORT_PFE'];
  const documentsDocs = [];
  for (let i = 0; i < candidatIds.length; i++) {
    const numDocs = 2 + Math.floor(Math.random() * 2);
    for (let j = 0; j < numDocs; j++) {
      documentsDocs.push({
        _id: oid(),
        type: DOCS_TYPES[j % DOCS_TYPES.length],
        fichierURL: `/uploads/documents/${candidatIds[i]}_${DOCS_TYPES[j % DOCS_TYPES.length].toLowerCase()}.pdf`,
        candidat: new mongoose.Types.ObjectId(candidatIds[i]),
        dateGeneration: new Date(`2026-${String(1 + (i + j) % 6).padStart(2, '0')}-${String(1 + (i * 3 + j * 7) % 28).padStart(2, '0')}`),
        createdAt: new Date(), updatedAt: new Date(),
      });
    }
  }
  await db.collection('documents').insertMany(documentsDocs);
  for (const doc of documentsDocs) {
    await db.collection('candidats').updateOne(
      { _id: doc.candidat },
      { $push: { documents: doc._id } }
    );
  }

  console.log('Seeding Poste...');
  await db.collection('postes').deleteMany({});
  const postesDocs = [
    { _id: oid(), titre: 'Developpeur Full Stack', grade: 'Assistant', description: "Poste de developpeur full stack Node.js/React au sein de l'equipe IT", department: 'IT', statut: true, candidatures: [], createdAt: new Date(), updatedAt: new Date() },
    { _id: oid(), titre: 'Chef de projet', grade: 'Maître Assistant', description: "Gestion de projets informatiques et coordination d'equipe", department: 'Management', statut: true, candidatures: [], createdAt: new Date(), updatedAt: new Date() },
    { _id: oid(), titre: 'Data Analyst', grade: 'Enseignant-Chercheur', description: 'Analyse de donnees et reporting pour le departement academique', department: 'Data', statut: false, candidatures: [], createdAt: new Date(), updatedAt: new Date() },
    { _id: oid(), titre: 'Administrateur Reseau', grade: 'Assistant', description: 'Administration et maintenance du reseau informatique de la faculte', department: 'IT', statut: true, candidatures: [], createdAt: new Date(), updatedAt: new Date() },
  ];
  await db.collection('postes').insertMany(postesDocs);

  console.log('Seeding Candidatures...');
  await db.collection('candidatures').deleteMany({});
  const candidaturesData = [
    { candidatIdx: 0, posteIdx: 0, statut: 'ACCEPTE' },
    { candidatIdx: 1, posteIdx: 0, statut: 'EN_ETUDE' },
    { candidatIdx: 2, posteIdx: 1, statut: 'REFUSE' },
    { candidatIdx: 3, posteIdx: 2, statut: 'ACCEPTE' },
    { candidatIdx: 4, posteIdx: 0, statut: 'NOUVEAU' },
    { candidatIdx: 5, posteIdx: 3, statut: 'EN_ETUDE' },
    { candidatIdx: 6, posteIdx: 1, statut: 'NOUVEAU' },
    { candidatIdx: 7, posteIdx: 2, statut: 'INCOMPLET' },
  ];
  const candidaturesDocs = candidaturesData.map((c) => ({
    _id: oid(),
    poste: new mongoose.Types.ObjectId(postesDocs[c.posteIdx]._id),
    candidat: new mongoose.Types.ObjectId(candidatIds[c.candidatIdx]),
    statut: c.statut,
    remarques: '',
    documents: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  }));
  await db.collection('candidatures').insertMany(candidaturesDocs);

  for (const cand of candidaturesDocs) {
    await db.collection('postes').updateOne(
      { _id: cand.poste },
      { $push: { candidatures: cand._id } }
    );
  }

  console.log('Seeding EvaluationResults...');
  await db.collection('evaluationresults').deleteMany({});
  const evaluationDocs = [];
  let evalRang = 0;
  for (let i = 0; i < candidaturesDocs.length; i++) {
    const c = candidaturesDocs[i];
    let score, decision;
    if (c.statut === 'ACCEPTE') {
      score = 75 + Math.floor(Math.random() * 21);
      decision = 'ACCEPTE';
    } else if (c.statut === 'REFUSE') {
      score = 15 + Math.floor(Math.random() * 21);
      decision = 'REFUSE';
    } else if (c.statut === 'EN_ETUDE') {
      score = 45 + Math.floor(Math.random() * 26);
      decision = 'EN_ETUDE';
    } else {
      continue;
    }
    evalRang++;
    evaluationDocs.push({
      _id: oid(),
      poste: c.poste,
      candidature: c._id,
      candidat: c.candidat,
      score,
      decision,
      commentaire: "Evaluation automatique par l'agent IA",
      pointsForts: ['Experience pertinente', 'Bon profil academique'],
      pointsFaibles: ['A ameliorer: competences techniques'],
      emailEnvoye: decision === 'ACCEPTE',
      cloture: true,
      rang: evalRang,
      estChoisi: decision === 'ACCEPTE',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
  await db.collection('evaluationresults').insertMany(evaluationDocs);

  console.log('Seeding Partenaire...');
  await db.collection('partenaires').deleteMany({});
  const partenaireDocs = PARTENAIRES.map((p) => ({
    _id: oid(), nom: p.nom, secteur: p.secteur, email: p.email,
    telephone: p.telephone, adresse: p.adresse, type: p.type,
    statut: true, createdAt: new Date(), updatedAt: new Date(),
  }));
  await db.collection('partenaires').insertMany(partenaireDocs);
  const partenaireIds = partenaireDocs.map(p => p._id.toHexString());

  console.log('Seeding OffreStage...');
  await db.collection('offrestages').deleteMany({});
  const offresDocs = [
    { _id: oid(), intitule: 'Stage Developpement Web', description: 'Stage de 3 mois en developpement web Node.js/React chez TechCorp Tunisia', dateDebut: new Date('2026-09-01'), dateFin: new Date('2026-12-01'), partenaire: new mongoose.Types.ObjectId(partenaireIds[0]), placesDisponibles: 3, statut: 'OUVERTE', createdAt: new Date(), updatedAt: new Date() },
    { _id: oid(), intitule: 'Stage Data Science', description: 'Stage de 6 mois en data science et machine learning chez Digital Solutions', dateDebut: new Date('2026-10-01'), dateFin: new Date('2027-04-01'), partenaire: new mongoose.Types.ObjectId(partenaireIds[1]), placesDisponibles: 2, statut: 'OUVERTE', createdAt: new Date(), updatedAt: new Date() },
    { _id: oid(), intitule: 'Stage Cybersecurite', description: 'Stage de 4 mois en cybersecurite et audit chez InnoSoft', dateDebut: new Date('2026-09-15'), dateFin: new Date('2027-01-15'), partenaire: new mongoose.Types.ObjectId(partenaireIds[2]), placesDisponibles: 0, statut: 'POURVUE', createdAt: new Date(), updatedAt: new Date() },
    { _id: oid(), intitule: 'Stage Recherche IA', description: "Stage de 5 mois en intelligence artificielle au Laboratoire LAMSIN", dateDebut: new Date('2026-11-01'), dateFin: new Date('2027-04-01'), partenaire: new mongoose.Types.ObjectId(partenaireIds[3]), placesDisponibles: 1, statut: 'OUVERTE', createdAt: new Date(), updatedAt: new Date() },
    { _id: oid(), intitule: 'Stage Administration Systeme', description: 'Stage de 3 mois en administration systeme et reseau', dateDebut: new Date('2026-09-01'), dateFin: new Date('2026-12-01'), partenaire: new mongoose.Types.ObjectId(partenaireIds[0]), placesDisponibles: 2, statut: 'FERMEE', createdAt: new Date(), updatedAt: new Date() },
  ];
  await db.collection('offrestages').insertMany(offresDocs);

  console.log('Seeding User (auth Mongoose)...');
  await db.collection('users').deleteMany({});
  await db.collection('User').deleteMany({});
  const bcrypt = await import('bcrypt');
  const hash = await bcrypt.default.hash('password123', 10);
  const usersDocs = [
    { _id: oid(), nom: 'Admin', prenom: 'Systeme', email: 'admin@fsb.tn', motDePasse: hash, role: 'ADMIN', telephone: '216 71 000 001', statut: true, createdAt: new Date(), updatedAt: new Date() },
    { _id: oid(), nom: 'Ben Ali', prenom: 'Karim', email: 'karim.benali@fsb.tn', motDePasse: hash, role: 'ENSEIGNANT', telephone: '216 98 123 456', statut: true, createdAt: new Date(), updatedAt: new Date() },
    { _id: oid(), nom: 'Trabelsi', prenom: 'Amira', email: 'amira.trabelsi@fsb.tn', motDePasse: hash, role: 'ETUDIANT', telephone: '216 55 111 222', statut: true, createdAt: new Date(), updatedAt: new Date() },
    { _id: oid(), nom: 'Mansouri', prenom: 'Youssef', email: 'youssef.mansouri@fsb.tn', motDePasse: hash, role: 'ETUDIANT', telephone: '216 55 222 333', statut: true, createdAt: new Date(), updatedAt: new Date() },
    { _id: oid(), nom: 'Trabelsi', prenom: 'Salma', email: 'salma.trabelsi@fsb.tn', motDePasse: hash, role: 'AGENT_ADMINISTRATIF', telephone: '216 55 000 003', statut: true, createdAt: new Date(), updatedAt: new Date() },
    { _id: oid(), nom: 'Mansouri', prenom: 'Hichem', email: 'hichem.mansouri@fsb.tn', motDePasse: hash, role: 'CHEF_DEPARTEMENT', telephone: '216 99 234 567', statut: true, createdAt: new Date(), updatedAt: new Date() },
    { _id: oid(), nom: 'Gharbi', prenom: 'Nadia', email: 'nadia.gharbi@fsb.tn', motDePasse: hash, role: 'DIRECTION', telephone: '216 97 345 678', statut: true, createdAt: new Date(), updatedAt: new Date() },
    { _id: oid(), nom: 'Bensalah', prenom: 'Ahmed', email: 'ahmed.bensalah@gmail.com', motDePasse: hash, role: 'CANDIDAT', telephone: '216 55 333 444', statut: true, createdAt: new Date(), updatedAt: new Date() },
  ];
  await db.collection('users').insertMany(usersDocs.map(d => ({ ...d })));
  await db.collection('User').insertMany(usersDocs.map(d => ({ ...d })));

  console.log('\nSeed complete!');
  console.log(`   Departement: ${depIds.length}`);
  console.log(`   Niveau: ${nivIds.length}`);
  console.log(`   Groupe: ${grpIds.length}`);
  console.log(`   Enseignant: ${ensDocs.length}`);
  console.log(`   Student: ${studentDocs.length}`);
  console.log(`   Cours: ${coursDocs.length}`);
  console.log(`   Note: ${notesDocs.length}`);
  console.log(`   Absence: ${absencesDocs.length}`);
  console.log(`   Alert: ${alertsDocs.length}`);
  console.log(`   Form: ${formsDocs.length}`);
  console.log(`   Poll: ${pollsDocs.length}`);
  console.log(`   Candidat: ${candidatsDocs.length}`);
  console.log(`   Document: ${documentsDocs.length}`);
  console.log(`   Poste: ${postesDocs.length}`);
  console.log(`   Candidature: ${candidaturesDocs.length}`);
  console.log(`   EvaluationResult: ${evaluationDocs.length}`);
  console.log(`   Partenaire: ${partenaireDocs.length}`);
  console.log(`   OffreStage: ${offresDocs.length}`);
  console.log(`   User: ${usersDocs.length}`);

  await mongoose.disconnect();
}

seed().catch((err) => { console.error('Seed failed:', err); process.exit(1); });
