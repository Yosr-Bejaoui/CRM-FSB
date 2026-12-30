import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
const JWT_EXPIRES_IN = '24h';
const isProd = process.env.NODE_ENV === 'production';

// ---------------------------------------------------------------------------
// In-memory mock store (no external MongoDB/PostgreSQL required in AI Studio)
// ---------------------------------------------------------------------------
const nowIso = () => new Date().toISOString();
const uid = (prefix = 'id') => `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
const DEFAULT_PASSWORD_HASH = bcrypt.hashSync('password123', 10);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STAFF_ROLES = ['ADMIN', 'AGENT_ADMINISTRATIF', 'CHEF_DEPARTEMENT', 'DIRECTION', 'ENSEIGNANT'];
const ADMIN_ROLES = ['ADMIN', 'AGENT_ADMINISTRATIF'];
const ALL_ROLES = ['ADMIN', 'DIRECTION', 'CHEF_DEPARTEMENT', 'AGENT_ADMINISTRATIF', 'ENSEIGNANT', 'ETUDIANT', 'CANDIDAT', 'PARTENAIRE'];

const pick = (obj, keys) => {
  const out = {};
  if (!obj || typeof obj !== 'object') return out;
  for (const key of keys) {
    if (obj[key] !== undefined) out[key] = obj[key];
  }
  return out;
};

const safeStr = (val, maxLen = 300) => (typeof val === 'string' ? val.trim().slice(0, maxLen) : '');

const groupes = [
  { _id: 'grp-gl31', id: 'grp-gl31', nom: 'GL-31', departement: 'Informatique', niveau: 'L3', specialite: 'GL', effectif: 28 },
  { _id: 'grp-gl32', id: 'grp-gl32', nom: 'GL-32', departement: 'Informatique', niveau: 'L3', specialite: 'GL', effectif: 26 },
  { _id: 'grp-rt21', id: 'grp-rt21', nom: 'RT-21', departement: 'Informatique', niveau: 'L2', specialite: 'RT', effectif: 30 },
  { _id: 'grp-ci1', id: 'grp-ci1', nom: 'CI1', departement: 'Sciences', niveau: 'L1', specialite: 'CI', effectif: 32 },
];

const users = [
  { _id: 'u-admin', id: 'u-admin', nom: 'Admin', prenom: 'FSB', email: 'admin@fsb.tn', motDePasse: DEFAULT_PASSWORD_HASH, role: 'ADMIN', telephone: '+216 71 000 001', statut: true, createdAt: '2026-01-10T09:00:00.000Z' },
  { _id: 'u-ens', id: 'u-ens', nom: 'Ben Ali', prenom: 'Karim', email: 'karim.benali@fsb.tn', motDePasse: DEFAULT_PASSWORD_HASH, role: 'ENSEIGNANT', departement: 'Informatique', grade: 'Maître de conférences', telephone: '+216 71 000 002', statut: true, createdAt: '2026-01-10T09:00:00.000Z' },
  { _id: 'u-etu1', id: 's-1', nom: 'Trabelsi', prenom: 'Amira', email: 'amira.trabelsi@fsb.tn', motDePasse: DEFAULT_PASSWORD_HASH, role: 'ETUDIANT', departement: 'Informatique', specialite: 'GL', niveau: 'L3', groupe: 'GL-31', CIN: '12345678', anneeUniversitaire: '2025-2026', telephone: '+216 20 000 010', statut: true, createdAt: '2026-01-12T09:00:00.000Z' },
  { _id: 'u-etu2', id: 's-2', nom: 'Mansouri', prenom: 'Youssef', email: 'youssef.mansouri@fsb.tn', motDePasse: DEFAULT_PASSWORD_HASH, role: 'ETUDIANT', departement: 'Informatique', specialite: 'GL', niveau: 'L3', groupe: 'GL-31', CIN: '87654321', anneeUniversitaire: '2025-2026', telephone: '+216 20 000 011', statut: true, createdAt: '2026-01-12T09:00:00.000Z' },
  { _id: 'u-agent', id: 'u-agent', nom: 'Trabelsi', prenom: 'Salma', email: 'salma.trabelsi@fsb.tn', motDePasse: DEFAULT_PASSWORD_HASH, role: 'AGENT_ADMINISTRATIF', departement: 'Scolarité', telephone: '+216 71 000 003', statut: true, createdAt: '2026-01-10T09:00:00.000Z' },
  { _id: 'u-chef', id: 'u-chef', nom: 'Mansouri', prenom: 'Hichem', email: 'hichem.mansouri@fsb.tn', motDePasse: DEFAULT_PASSWORD_HASH, role: 'CHEF_DEPARTEMENT', departement: 'Informatique', telephone: '+216 71 000 004', statut: true, createdAt: '2026-01-10T09:00:00.000Z' },
  { _id: 'u-dir', id: 'u-dir', nom: 'Gharbi', prenom: 'Nadia', email: 'nadia.gharbi@fsb.tn', motDePasse: DEFAULT_PASSWORD_HASH, role: 'DIRECTION', telephone: '+216 71 000 005', statut: true, createdAt: '2026-01-10T09:00:00.000Z' },
  { _id: 'u-cand', id: 'u-cand', nom: 'Ben Salah', prenom: 'Ahmed', email: 'ahmed.bensalah@gmail.com', motDePasse: DEFAULT_PASSWORD_HASH, role: 'CANDIDAT', telephone: '+216 55 123 456', statut: true, createdAt: '2026-01-15T09:00:00.000Z' },
  { _id: 'u-part', id: 'u-part', nom: 'TechCorp', prenom: 'Contact', email: 'contact@techcorp.com', motDePasse: DEFAULT_PASSWORD_HASH, role: 'PARTENAIRE', telephone: '+216 71 900 100', statut: true, createdAt: '2026-01-15T09:00:00.000Z' },
];

const students = [
  { _id: 's-1', id: 's-1', nom: 'Trabelsi', prenom: 'Amira', email: 'amira.trabelsi@fsb.tn', telephone: '+216 20 000 010', CIN: '12345678', specialite: 'GL', niveau: 'L3', groupeId: groupes[0], groupe: 'GL-31', departement: 'Informatique', anneeUniversitaire: '2025-2026', statut: 'ACTIF', moyenne: 14.5, credits: 26, isActive: true, createdAt: '2026-01-12T09:00:00.000Z' },
  { _id: 's-2', id: 's-2', nom: 'Mansouri', prenom: 'Youssef', email: 'youssef.mansouri@fsb.tn', telephone: '+216 20 000 011', CIN: '87654321', specialite: 'GL', niveau: 'L3', groupeId: groupes[0], groupe: 'GL-31', departement: 'Informatique', anneeUniversitaire: '2025-2026', statut: 'RISQUE', moyenne: 8.5, credits: 14, isActive: true, createdAt: '2026-01-12T09:00:00.000Z' },
  { _id: 's-3', id: 's-3', nom: 'Hammami', prenom: 'Leila', email: 'leila.hammami@fsb.edu.tn', telephone: '+216 95 456 789', CIN: '45678901', specialite: 'GL', niveau: 'L3', groupeId: groupes[0], groupe: 'GL-31', departement: 'Informatique', anneeUniversitaire: '2025-2026', statut: 'ACTIF', moyenne: 16.2, credits: 30, isActive: true, createdAt: '2026-01-14T10:00:00.000Z' },
  { _id: 's-4', id: 's-4', nom: 'Jebali', prenom: 'Omar', email: 'omar.jebali@fsb.edu.tn', telephone: '+216 99 111 222', CIN: '66666661', specialite: 'GL', niveau: 'L3', groupeId: groupes[1], groupe: 'GL-32', departement: 'Informatique', anneeUniversitaire: '2025-2026', statut: 'ACTIF', moyenne: 12.0, credits: 22, isActive: true, createdAt: '2026-01-15T11:00:00.000Z' },
  { _id: 's-5', id: 's-5', nom: 'Ferchichi', prenom: 'Yasmine', email: 'yasmine.ferchichi@fsb.edu.tn', telephone: '+216 99 555 666', CIN: '88888883', specialite: 'GL', niveau: 'L3', groupeId: groupes[1], groupe: 'GL-32', departement: 'Informatique', anneeUniversitaire: '2025-2026', statut: 'RISQUE', moyenne: 8.3, credits: 12, isActive: true, createdAt: '2026-01-16T08:30:00.000Z' },
  { _id: 's-6', id: 's-6', nom: 'Gharbi', prenom: 'Amina', email: 'amina.gharbi@fsb.edu.tn', telephone: '+216 99 777 888', CIN: '99999994', specialite: 'RT', niveau: 'L2', groupeId: groupes[2], groupe: 'RT-21', departement: 'Informatique', anneeUniversitaire: '2025-2026', statut: 'ACTIF', moyenne: 15.8, credits: 28, isActive: true, createdAt: '2026-01-18T14:00:00.000Z' },
  { _id: 's-7', id: 's-7', nom: 'Tlili', prenom: 'Amira', email: 'amira.tlili@fsb.edu.tn', telephone: '+216 22 100 200', CIN: '21212121', specialite: 'CI', niveau: 'L1', groupeId: groupes[3], groupe: 'CI1', departement: 'Sciences', anneeUniversitaire: '2025-2026', statut: 'ACTIF', moyenne: 13.4, credits: 24, isActive: true, createdAt: '2026-01-20T09:30:00.000Z' },
];

const enseignants = [
  { _id: 't-1', id: 't-1', nom: 'Ben Ali', prenom: 'Karim', email: 'karim.benali@fsb.tn', grade: 'Maître de conférences', departement: 'Informatique', chargeHoraire: 12, telephone: '+216 71 000 002', statut: true, modules: ['Algorithmique avancée', 'Réseaux Informatiques'] },
  { _id: 't-2', id: 't-2', nom: 'Bejaoui', prenom: 'Yosr', email: 'yosr.bejaoui@fsb.edu.tn', grade: 'Maître de conférences', departement: 'Informatique', chargeHoraire: 14, telephone: '+216 71 000 009', statut: true, modules: ['Développement Web Avancé', 'Projet intégré'] },
  { _id: 't-3', id: 't-3', nom: 'Mansouri', prenom: 'Hichem', email: 'hichem.mansouri@fsb.tn', grade: 'Professeur', departement: 'Informatique', chargeHoraire: 10, telephone: '+216 71 000 004', statut: true, modules: ['Bases de Données'] },
  { _id: 't-4', id: 't-4', nom: 'Trabelsi', prenom: 'Ahmed', email: 'ahmed.trabelsi@fsb.edu.tn', grade: 'Professeur', departement: 'Sciences', chargeHoraire: 12, telephone: '+216 71 000 014', statut: true, modules: ["Mathématiques de l'ingénieur"] },
];

const cours = [
  { _id: 'c-1', id: 'c-1', intitule: 'Algorithmique avancée', type: 'Cours', credits: 3, duree: 90, dateHeure: '2026-03-02T08:30:00.000Z', enseignantId: 't-1', groupeId: 'GL-31', semestre: 1 },
  { _id: 'c-2', id: 'c-2', intitule: 'Base de données', type: 'TD', credits: 2, duree: 60, dateHeure: '2026-03-04T14:00:00.000Z', enseignantId: 't-3', groupeId: 'GL-31', semestre: 1 },
  { _id: 'c-3', id: 'c-3', intitule: 'Développement Web Avancé', type: 'TP', credits: 4, duree: 120, dateHeure: '2026-03-03T10:30:00.000Z', enseignantId: 't-2', groupeId: 'GL-31', semestre: 2 },
  { _id: 'c-4', id: 'c-4', intitule: 'Réseaux Informatiques', type: 'Cours', credits: 3, duree: 90, dateHeure: '2026-03-05T08:30:00.000Z', enseignantId: 't-1', groupeId: 'GL-32', semestre: 1 },
];

const notes = [
  { _id: 'n-1', id: 'n-1', etudiantId: 's-1', coursId: 'c-1', valeur: 14.5, session: 'ordinaire', semestre: 1, anneeUniversitaire: '2025-2026', createdAt: '2026-02-01T10:00:00.000Z' },
  { _id: 'n-2', id: 'n-2', etudiantId: 's-1', coursId: 'c-2', valeur: 13.0, session: 'ordinaire', semestre: 1, anneeUniversitaire: '2025-2026', createdAt: '2026-02-02T10:00:00.000Z' },
  { _id: 'n-3', id: 'n-3', etudiantId: 's-2', coursId: 'c-1', valeur: 8.5, session: 'ordinaire', semestre: 1, anneeUniversitaire: '2025-2026', createdAt: '2026-02-03T10:00:00.000Z' },
  { _id: 'n-4', id: 'n-4', etudiantId: 's-3', coursId: 'c-1', valeur: 16.2, session: 'ordinaire', semestre: 1, anneeUniversitaire: '2025-2026', createdAt: '2026-02-04T10:00:00.000Z' },
  { _id: 'n-5', id: 'n-5', etudiantId: 's-5', coursId: 'c-4', valeur: 7.8, session: 'ordinaire', semestre: 1, anneeUniversitaire: '2025-2026', createdAt: '2026-02-05T10:00:00.000Z' },
  { _id: 'n-6', id: 'n-6', etudiantId: 's-1', coursId: 'c-3', valeur: 15.5, session: 'ordinaire', semestre: 2, anneeUniversitaire: '2025-2026', createdAt: '2026-03-10T10:00:00.000Z' },
];

const absences = [
  { _id: 'a-1', id: 'a-1', etudiantId: 's-2', coursId: 'c-1', date: '2026-02-10T08:30:00.000Z', justifiee: false, type: 'absence', createdAt: '2026-02-10T09:00:00.000Z' },
  { _id: 'a-2', id: 'a-2', etudiantId: 's-2', coursId: 'c-2', date: '2026-02-12T10:00:00.000Z', justifiee: true, type: 'absence', createdAt: '2026-02-12T11:00:00.000Z' },
  { _id: 'a-3', id: 'a-3', etudiantId: 's-5', coursId: 'c-4', date: '2026-02-14T14:00:00.000Z', justifiee: false, type: 'absence', createdAt: '2026-02-14T15:00:00.000Z' },
  { _id: 'a-4', id: 'a-4', etudiantId: 's-1', coursId: 'c-3', date: '2026-02-18T08:30:00.000Z', justifiee: true, type: 'absence', createdAt: '2026-02-18T09:00:00.000Z' },
];

const rooms = [
  { _id: 'r-1', id: 'r-1', name: 'Amphi A', type: 'Amphithéâtre', capacity: 200, building: 'Bloc Principal' },
  { _id: 'r-2', id: 'r-2', name: 'Amphi B', type: 'Amphithéâtre', capacity: 150, building: 'Bloc Principal' },
  { _id: 'r-3', id: 'r-3', name: 'Labo Info 1', type: 'Laboratoire', capacity: 30, building: 'Bloc Info' },
  { _id: 'r-4', id: 'r-4', name: 'Labo Info 2', type: 'Laboratoire', capacity: 30, building: 'Bloc Info' },
  { _id: 'r-5', id: 'r-5', name: 'Salle TD 101', type: 'Salle TD', capacity: 40, building: 'Bloc B' },
  { _id: 'r-6', id: 'r-6', name: 'Salle TD 102', type: 'Salle TD', capacity: 40, building: 'Bloc B' },
];

const schedules = [
  { _id: 'sch-1', id: 'sch-1', title: 'Algorithmique avancée', type: 'Cours', group: 'GL-31', teacherId: 'Karim Ben Ali', roomId: 'r-1', room: rooms[0], startTime: '2026-03-02T08:30:00.000Z', endTime: '2026-03-02T10:00:00.000Z' },
  { _id: 'sch-2', id: 'sch-2', title: 'Développement Web Avancé', type: 'TP', group: 'GL-31', teacherId: 'Yosr Bejaoui', roomId: 'r-3', room: rooms[2], startTime: '2026-03-03T10:30:00.000Z', endTime: '2026-03-03T12:30:00.000Z' },
  { _id: 'sch-3', id: 'sch-3', title: 'Base de données', type: 'TD', group: 'GL-31', teacherId: 'Hichem Mansouri', roomId: 'r-5', room: rooms[4], startTime: '2026-03-04T14:00:00.000Z', endTime: '2026-03-04T15:30:00.000Z' },
  { _id: 'sch-4', id: 'sch-4', title: 'Réseaux Informatiques', type: 'Cours', group: 'GL-32', teacherId: 'Karim Ben Ali', roomId: 'r-2', room: rooms[1], startTime: '2026-03-05T08:30:00.000Z', endTime: '2026-03-05T10:00:00.000Z' },
  { _id: 'sch-5', id: 'sch-5', title: 'Examen Algorithmique', type: 'Examen', group: 'GL-31', teacherId: 'Karim Ben Ali', roomId: 'r-1', room: rooms[0], startTime: '2026-03-06T09:00:00.000Z', endTime: '2026-03-06T11:00:00.000Z' },
];

const alerts = [
  { _id: 'al-1', id: 'al-1', titre: 'Rattrapage algorithmique', contenu: 'La séance de rattrapage aura lieu le 20 février en salle TD 101.', type: 'annonce', groupeId: 'grp-gl31', isActive: true, readBy: [], createdAt: '2026-02-15T09:00:00.000Z' },
  { _id: 'al-2', id: 'al-2', titre: 'Remise des projets', contenu: 'Les projets de base de données sont à déposer avant vendredi.', type: 'notification', groupeId: 'grp-gl31', isActive: true, readBy: [], createdAt: '2026-02-16T11:00:00.000Z' },
  { _id: 'al-3', id: 'al-3', titre: 'Risque académique détecté', contenu: 'Deux étudiants du groupe GL-31/GL-32 dépassent le seuil d’absences non justifiées.', type: 'alerte', groupeId: 'grp-gl32', isActive: true, readBy: [], createdAt: '2026-02-17T14:30:00.000Z' },
];

const candidats = [
  {
    _id: 'cand-1',
    id: 'cand-1',
    nom: 'Ben Salah',
    prenom: 'Ahmed',
    email: 'ahmed.bensalah@gmail.com',
    CIN: '11223344',
    telephone: '+216 55 123 456',
    statut: true,
    documents: [
      { _id: 'doc-1', type: 'RELEVE_NOTES', size: '1.4 MB', fichierURL: '/uploads/documents/releve_ahmed.pdf', dateGeneration: '2026-02-01T10:00:00.000Z' },
      { _id: 'doc-2', type: 'ATTESTATION', size: '0.8 MB', fichierURL: '/uploads/documents/attestation_ahmed.pdf', dateGeneration: '2026-02-03T10:00:00.000Z' },
    ],
    createdAt: '2026-01-25T10:00:00.000Z',
  },
  {
    _id: 'cand-2',
    id: 'cand-2',
    nom: 'Khelifi',
    prenom: 'Sonia',
    email: 'sonia.khelifi@gmail.com',
    CIN: '22334455',
    telephone: '+216 55 987 654',
    statut: true,
    documents: [
      { _id: 'doc-3', type: 'CONVENTION', size: '2.1 MB', fichierURL: '/uploads/documents/convention_sonia.pdf', dateGeneration: '2026-02-08T09:00:00.000Z' },
    ],
    createdAt: '2026-01-28T09:00:00.000Z',
  },
];

const postes = [
  { _id: 'p-1', id: 'p-1', titre: 'Master Recherche Informatique', departement: 'Informatique', description: 'Admission en Master de Recherche en Sciences Informatiques.', statut: 'OUVERT', dateLimite: '2026-06-30', createdAt: '2026-01-20T09:00:00.000Z' },
  { _id: 'p-2', id: 'p-2', titre: 'Assistant contractuel — Mathématiques', departement: 'Mathématiques', description: 'Poste d’assistant contractuel pour les TD de Licence.', statut: 'OUVERT', dateLimite: '2026-07-15', createdAt: '2026-01-22T09:00:00.000Z' },
];

const candidatures = [
  { _id: 'cu-1', id: 'cu-1', poste: postes[0], candidat: candidats[0], statut: 'EN_ETUDE', score: 82, remarques: 'Dossier complet et solide.', createdAt: '2026-02-05T10:00:00.000Z' },
  { _id: 'cu-2', id: 'cu-2', poste: postes[0], candidat: candidats[1], statut: 'NOUVEAU', score: 68, remarques: 'En attente de relevé S2.', createdAt: '2026-02-06T12:00:00.000Z' },
];

const posteResults = new Map();

const forms = [
  {
    _id: 'f-1',
    id: 'f-1',
    titre: 'Évaluation des enseignements S1',
    description: 'Votre avis sur la qualité des cours du premier semestre.',
    categorie: 'evaluation_etudiant',
    cible: 'etudiant',
    statut: 'publie',
    fields: [
      { id: 'fld-1', type: 'rating', label: 'Qualité globale du cours', required: true, options: [] },
      { id: 'fld-2', type: 'textarea', label: 'Suggestions d’amélioration', required: false, options: [] },
    ],
    responses: [
      { id: 'fr-1', answers: { 'fld-1': 5, 'fld-2': 'Très bon rythme.' }, createdAt: '2026-02-10T10:00:00.000Z' },
    ],
    createdAt: '2026-02-01T09:00:00.000Z',
  },
];

const polls = [
  {
    _id: 'po-1',
    id: 'po-1',
    titre: 'Créneau préféré pour les séances de révision',
    description: 'Choisissez le meilleur créneau avant les examens.',
    cible: 'etudiant',
    anonymous: true,
    statut: 'actif',
    questions: [
      { id: 'q-1', text: 'Quel jour préférez-vous ?', type: 'single', options: ['Mercredi après-midi', 'Samedi matin'], required: true },
    ],
    responses: [
      { id: 'pr-1', answers: { 'q-1': 'Mercredi après-midi' }, createdAt: '2026-02-12T10:00:00.000Z' },
    ],
    createdAt: '2026-02-05T09:00:00.000Z',
  },
];

const dashboardConfigs = new Map();
const userPreferences = new Map();
const notifications = [
  { _id: 'notif-1', id: 'notif-1', titre: 'Bienvenue sur FSB EduCRM', message: 'La plateforme est prête en mode démonstration locale.', type: 'info', createdAt: nowIso() },
];
const paiements = [
  { _id: 'pay-1', id: 'pay-1', etudiantId: 's-1', montant: 120, statut: 'paye', date: '2026-01-20', motif: 'Frais d’inscription' },
  { _id: 'pay-2', id: 'pay-2', etudiantId: 's-2', montant: 120, statut: 'en_attente', date: '2026-01-22', motif: 'Frais d’inscription' },
];
const reclamations = [];
const documentRequests = [];
const absenceJustifications = [];
const documentUploads = [];
const accountProfiles = new Map();

// ---------------------------------------------------------------------------
// Helpers & Middleware
// ---------------------------------------------------------------------------
const sanitizeUser = (u) => {
  if (!u) return null;
  const { motDePasse, ...safe } = u;
  return { ...safe, role: (safe.role || '').toUpperCase() };
};

const signToken = (u) =>
  jwt.sign({ id: u.id || u._id, email: u.email, role: (u.role || '').toUpperCase() }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentification requise' });
  }
  try {
    req.user = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: 'Session expirée ou invalide' });
  }
};

const requireRole = (...allowed) => (req, res, next) => {
  const role = (req.user?.role || '').toUpperCase();
  if (!allowed.includes(role)) {
    return res.status(403).json({ message: 'Accès refusé pour votre rôle' });
  }
  next();
};

const resolveGroupObj = (val) => {
  if (!val) return null;
  if (typeof val === 'object') {
    const gid = val.id || val._id || val.nom;
    return groupes.find((g) => g.id === gid || g._id === gid || g.nom === gid) || null;
  }
  return groupes.find((g) => g.id === val || g._id === val || g.nom === val) || { _id: safeStr(val, 40), id: safeStr(val, 40), nom: safeStr(val, 40), departement: 'Informatique' };
};

const resolveRoomObj = (val) => {
  if (!val) return null;
  if (typeof val === 'object') {
    const rid = val.id || val._id || val.name;
    return rooms.find((r) => r.id === rid || r._id === rid || r.name === rid) || null;
  }
  return rooms.find((r) => r.id === val || r._id === val || r.name === val) || null;
};

const computeFormStats = (form) => ({
  totalResponses: form.responses.length,
  fields: (form.fields || []).map((f) => {
    const values = form.responses.map((r) => r.answers?.[f.id]).filter((v) => v !== undefined && v !== '');
    const distribution = {};
    for (const v of values) {
      const key = Array.isArray(v) ? v.join(', ') : String(v);
      distribution[key] = (distribution[key] || 0) + 1;
    }
    return { id: f.id, label: f.label, type: f.type, count: values.length, distribution, responses: values };
  }),
});

const computePollStats = (poll) => ({
  totalResponses: poll.responses.length,
  questions: (poll.questions || []).map((q) => {
    const values = poll.responses.map((r) => r.answers?.[q.id]).filter((v) => v !== undefined && v !== '');
    const distribution = {};
    for (const v of values) {
      if (Array.isArray(v)) {
        for (const item of v) distribution[String(item)] = (distribution[String(item)] || 0) + 1;
      } else {
        distribution[String(v)] = (distribution[String(v)] || 0) + 1;
      }
    }
    return { id: q.id, text: q.text, type: q.type, count: values.length, distribution };
  }),
});

// ---------------------------------------------------------------------------
// Express App
// ---------------------------------------------------------------------------
const app = express();
app.disable('x-powered-by');

// Basic security headers (no X-Frame-Options so AI Studio preview iframe works)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
});

// Same-origin CORS only (never wildcard * on authenticated routes)
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      try {
        const parsed = new URL(origin);
        if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1' || parsed.hostname.endsWith('.run.app')) {
          return callback(null, true);
        }
      } catch {
        // reject malformed origin
      }
      return callback(null, false);
    },
  }),
);

app.use(express.json({ limit: '2mb' }));

// ---- Public health ----
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'fsb-educrm-unified', mode: 'in-memory' });
});

// ---- Public Auth ----
app.post('/api/auth/login', async (req, res) => {
  const email = safeStr(req.body?.email, 180).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !password) return res.status(400).json({ message: 'Email et mot de passe requis' });
  const user = users.find((u) => u.email.toLowerCase() === email);
  if (!user || user.statut === false) return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
  const ok = await bcrypt.compare(password, user.motDePasse);
  if (!ok) return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
  return res.json({ token: signToken(user), user: sanitizeUser(user) });
});

app.post('/api/auth/register', async (req, res) => {
  const nom = safeStr(req.body?.nom, 80);
  const prenom = safeStr(req.body?.prenom, 80);
  const email = safeStr(req.body?.email, 180).toLowerCase();
  const motDePasse = typeof req.body?.motDePasse === 'string' ? req.body.motDePasse : '';
  const telephone = safeStr(req.body?.telephone, 30) || null;
  if (!nom || !prenom || !email || !motDePasse) {
    return res.status(400).json({ message: 'Nom, prénom, email et mot de passe requis' });
  }
  if (!EMAIL_RE.test(email)) return res.status(400).json({ message: 'Adresse e-mail invalide' });
  if (motDePasse.length < 6) return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' });
  if (users.some((u) => u.email.toLowerCase() === email)) {
    return res.status(400).json({ message: 'Cet email est déjà utilisé' });
  }
  // Public registration can only create non-privileged accounts
  const requestedRole = safeStr(req.body?.role, 30).toUpperCase();
  const assignedRole = requestedRole === 'CANDIDAT' ? 'CANDIDAT' : 'ETUDIANT';
  const id = uid('u');
  const newUser = {
    _id: id,
    id,
    nom,
    prenom,
    email,
    motDePasse: await bcrypt.hash(motDePasse, 10),
    role: assignedRole,
    telephone,
    statut: true,
    createdAt: nowIso(),
  };
  users.push(newUser);
  if (assignedRole === 'CANDIDAT') {
    const cid = uid('cand');
    candidats.unshift({ _id: cid, id: cid, nom, prenom, email, telephone, CIN: '', statut: true, documents: [], createdAt: nowIso() });
  }
  return res.status(201).json({ token: signToken(newUser), user: sanitizeUser(newUser) });
});

app.post('/api/auth/forgot-password', (_req, res) => {
  res.json({ message: 'Si cet email existe, un lien de réinitialisation a été envoyé.' });
});

app.post('/api/auth/reset-password', (_req, res) => {
  res.json({ message: 'Mot de passe réinitialisé avec succès' });
});

// ---- Require authentication for all remaining /api routes ----
app.use('/api', authenticate);

app.get('/api/auth/me', (req, res) => {
  const user = users.find((u) => u.id === req.user.id || u._id === req.user.id);
  if (!user) return res.status(401).json({ message: 'Utilisateur non trouvé' });
  return res.json(sanitizeUser(user));
});

app.patch('/api/auth/profile', (req, res) => {
  const user = users.find((u) => u.id === req.user.id || u._id === req.user.id);
  if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });
  const { nom, prenom, email, telephone } = req.body || {};
  if (nom !== undefined) user.nom = safeStr(nom, 80) || user.nom;
  if (prenom !== undefined) user.prenom = safeStr(prenom, 80) || user.prenom;
  if (telephone !== undefined) user.telephone = safeStr(telephone, 30);
  if (email !== undefined) {
    const nextEmail = safeStr(email, 180).toLowerCase();
    if (!EMAIL_RE.test(nextEmail)) return res.status(400).json({ message: 'Adresse e-mail invalide' });
    if (users.some((u) => u.id !== user.id && u.email.toLowerCase() === nextEmail)) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé' });
    }
    user.email = nextEmail;
  }
  return res.json({ user: sanitizeUser(user) });
});

app.patch('/api/auth/password', async (req, res) => {
  const user = users.find((u) => u.id === req.user.id || u._id === req.user.id);
  if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  if (!currentPassword || !newPassword) return res.status(400).json({ message: 'Ancien et nouveau mot de passe requis' });
  if (newPassword.length < 6) return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' });
  const ok = await bcrypt.compare(currentPassword, user.motDePasse);
  if (!ok) return res.status(400).json({ message: 'Mot de passe actuel incorrect' });
  user.motDePasse = await bcrypt.hash(newPassword, 10);
  return res.json({ message: 'Mot de passe modifié avec succès' });
});

// ---- Users (ADMIN only for list/mutations) ----
app.get('/api/users', requireRole('ADMIN', 'AGENT_ADMINISTRATIF', 'DIRECTION'), (_req, res) => {
  res.json(users.map(sanitizeUser));
});
app.post('/api/users', requireRole('ADMIN'), async (req, res) => {
  const nom = safeStr(req.body?.nom, 80);
  const prenom = safeStr(req.body?.prenom, 80);
  const email = safeStr(req.body?.email, 180).toLowerCase();
  const role = safeStr(req.body?.role, 30).toUpperCase();
  if (!nom || !email || !EMAIL_RE.test(email)) return res.status(400).json({ message: 'Nom et email valide requis' });
  if (users.some((u) => u.email.toLowerCase() === email)) return res.status(400).json({ message: 'Cet email est déjà utilisé' });
  const safeRole = ALL_ROLES.includes(role) ? role : 'ENSEIGNANT';
  const id = uid('u');
  const rawPw = typeof req.body?.motDePasse === 'string' && req.body.motDePasse.length >= 6 ? req.body.motDePasse : 'password123';
  const entry = {
    _id: id,
    id,
    nom,
    prenom: prenom || '—',
    email,
    motDePasse: await bcrypt.hash(rawPw, 10),
    role: safeRole,
    departement: safeStr(req.body?.departement, 80),
    telephone: safeStr(req.body?.telephone, 30),
    statut: req.body?.statut !== false,
    createdAt: nowIso(),
  };
  users.push(entry);
  res.status(201).json(sanitizeUser(entry));
});
const updateUser = (req, res) => {
  const idx = users.findIndex((u) => u.id === req.params.id || u._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Utilisateur non trouvé' });
  const updates = pick(req.body, ['nom', 'prenom', 'email', 'telephone', 'departement', 'statut']);
  if (updates.email !== undefined) {
    const nextEmail = safeStr(updates.email, 180).toLowerCase();
    if (!EMAIL_RE.test(nextEmail)) return res.status(400).json({ message: 'Adresse e-mail invalide' });
    updates.email = nextEmail;
  }
  if (req.body?.role) {
    const nextRole = safeStr(req.body.role, 30).toUpperCase();
    if (ALL_ROLES.includes(nextRole)) updates.role = nextRole;
  }
  users[idx] = { ...users[idx], ...updates };
  res.json(sanitizeUser(users[idx]));
};
app.put('/api/users/:id', requireRole('ADMIN'), updateUser);
app.patch('/api/users/:id', requireRole('ADMIN'), updateUser);
app.delete('/api/users/:id', requireRole('ADMIN'), (req, res) => {
  const user = users.find((u) => u.id === req.params.id || u._id === req.params.id);
  if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });
  user.statut = false;
  res.json(sanitizeUser(user));
});

// ---- Students & Groupes ----
app.get('/api/students/groupes', (_req, res) => res.json(groupes));
app.get('/api/students', requireRole(...STAFF_ROLES, 'ETUDIANT'), (req, res) => {
  if (req.user.role === 'ETUDIANT') {
    return res.json(students.filter((s) => s.id === req.user.id || s.email === req.user.email));
  }
  res.json(students);
});
app.get('/api/etudiants', requireRole(...STAFF_ROLES), (_req, res) => res.json(students));
app.get('/api/students/:id', requireRole(...STAFF_ROLES, 'ETUDIANT'), (req, res) => {
  const s = students.find((x) => x.id === req.params.id || x._id === req.params.id);
  if (!s) return res.status(404).json({ message: 'Étudiant non trouvé' });
  if (req.user.role === 'ETUDIANT' && s.id !== req.user.id && s.email !== req.user.email) {
    return res.status(403).json({ message: 'Accès refusé' });
  }
  res.json(s);
});
app.post('/api/students', requireRole(...ADMIN_ROLES), (req, res) => {
  const nom = safeStr(req.body?.nom, 80);
  const prenom = safeStr(req.body?.prenom, 80);
  const email = safeStr(req.body?.email, 180).toLowerCase();
  if (!nom || !prenom || !EMAIL_RE.test(email)) return res.status(400).json({ message: 'Nom, prénom et email valide requis' });
  const id = uid('s');
  const groupeObj = resolveGroupObj(req.body.groupeId);
  const rawAvg = req.body.moyenne !== '' && req.body.moyenne !== undefined ? Number(req.body.moyenne) : null;
  const entry = {
    _id: id,
    id,
    nom,
    prenom,
    email,
    telephone: safeStr(req.body.telephone, 30),
    CIN: safeStr(req.body.CIN, 20),
    specialite: safeStr(req.body.specialite, 40),
    niveau: safeStr(req.body.niveau, 10),
    groupeId: groupeObj,
    groupe: groupeObj?.nom || '',
    departement: groupeObj?.departement || 'Informatique',
    anneeUniversitaire: safeStr(req.body.anneeUniversitaire, 20) || '2025-2026',
    statut: ['ACTIF', 'INACTIF', 'RISQUE'].includes(req.body.statut) ? req.body.statut : 'ACTIF',
    moyenne: rawAvg !== null && Number.isFinite(rawAvg) ? Math.min(20, Math.max(0, rawAvg)) : null,
    credits: Number.isFinite(Number(req.body.credits)) ? Math.min(30, Math.max(0, Number(req.body.credits))) : 20,
    isActive: req.body.statut !== 'INACTIF',
    createdAt: nowIso(),
  };
  students.unshift(entry);
  res.status(201).json(entry);
});
const updateStudent = (req, res) => {
  const idx = students.findIndex((x) => x.id === req.params.id || x._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Étudiant non trouvé' });
  const allowed = pick(req.body, ['nom', 'prenom', 'email', 'telephone', 'CIN', 'specialite', 'niveau', 'anneeUniversitaire', 'statut', 'moyenne', 'credits']);
  if (allowed.moyenne !== undefined && allowed.moyenne !== '') {
    const val = Number(allowed.moyenne);
    if (Number.isFinite(val)) allowed.moyenne = Math.min(20, Math.max(0, val));
  }
  const groupeObj = req.body.groupeId !== undefined ? resolveGroupObj(req.body.groupeId) : students[idx].groupeId;
  students[idx] = {
    ...students[idx],
    ...allowed,
    groupeId: groupeObj,
    groupe: groupeObj?.nom || students[idx].groupe,
    departement: groupeObj?.departement || students[idx].departement,
    isActive: (allowed.statut ?? students[idx].statut) !== 'INACTIF',
  };
  res.json(students[idx]);
};
app.put('/api/students/:id', requireRole(...ADMIN_ROLES), updateStudent);
app.patch('/api/students/:id', requireRole(...ADMIN_ROLES), updateStudent);
app.delete('/api/students/:id', requireRole(...ADMIN_ROLES), (req, res) => {
  const idx = students.findIndex((x) => x.id === req.params.id || x._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Étudiant non trouvé' });
  students.splice(idx, 1);
  res.status(204).end();
});

app.get('/api/groupes', (_req, res) => res.json(groupes));
app.post('/api/groupes', requireRole(...ADMIN_ROLES), (req, res) => {
  const id = uid('grp');
  const entry = { _id: id, id, ...pick(req.body, ['nom', 'departement', 'niveau', 'specialite', 'effectif']) };
  groupes.push(entry);
  res.status(201).json(entry);
});
const updateGroupe = (req, res) => {
  const idx = groupes.findIndex((g) => g.id === req.params.id || g._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Groupe non trouvé' });
  groupes[idx] = { ...groupes[idx], ...pick(req.body, ['nom', 'departement', 'niveau', 'specialite', 'effectif']) };
  res.json(groupes[idx]);
};
app.put('/api/groupes/:id', requireRole(...ADMIN_ROLES), updateGroupe);
app.patch('/api/groupes/:id', requireRole(...ADMIN_ROLES), updateGroupe);
app.delete('/api/groupes/:id', requireRole(...ADMIN_ROLES), (req, res) => {
  const idx = groupes.findIndex((g) => g.id === req.params.id || g._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Groupe non trouvé' });
  groupes.splice(idx, 1);
  res.status(204).end();
});

// ---- Enseignants ----
app.get('/api/enseignants', requireRole(...STAFF_ROLES), (_req, res) => res.json(enseignants));
app.post('/api/enseignants', requireRole(...ADMIN_ROLES), (req, res) => {
  const nom = safeStr(req.body?.nom, 80);
  const prenom = safeStr(req.body?.prenom, 80);
  const email = safeStr(req.body?.email, 180).toLowerCase();
  if (!nom || !prenom || !EMAIL_RE.test(email)) return res.status(400).json({ message: 'Nom, prénom et email valide requis' });
  const id = uid('t');
  const entry = {
    _id: id,
    id,
    nom,
    prenom,
    email,
    grade: safeStr(req.body?.grade, 80),
    departement: safeStr(req.body?.departement, 80) || 'Informatique',
    chargeHoraire: Number(req.body?.chargeHoraire) || 0,
    telephone: safeStr(req.body?.telephone, 30),
    statut: true,
    modules: Array.isArray(req.body?.modules) ? req.body.modules : [],
  };
  enseignants.push(entry);
  res.status(201).json(entry);
});
const updateEnseignant = (req, res) => {
  const idx = enseignants.findIndex((e) => e.id === req.params.id || e._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Enseignant non trouvé' });
  const allowed = pick(req.body, ['nom', 'prenom', 'email', 'grade', 'departement', 'chargeHoraire', 'telephone', 'statut', 'modules']);
  if (allowed.chargeHoraire !== undefined) allowed.chargeHoraire = Number(allowed.chargeHoraire) || 0;
  enseignants[idx] = { ...enseignants[idx], ...allowed };
  res.json(enseignants[idx]);
};
app.put('/api/enseignants/:id', requireRole(...ADMIN_ROLES), updateEnseignant);
app.patch('/api/enseignants/:id', requireRole(...ADMIN_ROLES), updateEnseignant);
app.delete('/api/enseignants/:id', requireRole(...ADMIN_ROLES), (req, res) => {
  const idx = enseignants.findIndex((e) => e.id === req.params.id || e._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Enseignant non trouvé' });
  enseignants.splice(idx, 1);
  res.status(204).end();
});

// ---- Cours, Notes, Absences ----
app.get('/api/cours', (req, res) => {
  if (req.query.enseignantId) {
    return res.json(cours.filter((c) => c.enseignantId === req.query.enseignantId));
  }
  res.json(cours);
});
app.post('/api/cours', requireRole(...ADMIN_ROLES, 'ENSEIGNANT'), (req, res) => {
  const id = uid('c');
  const allowed = pick(req.body, ['intitule', 'type', 'credits', 'duree', 'dateHeure', 'enseignantId', 'groupeId', 'semestre']);
  const entry = { _id: id, id, ...allowed, dateHeure: allowed.dateHeure || nowIso(), duree: Number(allowed.duree) || 90 };
  cours.push(entry);
  res.status(201).json(entry);
});
const updateCours = (req, res) => {
  const idx = cours.findIndex((c) => c.id === req.params.id || c._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Cours non trouvé' });
  cours[idx] = { ...cours[idx], ...pick(req.body, ['intitule', 'type', 'credits', 'duree', 'dateHeure', 'enseignantId', 'groupeId', 'semestre']) };
  res.json(cours[idx]);
};
app.put('/api/cours/:id', requireRole(...ADMIN_ROLES, 'ENSEIGNANT'), updateCours);
app.patch('/api/cours/:id', requireRole(...ADMIN_ROLES, 'ENSEIGNANT'), updateCours);
app.delete('/api/cours/:id', requireRole(...ADMIN_ROLES, 'ENSEIGNANT'), (req, res) => {
  const idx = cours.findIndex((c) => c.id === req.params.id || c._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Cours non trouvé' });
  cours.splice(idx, 1);
  res.status(204).end();
});

app.get('/api/notes', (req, res) => {
  if (req.user.role === 'ETUDIANT') {
    return res.json(notes.filter((n) => n.etudiantId === req.user.id));
  }
  if (req.query.studentId) {
    return res.json(notes.filter((n) => n.etudiantId === req.query.studentId));
  }
  res.json(notes);
});
app.post('/api/notes', requireRole('ADMIN', 'ENSEIGNANT', 'AGENT_ADMINISTRATIF'), (req, res) => {
  const val = Number(req.body?.valeur);
  if (!Number.isFinite(val) || val < 0 || val > 20) {
    return res.status(400).json({ message: 'La note doit être comprise entre 0 et 20' });
  }
  const id = uid('n');
  const entry = {
    _id: id,
    id,
    etudiantId: safeStr(req.body.etudiantId, 60),
    coursId: safeStr(req.body.coursId, 60),
    valeur: val,
    session: safeStr(req.body.session, 30) || 'ordinaire',
    semestre: Number(req.body.semestre) || 1,
    anneeUniversitaire: safeStr(req.body.anneeUniversitaire, 20) || '2025-2026',
    createdAt: nowIso(),
  };
  notes.unshift(entry);
  res.status(201).json(entry);
});
const updateNote = (req, res) => {
  const idx = notes.findIndex((n) => n.id === req.params.id || n._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Note non trouvée' });
  const allowed = pick(req.body, ['valeur', 'session', 'semestre']);
  if (allowed.valeur !== undefined) {
    const val = Number(allowed.valeur);
    if (!Number.isFinite(val) || val < 0 || val > 20) {
      return res.status(400).json({ message: 'La note doit être comprise entre 0 et 20' });
    }
    allowed.valeur = val;
  }
  notes[idx] = { ...notes[idx], ...allowed };
  res.json(notes[idx]);
};
app.put('/api/notes/:id', requireRole('ADMIN', 'ENSEIGNANT', 'AGENT_ADMINISTRATIF'), updateNote);
app.patch('/api/notes/:id', requireRole('ADMIN', 'ENSEIGNANT', 'AGENT_ADMINISTRATIF'), updateNote);
app.delete('/api/notes/:id', requireRole('ADMIN', 'ENSEIGNANT', 'AGENT_ADMINISTRATIF'), (req, res) => {
  const idx = notes.findIndex((n) => n.id === req.params.id || n._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Note non trouvée' });
  notes.splice(idx, 1);
  res.status(204).end();
});

app.get('/api/absences', (req, res) => {
  if (req.user.role === 'ETUDIANT') {
    return res.json(absences.filter((a) => a.etudiantId === req.user.id));
  }
  res.json(absences);
});
app.post('/api/absences', requireRole('ADMIN', 'ENSEIGNANT', 'AGENT_ADMINISTRATIF'), (req, res) => {
  const id = uid('a');
  const entry = {
    _id: id,
    id,
    etudiantId: safeStr(req.body?.etudiantId, 60),
    coursId: safeStr(req.body?.coursId, 60),
    date: req.body?.date || nowIso(),
    type: safeStr(req.body?.type, 30) || 'absence',
    justifiee: Boolean(req.body?.justifiee),
    createdAt: nowIso(),
  };
  absences.unshift(entry);
  res.status(201).json(entry);
});
const updateAbsence = (req, res) => {
  const idx = absences.findIndex((a) => a.id === req.params.id || a._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Absence non trouvée' });
  absences[idx] = { ...absences[idx], ...pick(req.body, ['date', 'type', 'justifiee']) };
  res.json(absences[idx]);
};
app.put('/api/absences/:id', requireRole('ADMIN', 'ENSEIGNANT', 'AGENT_ADMINISTRATIF'), updateAbsence);
app.patch('/api/absences/:id', requireRole('ADMIN', 'ENSEIGNANT', 'AGENT_ADMINISTRATIF'), updateAbsence);
app.delete('/api/absences/:id', requireRole('ADMIN', 'ENSEIGNANT', 'AGENT_ADMINISTRATIF'), (req, res) => {
  const idx = absences.findIndex((a) => a.id === req.params.id || a._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Absence non trouvée' });
  absences.splice(idx, 1);
  res.status(204).end();
});

// ---- Rooms & Schedules ----
app.get('/api/rooms', (_req, res) => res.json(rooms));
app.post('/api/rooms', requireRole(...ADMIN_ROLES), (req, res) => {
  const capacity = Number(req.body?.capacity);
  if (!safeStr(req.body?.name, 80) || !Number.isFinite(capacity) || capacity <= 0) {
    return res.status(400).json({ message: 'Nom et capacité positive requis' });
  }
  const id = uid('r');
  const entry = { _id: id, id, name: safeStr(req.body.name, 80), type: safeStr(req.body.type, 40) || 'Salle TD', capacity, building: safeStr(req.body.building, 60) };
  rooms.push(entry);
  res.status(201).json(entry);
});
const updateRoom = (req, res) => {
  const idx = rooms.findIndex((r) => r.id === req.params.id || r._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Salle non trouvée' });
  const updates = pick(req.body, ['name', 'type', 'capacity', 'building']);
  if (updates.capacity !== undefined) {
    const cap = Number(updates.capacity);
    if (!Number.isFinite(cap) || cap <= 0) return res.status(400).json({ message: 'Capacité invalide' });
    updates.capacity = cap;
  }
  rooms[idx] = { ...rooms[idx], ...updates };
  res.json(rooms[idx]);
};
app.put('/api/rooms/:id', requireRole(...ADMIN_ROLES), updateRoom);
app.patch('/api/rooms/:id', requireRole(...ADMIN_ROLES), updateRoom);
app.delete('/api/rooms/:id', requireRole(...ADMIN_ROLES), (req, res) => {
  const idx = rooms.findIndex((r) => r.id === req.params.id || r._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Salle non trouvée' });
  rooms.splice(idx, 1);
  res.status(204).end();
});

app.get('/api/schedules', (_req, res) => res.json(schedules));
app.post('/api/schedules', requireRole(...ADMIN_ROLES), (req, res) => {
  const id = uid('sch');
  const allowed = pick(req.body, ['title', 'type', 'group', 'teacherId', 'roomId', 'startTime', 'endTime']);
  const roomObj = resolveRoomObj(req.body?.roomId || req.body?.room);
  const entry = { _id: id, id, ...allowed, room: roomObj };
  schedules.push(entry);
  res.status(201).json(entry);
});
const updateSchedule = (req, res) => {
  const idx = schedules.findIndex((s) => s.id === req.params.id || s._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Séance non trouvée' });
  const allowed = pick(req.body, ['title', 'type', 'group', 'teacherId', 'roomId', 'startTime', 'endTime']);
  const roomObj = req.body?.roomId ? resolveRoomObj(req.body.roomId) : schedules[idx].room;
  schedules[idx] = { ...schedules[idx], ...allowed, room: roomObj };
  res.json(schedules[idx]);
};
app.put('/api/schedules/:id', requireRole(...ADMIN_ROLES), updateSchedule);
app.patch('/api/schedules/:id', requireRole(...ADMIN_ROLES), updateSchedule);
app.delete('/api/schedules/:id', requireRole(...ADMIN_ROLES), (req, res) => {
  const idx = schedules.findIndex((s) => s.id === req.params.id || s._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Séance non trouvée' });
  schedules.splice(idx, 1);
  res.status(204).end();
});

// ---- Dashboard Config, Stats, Alerts, Preferences ----
app.get('/api/dashboard-config/stats', (_req, res) => {
  const docCount = candidats.reduce((sum, c) => sum + (c.documents?.length || 0), 0);
  res.json({
    studentCount: students.length,
    alertCount: alerts.filter((a) => a.isActive).length,
    pendingFormsCount: forms.filter((f) => f.statut === 'publie' || f.statut === 'actif').length,
    docCount,
    candidatCount: candidats.length,
    absencesCount: absences.length,
  });
});

app.get('/api/dashboard-config/alerts', (req, res) => {
  const userId = String(req.user.id || '');
  res.json(
    alerts.map((a) => ({
      ...a,
      _id: a._id,
      readBy: a.readBy || [],
      read: (a.readBy || []).includes(userId),
    })),
  );
});

app.post('/api/dashboard-config/alerts/:id/read', (req, res) => {
  const userId = String(req.user.id);
  const alert = alerts.find((a) => a._id === req.params.id || a.id === req.params.id);
  if (alert && !alert.readBy.includes(userId)) {
    alert.readBy.push(userId);
  }
  res.json({ success: true });
});

app.post('/api/dashboard-config/alerts/read-all', (req, res) => {
  const userId = String(req.user.id);
  for (const a of alerts) {
    if (!a.readBy.includes(userId)) a.readBy.push(userId);
  }
  res.json({ success: true });
});

app.get('/api/dashboard-config/preferences/:userId', (req, res) => {
  if (req.user.id !== req.params.userId && req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Accès refusé' });
  }
  res.json(userPreferences.get(req.params.userId) || { userId: req.params.userId, notifications: { email: true, push: true, absences: true, notes: false, alertes: true, messages: true } });
});
const savePrefs = (req, res) => {
  if (req.user.id !== req.params.userId && req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Accès refusé' });
  }
  const existing = userPreferences.get(req.params.userId) || { userId: req.params.userId };
  const updated = { ...existing, notifications: pick(req.body?.notifications, ['email', 'push', 'absences', 'notes', 'alertes', 'messages']) };
  userPreferences.set(req.params.userId, updated);
  res.json(updated);
};
app.put('/api/dashboard-config/preferences/:userId', savePrefs);
app.post('/api/dashboard-config/preferences/:userId', savePrefs);

app.get('/api/dashboard-config/student-profile/:studentId', requireRole(...STAFF_ROLES, 'ETUDIANT'), (req, res) => {
  const sid = req.params.studentId;
  if (req.user.role === 'ETUDIANT' && req.user.id !== sid) {
    return res.status(403).json({ message: 'Accès refusé' });
  }
  const student = students.find((s) => s.id === sid || s._id === sid);
  if (!student) return res.status(404).json({ message: 'Étudiant non trouvé' });
  const coursMap = Object.fromEntries(cours.map((c) => [c.id, c.intitule]));
  res.json({
    student,
    notes: notes.filter((n) => n.etudiantId === sid).map((n) => ({ ...n, coursIntitule: coursMap[n.coursId] || '—' })),
    absences: absences.filter((a) => a.etudiantId === sid).map((a) => ({ ...a, coursIntitule: coursMap[a.coursId] || '—' })),
    alerts: alerts.filter((a) => !student.groupeId || a.groupeId === student.groupeId.id),
  });
});

app.get('/api/dashboard-config/:userId', (req, res) => {
  res.json(dashboardConfigs.get(req.params.userId) || { userId: req.params.userId, widgets: [] });
});
app.post('/api/dashboard-config', (req, res) => {
  const userId = String(req.user.id);
  const widgets = Array.isArray(req.body?.widgets) ? req.body.widgets : [];
  const config = { userId, widgets };
  dashboardConfigs.set(userId, config);
  res.json(config);
});

app.get('/api/alerts', (_req, res) => res.json(alerts));
app.get('/api/notifications', (_req, res) => res.json(notifications));
app.post('/api/notifications', requireRole(...ADMIN_ROLES, 'ENSEIGNANT'), (req, res) => {
  const id = uid('notif');
  const entry = { _id: id, id, ...pick(req.body, ['titre', 'message', 'type', 'cible']), createdAt: nowIso() };
  notifications.unshift(entry);
  res.status(201).json(entry);
});

app.get('/api/paiements', requireRole(...ADMIN_ROLES, 'DIRECTION'), (_req, res) => res.json(paiements));
app.post('/api/paiements', requireRole(...ADMIN_ROLES), (req, res) => {
  const montant = Number(req.body?.montant);
  if (!Number.isFinite(montant) || montant <= 0) return res.status(400).json({ message: 'Montant invalide' });
  const id = uid('pay');
  const entry = { _id: id, id, ...pick(req.body, ['etudiantId', 'statut', 'date', 'motif']), montant };
  paiements.unshift(entry);
  res.status(201).json(entry);
});

// ---- Candidats, Postes, Candidatures ----
app.get('/api/candidats', (req, res) => {
  if (req.user.role === 'CANDIDAT') {
    return res.json(candidats.filter((c) => c.email.toLowerCase() === req.user.email.toLowerCase()));
  }
  res.json(candidats);
});
app.post('/api/candidats', requireRole(...ADMIN_ROLES), (req, res) => {
  const id = uid('cand');
  const entry = { _id: id, id, documents: [], statut: true, createdAt: nowIso(), ...pick(req.body, ['nom', 'prenom', 'email', 'CIN', 'telephone']) };
  candidats.unshift(entry);
  res.status(201).json(entry);
});
app.post('/api/candidats/:id/documents', (req, res) => {
  const c = candidats.find((x) => x.id === req.params.id || x._id === req.params.id);
  if (!c) return res.status(404).json({ message: 'Candidat non trouvé' });
  if (req.user.role === 'CANDIDAT' && c.email.toLowerCase() !== req.user.email.toLowerCase()) {
    return res.status(403).json({ message: 'Accès refusé' });
  }
  const doc = {
    _id: uid('doc'),
    type: safeStr(req.body?.type, 40) || 'ATTESTATION',
    size: safeStr(req.body?.size, 20) || '1.0 MB',
    fichierURL: safeStr(req.body?.fichierURL, 240),
    dateGeneration: nowIso(),
  };
  c.documents = c.documents || [];
  c.documents.push(doc);
  res.status(201).json(doc);
});
app.delete('/api/candidats/:id/documents/:docId', requireRole(...ADMIN_ROLES), (req, res) => {
  const c = candidats.find((x) => x.id === req.params.id || x._id === req.params.id);
  if (!c) return res.status(404).json({ message: 'Candidat non trouvé' });
  const idx = (c.documents || []).findIndex((d) => d._id === req.params.docId || d.id === req.params.docId);
  if (idx === -1) return res.status(404).json({ message: 'Document non trouvé' });
  c.documents.splice(idx, 1);
  res.status(204).end();
});

app.get('/api/postes', (_req, res) => res.json(postes));
app.post('/api/postes', requireRole(...ADMIN_ROLES), (req, res) => {
  const id = uid('p');
  const entry = { _id: id, id, statut: 'OUVERT', createdAt: nowIso(), ...pick(req.body, ['titre', 'departement', 'description', 'dateLimite']) };
  postes.unshift(entry);
  res.status(201).json(entry);
});
app.get('/api/postes/:id/resultats', requireRole(...ADMIN_ROLES, 'DIRECTION'), (req, res) => {
  res.json(posteResults.get(req.params.id) || null);
});
app.post('/api/postes/:id/cloturer', requireRole(...ADMIN_ROLES), (req, res) => {
  const related = candidatures.filter((c) => (c.poste?._id || c.poste) === req.params.id);
  const result = {
    posteId: req.params.id,
    analyzedAt: nowIso(),
    ranking: related.map((c, idx) => ({
      candidatId: c.candidat?._id || c.candidat,
      nom: c.candidat ? `${c.candidat.prenom} ${c.candidat.nom}` : `Candidat ${idx + 1}`,
      score: c.score ?? 75 - idx * 10,
      decision: (c.score ?? 75 - idx * 10) >= 70 ? 'ACCEPTE' : 'EN_ETUDE',
    })),
  };
  posteResults.set(req.params.id, result);
  res.json(result);
});

app.get('/api/candidatures', (req, res) => {
  if (req.user.role === 'CANDIDAT') {
    return res.json(candidatures.filter((c) => c.candidat?.email?.toLowerCase() === req.user.email.toLowerCase()));
  }
  res.json(candidatures);
});
app.post('/api/candidatures', requireRole('CANDIDAT', ...ADMIN_ROLES), (req, res) => {
  const id = uid('cu');
  const poste = postes.find((p) => p._id === req.body?.poste || p.id === req.body?.poste);
  const candidat = candidats.find((c) => c._id === req.body?.candidat || c.id === req.body?.candidat);
  if (!poste || !candidat) return res.status(400).json({ message: 'Poste ou candidat invalide' });
  const entry = { _id: id, id, poste, candidat, statut: 'NOUVEAU', score: 70, remarques: safeStr(req.body?.remarques, 500), createdAt: nowIso() };
  candidatures.unshift(entry);
  res.status(201).json(entry);
});

// ---- Forms & Polls ----
app.get('/api/forms', (req, res) => {
  if (req.query.statut) return res.json(forms.filter((f) => f.statut === req.query.statut));
  res.json(forms);
});
app.post('/api/forms', requireRole(...ADMIN_ROLES), (req, res) => {
  const id = uid('f');
  const entry = { _id: id, id, responses: [], statut: 'brouillon', createdAt: nowIso(), ...pick(req.body, ['titre', 'description', 'categorie', 'cible', 'statut', 'fields']) };
  forms.unshift(entry);
  res.status(201).json(entry);
});
app.put('/api/forms/:id', requireRole(...ADMIN_ROLES), (req, res) => {
  const idx = forms.findIndex((f) => f._id === req.params.id || f.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Formulaire non trouvé' });
  forms[idx] = { ...forms[idx], ...pick(req.body, ['titre', 'description', 'categorie', 'cible', 'statut', 'fields']) };
  res.json(forms[idx]);
});
app.delete('/api/forms/:id', requireRole(...ADMIN_ROLES), (req, res) => {
  const idx = forms.findIndex((f) => f._id === req.params.id || f.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Formulaire non trouvé' });
  forms.splice(idx, 1);
  res.status(204).end();
});
app.post('/api/forms/:id/responses', (req, res) => {
  const form = forms.find((f) => f._id === req.params.id || f.id === req.params.id);
  if (!form) return res.status(404).json({ message: 'Formulaire non trouvé' });
  const entry = { id: uid('fr'), userId: req.user.id, answers: req.body?.answers && typeof req.body.answers === 'object' ? req.body.answers : {}, createdAt: nowIso() };
  form.responses.push(entry);
  res.status(201).json(entry);
});
app.get('/api/forms/:id/stats', requireRole(...ADMIN_ROLES, 'DIRECTION'), (req, res) => {
  const form = forms.find((f) => f._id === req.params.id || f.id === req.params.id);
  if (!form) return res.status(404).json({ message: 'Formulaire non trouvé' });
  res.json(computeFormStats(form));
});

app.get('/api/polls', (req, res) => {
  if (req.query.statut) return res.json(polls.filter((p) => p.statut === req.query.statut));
  res.json(polls);
});
app.post('/api/polls', requireRole(...ADMIN_ROLES), (req, res) => {
  const id = uid('po');
  const entry = { _id: id, id, responses: [], statut: 'brouillon', createdAt: nowIso(), ...pick(req.body, ['titre', 'description', 'cible', 'anonymous', 'statut', 'questions']) };
  polls.unshift(entry);
  res.status(201).json(entry);
});
app.put('/api/polls/:id', requireRole(...ADMIN_ROLES), (req, res) => {
  const idx = polls.findIndex((p) => p._id === req.params.id || p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Sondage non trouvé' });
  polls[idx] = { ...polls[idx], ...pick(req.body, ['titre', 'description', 'cible', 'anonymous', 'statut', 'questions']) };
  res.json(polls[idx]);
});
app.delete('/api/polls/:id', requireRole(...ADMIN_ROLES), (req, res) => {
  const idx = polls.findIndex((p) => p._id === req.params.id || p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Sondage non trouvé' });
  polls.splice(idx, 1);
  res.status(204).end();
});
app.post('/api/polls/:id/responses', (req, res) => {
  const poll = polls.find((p) => p._id === req.params.id || p.id === req.params.id);
  if (!poll) return res.status(404).json({ message: 'Sondage non trouvé' });
  const entry = { id: uid('pr'), userId: poll.anonymous ? null : req.user.id, answers: req.body?.answers && typeof req.body.answers === 'object' ? req.body.answers : {}, createdAt: nowIso() };
  poll.responses.push(entry);
  res.status(201).json(entry);
});
app.get('/api/polls/:id/stats', requireRole(...ADMIN_ROLES, 'DIRECTION'), (req, res) => {
  const poll = polls.find((p) => p._id === req.params.id || p.id === req.params.id);
  if (!poll) return res.status(404).json({ message: 'Sondage non trouvé' });
  res.json(computePollStats(poll));
});

// ---- Risk Agent & Assistant ----
app.post('/api/risk/run', requireRole(...ADMIN_ROLES, 'DIRECTION', 'CHEF_DEPARTEMENT'), (_req, res) => {
  const atRisk = students.filter((s) => s.statut === 'RISQUE' || Number(s.moyenne) < 10);
  res.json({
    generatedAt: nowIso(),
    totalAnalyzed: students.length,
    highRiskCount: atRisk.length,
    students: atRisk.map((s) => ({
      id: s.id,
      name: `${s.prenom} ${s.nom}`,
      group: s.groupe,
      moyenne: s.moyenne,
      riskScore: Math.min(95, Math.max(40, Math.round((12 - Number(s.moyenne || 10)) * 18))),
      level: 'Élevé',
      recommendation: 'Planifier un entretien pédagogique et un suivi des absences.',
    })),
  });
});

app.post('/api/assistant/question', (req, res) => {
  const question = safeStr(req.body?.question, 500);
  const qLower = question.toLowerCase();
  let answer =
    'Je fonctionne actuellement en mode local de démonstration. Vous pouvez consulter les onglets Documents, Absences, Notes et Planning pour accéder aux données de la FSB.';
  if (qLower.includes('document')) {
    answer =
      'Pour une demande administrative (attestation d’inscription, relevé de notes, convention de stage), rendez-vous dans la rubrique Documents pour déposer ou télécharger vos justificatifs.';
  } else if (qLower.includes('absence')) {
    answer =
      'Les absences sont suivies par séance dans le module Absences. Au-delà de 3 absences non justifiées dans un module, une alerte est automatiquement signalée à la scolarité.';
  } else if (qLower.includes('difficult') || qLower.includes('risque')) {
    answer =
      'Un étudiant en difficulté est détecté à partir de sa moyenne et de ses absences non justifiées. Un accompagnement pédagogique (entretien + rattrapage) est recommandé.';
  }
  res.json({
    answer,
    sources: [
      { source: 'reglement-interieur', title: 'Règlement intérieur FSB', excerpt: 'Guide des procédures administratives' },
    ],
  });
});

// ---- Student requests store endpoints ----
app.get('/api/reclamations', (req, res) => {
  res.json(req.query.studentId ? reclamations.filter((r) => r.studentId === String(req.query.studentId)) : reclamations);
});
app.post('/api/reclamations', (req, res) => {
  const entry = { id: uid('rec'), ...pick(req.body, ['studentId', 'type', 'objet', 'description', 'statut']), createdAt: nowIso() };
  reclamations.unshift(entry);
  res.status(201).json(entry);
});

app.get('/api/document-requests', (req, res) => {
  res.json(req.query.studentId ? documentRequests.filter((r) => r.studentId === String(req.query.studentId)) : documentRequests);
});
app.post('/api/document-requests', (req, res) => {
  const entry = { id: uid('req'), ...pick(req.body, ['studentId', 'type', 'motif', 'statut']), createdAt: nowIso() };
  documentRequests.unshift(entry);
  res.status(201).json(entry);
});

app.get('/api/absence-justifications', (req, res) => {
  res.json(req.query.studentId ? absenceJustifications.filter((r) => r.studentId === String(req.query.studentId)) : absenceJustifications);
});
app.post('/api/absence-justifications', (req, res) => {
  const entry = { id: uid('just'), ...pick(req.body, ['studentId', 'date', 'matiere', 'motif', 'fileName', 'statut']), createdAt: nowIso() };
  absenceJustifications.unshift(entry);
  res.status(201).json(entry);
});

app.get('/api/document-uploads', (req, res) => {
  res.json(req.query.studentId ? documentUploads.filter((r) => r.studentId === String(req.query.studentId)) : documentUploads);
});
app.post('/api/document-uploads', (req, res) => {
  const entry = { id: uid('upload'), ...pick(req.body, ['studentId', 'name', 'type', 'size']), createdAt: nowIso() };
  documentUploads.unshift(entry);
  res.status(201).json(entry);
});

app.get('/api/account-profiles/:userId', (req, res) => {
  if (req.user.id !== req.params.userId && req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Accès refusé' });
  }
  res.json(accountProfiles.get(req.params.userId) || null);
});
app.put('/api/account-profiles/:userId', (req, res) => {
  if (req.user.id !== req.params.userId && req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Accès refusé' });
  }
  const payload = { userId: req.params.userId, ...pick(req.body, ['bio', 'adresse', 'telephone', 'avatar']), updatedAt: nowIso() };
  accountProfiles.set(req.params.userId, payload);
  res.json(payload);
});

// Fallback for any unhandled API route (Express 5 compatible)
app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'Route API introuvable' });
});

// Central JSON error handler
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Corps JSON invalide' });
  }
  return res.status(500).json({ message: 'Erreur interne du serveur' });
});

// ---------------------------------------------------------------------------
// Frontend serving (Vite middleware in dev, static frontend/dist in prod)
// ---------------------------------------------------------------------------
async function start() {
  const distDir = path.resolve(__dirname, 'frontend', 'dist');
  const hasDist = fs.existsSync(path.join(distDir, 'index.html'));

  if (isProd || hasDist) {
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const frontendRequire = createRequire(path.resolve(__dirname, 'frontend', 'package.json'));
    const viteEntry = frontendRequire.resolve('vite');
    const { createServer: createViteServer } = await import(pathToFileURL(viteEntry).href);
    const vite = await createViteServer({
      root: path.resolve(__dirname, 'frontend'),
      configFile: path.resolve(__dirname, 'frontend', 'vite.config.js'),
      server: {
        middlewareMode: true,
        hmr: false,
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FSB EduCRM server listening on http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
