import test from 'node:test';
import assert from 'node:assert/strict';

import { loadStudents } from '../src/modules/risk/risk.orchestrator.js';

test('loadStudents merges real backend student, notes and absences data', async () => {
  const students = await loadStudents({
    baseUrl: 'http://backend.test',
    fetchImpl: async (url) => {
      if (url.endsWith('/api/risk/students') || url.endsWith('/api/students')) {
        return {
          ok: true,
          json: async () => [
            {
              id: 'student-1',
              nom: 'Ben',
              prenom: 'Ali',
              email: 'ali@example.com',
              notes: [14, 16],
              absences: 1,
            },
          ],
        };
      }

      throw new Error(`Unexpected URL: ${url}`);
    },
  });

  assert.equal(students.length, 1);
  assert.equal(students[0].id, 'student-1');
  assert.deepEqual(students[0].notes, [14, 16]);
  assert.equal(students[0].absences, 1);
});
