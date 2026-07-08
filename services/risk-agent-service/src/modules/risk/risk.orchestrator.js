// ============================================================
// Risk Run Orchestrator
// Ties together: detect → generate email → send → report results.
// Shared by the manual trigger route and the scheduled cron job,
// so both paths behave identically.
// ============================================================

import { mockStudents } from '../../data/mockStudents.js';
import { detectAtRiskStudents } from '../../services/riskEngine.js';
import { generateRiskEmailBody } from '../../services/groqClient.js';
import { sendRiskAlertEmail } from '../../services/mailer.js';

/**
 * Fetches the student dataset to evaluate.
 * Phase 1: mock data. Phase 2: replace this with HTTP calls to
 * academic-service (notes + absences) joined with user-service (email).
 *
 * NOTE: process.env.USE_MOCK_DATA is read here, inside the function,
 * rather than as a module-level constant. ES module imports are
 * resolved before index.js's dotenv.config() call runs, so a
 * top-level constant would freeze to `false` regardless of .env.
 */
async function loadStudents() {
  const useMockData = process.env.USE_MOCK_DATA === 'true';

  if (useMockData) {
    return mockStudents;
  }

  // TODO Phase 2: call academic-service + user-service over HTTP
  // and merge into the same shape mockStudents currently provides:
  // { id, nom, prenom, email, notes: number[], absences: number }
  throw new Error('Non-mock data source not implemented yet. Set USE_MOCK_DATA=true.');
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
  };
}