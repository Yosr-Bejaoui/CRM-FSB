import express from 'express';
import { runRiskCheck } from './risk.orchestrator.js';

const router = express.Router();

// POST /run — manual trigger
router.post('/run', async (req, res) => {
  const timeout = setTimeout(() => {
    if (!res.headersSent) {
      res.status(504).json({ error: 'Risk analysis timed out' });
    }
  }, 25000);

  try {
    const report = await runRiskCheck();
    clearTimeout(timeout);
    res.status(200).json(report);
  } catch (error) {
    clearTimeout(timeout);
    console.error('[risk-agent] Run failed:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

export default router;
