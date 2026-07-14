// ============================================================
// Risk Engine — deterministic rule-based "at risk" detection
// ============================================================
// Deliberately NOT using the LLM to decide who is at risk.
// Groq is only used later to draft the email wording.
// Keeping detection rule-based means:
//   - it's testable without hitting an external API
//   - it's predictable / explainable to a teacher or admin
//   - a Groq outage never blocks detection, only the email text
// ============================================================

const DEFAULT_THRESHOLDS = {
  averageGradeBelow: 10,   // out of 20 — below this counts as "at risk" on grades
  absencesAtOrAbove: 5,    // unjustified absences this term
};

function average(numbers) {
  if (!numbers || numbers.length === 0) return null;
  const sum = numbers.reduce((acc, n) => acc + n, 0);
  return sum / numbers.length;
}

/**
 * Evaluates a single student against the risk thresholds.
 * Returns a result object describing whether they're at risk and why.
 */
export function evaluateStudent(student, thresholds = DEFAULT_THRESHOLDS) {
  const avgGrade = average(student.notes);
  const reasons = [];

  const gradeAtRisk = avgGrade !== null && avgGrade < thresholds.averageGradeBelow;
  const attendanceAtRisk = student.absences >= thresholds.absencesAtOrAbove;

  if (gradeAtRisk) {
    reasons.push({
      type: 'grades',
      detail: `Moyenne de ${avgGrade.toFixed(1)}/20, en dessous du seuil de ${thresholds.averageGradeBelow}/20`,
    });
  }

  if (attendanceAtRisk) {
    reasons.push({
      type: 'attendance',
      detail: `${student.absences} absences non justifiées (seuil: ${thresholds.absencesAtOrAbove})`,
    });
  }

  return {
    studentId: student.id,
    nom: student.nom,
    prenom: student.prenom,
    email: student.email,
    averageGrade: avgGrade,
    absences: student.absences,
    isAtRisk: reasons.length > 0,
    reasons,
  };
}

/**
 * Evaluates a list of students, returns only those flagged at risk.
 */
export function detectAtRiskStudents(students, thresholds = DEFAULT_THRESHOLDS) {
  return students
    .map((s) => evaluateStudent(s, thresholds))
    .filter((result) => result.isAtRisk);
}

export { DEFAULT_THRESHOLDS };
