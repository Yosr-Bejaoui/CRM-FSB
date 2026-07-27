// ============================================================
// Risk Run Orchestrator
// Ties together: detect → generate email → send → report results.
// Shared by the manual trigger route and the scheduled cron job,
// so both paths behave identically.
// ============================================================

import { evaluateStudent } from '../../services/riskEngine.js';
import { generateRiskEmailBody } from '../../services/groqClient.js';
import { sendRiskAlertEmail } from '../../services/mailer.js';

const DEFAULT_BASE_URL = process.env.RISK_AGENT_BACKEND_URL || 'http://localhost:5000';

async function fetchJson(url, fetchImpl = globalThis.fetch) {
  try {
    const response = await fetchImpl(url);

    if (!response || !response.ok) {
      const bodyText = await response?.text?.().catch(() => '');
      throw new Error(`Backend returned ${response?.status || 'unknown'} for ${url}${bodyText ? `: ${bodyText}` : ''}`);
    }

    return response.json();
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Backend returned')) {
      throw error;
    }

    const cause = error?.cause?.code || error?.code || error?.message || String(error);
    throw new Error(`Unable to reach the CRM backend at ${url}. Make sure the backend is running and reachable at the configured URL. Details: ${cause}`);
  }
}

/**
 * Fetches the student dataset to evaluate from the real backend.
 */
export async function loadStudents(options = {}) {
  const baseUrl = options.baseUrl || DEFAULT_BASE_URL;
  const fetchImpl = options.fetchImpl || globalThis.fetch;

  if (!fetchImpl) {
    throw new Error('No fetch implementation available for real data loading');
  }

  const candidateEndpoints = [`${baseUrl}/api/risk/students`, `${baseUrl}/api/students`];
  let lastError;

  for (const endpoint of candidateEndpoints) {
    try {
      const studentsResponse = await fetchJson(endpoint, fetchImpl);
      const students = Array.isArray(studentsResponse) ? studentsResponse : [];

      return students
        .filter((student) => student && (student.id || student._id))
        .map((student) => ({
          id: student.id || student._id,
          nom: student.nom,
          prenom: student.prenom,
          email: student.email,
          notes: Array.isArray(student.notes) ? student.notes : [],
          absences: Number(student.absences || 0),
        }));
    } catch (error) {
      lastError = error;
      const message = error?.message || '';
      if (!message.includes('Backend returned 404') && !message.includes('Not Found')) {
        throw error;
      }
    }
  }

  throw lastError || new Error('Unable to load students from the CRM backend');
}

/**
 * Runs the full pipeline once. Returns a summary report.
 */
export async function runRiskCheck() {
  const students = await loadStudents();
  const evaluatedStudents = students.map((student) => evaluateStudent(student));
  const atRiskStudents = evaluatedStudents.filter((student) => student.isAtRisk);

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
    students: evaluatedStudents.map((student) => ({
      studentId: student.studentId,
      nom: student.nom,
      prenom: student.prenom,
      email: student.email,
      averageGrade: student.averageGrade,
      absences: student.absences,
      triggered: student.isAtRisk,
      reasons: student.reasons,
    })),
    triggeredStudents: atRiskStudents.map((student) => ({
      studentId: student.studentId,
      nom: student.nom,
      prenom: student.prenom,
      email: student.email,
      averageGrade: student.averageGrade,
      absences: student.absences,
      reasons: student.reasons,
    })),
    results,
    ranAt: new Date().toISOString(),
  };
}