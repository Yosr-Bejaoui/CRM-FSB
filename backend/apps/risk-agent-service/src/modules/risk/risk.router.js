import express from 'express';
import { runRiskCheck } from './risk.orchestrator.js';

const router = express.Router();
const latestReport = { value: null };

// POST /run — manual trigger
router.post('/run', async (req, res) => {
  try {
    const report = await runRiskCheck();
    latestReport.value = report;
    res.status(200).json(report);
  } catch (error) {
    console.error('[risk-agent] Run failed:', error);
    const statusCode = error.message?.includes('Unable to reach the CRM backend') ? 502 : 500;
    res.status(statusCode).json({ error: error.message || 'Internal server error' });
  }
});

router.get('/results', (req, res) => {
  res.status(200).json(latestReport.value || { message: 'No report has been generated yet.' });
});

export default router;
