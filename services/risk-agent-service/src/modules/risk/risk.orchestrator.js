// ============================================================
// Risk Run Orchestrator
// Ties together: detect → generate email → send → report results.
// Shared by the manual trigger route and the scheduled cron job,
// so both paths behave identically.
// ============================================================

import mongoose from 'mongoose';
import { mockStudents } from '../../data/mockStudents.js';
import { detectAtRiskStudents } from '../../services/riskEngine.js';
import { generateRiskEmailBody } from '../../services/groqClient.js';
import { sendRiskAlertEmail } from '../../services/mailer.js';

const getCollection = (name) => mongoose.connection.db?.collection(name);

/**
 * Fetches the student dataset to evaluate.
 * Real mode: fetches from MongoDB Student, Note, Absence collections.
 * Mock mode: returns hardcoded data.
 */
async function loadStudents() {
  const useMockData = process.env.USE_MOCK_DATA === 'true';
  if (useMockData) return mockStudents;

  if (!mongoose.connection.readyState) {
    console.warn('[risk-agent] MongoDB not connected — falling back to mock data');
    return mockStudents;
  }

  try {
    const studentsCol = getCollection('Student');
    const notesCol = getCollection('Note');
    const absencesCol = getCollection('Absence');

    const rawStudents = await studentsCol.find({ isActive: { $ne: false } }).toArray();
    if (!rawStudents.length) return mockStudents;

    const studentIds = rawStudents.map((s) => String(s._id));

    const allNotes = await notesCol.find({ etudiantId: { $in: studentIds } }).toArray();
    const allAbsences = await absencesCol.find({ etudiantId: { $in: studentIds } }).toArray();

    const notesByStudent = {};
    for (const n of allNotes) {
      const sid = String(n.etudiantId);
      if (!notesByStudent[sid]) notesByStudent[sid] = [];
      if (typeof n.valeur === 'number') notesByStudent[sid].push(n.valeur);
    }

    const absencesByStudent = {};
    for (const a of allAbsences) {
      const sid = String(a.etudiantId);
      if (!absencesByStudent[sid]) absencesByStudent[sid] = { total: 0, unjustified: 0 };
      absencesByStudent[sid].total++;
      if (!a.justifiee) absencesByStudent[sid].unjustified++;
    }

    return rawStudents.map((s) => {
      const sid = String(s._id);
      const notes = notesByStudent[sid] || [];
      const absData = absencesByStudent[sid] || { total: 0, unjustified: 0 };
      return {
        id: sid,
        nom: s.nom,
        prenom: s.prenom,
        email: s.email || `${(s.prenom || '').toLowerCase()}.${(s.nom || '').toLowerCase()}@fsb.tn`,
        notes,
        absences: absData.unjustified || absData.total,
      };
    });
  } catch (err) {
    console.error('[risk-agent] Failed to load real data:', err.message);
    return mockStudents;
  }
}

/**
 * Runs the full pipeline once. Returns a summary report.
 */
export async function runRiskCheck() {
  const students = await loadStudents();
  const atRiskStudents = detectAtRiskStudents(students);

  console.log(`[risk-agent] Checked ${students.length} students, ${atRiskStudents.length} flagged at risk`);

  const results = [];

  for (const riskResult of atRiskStudents) {
    const emailBody = await generateRiskEmailBody(riskResult);
    const sendResult = await sendRiskAlertEmail(riskResult, emailBody);

    results.push({
      studentId: riskResult.studentId,
      nom: riskResult.nom,
      prenom: riskResult.prenom,
      email: riskResult.email,
      averageGrade: riskResult.averageGrade,
      absences: riskResult.absences,
      reasons: riskResult.reasons,
      emailSent: sendResult.success,
      emailError: sendResult.error || null,
    });
  }

  return {
    totalStudentsChecked: students.length,
    totalAtRisk: atRiskStudents.length,
    results,
    ranAt: new Date().toISOString(),
    thresholds: { averageGradeBelow: 10, absencesAtOrAbove: 5 },
  };
}
