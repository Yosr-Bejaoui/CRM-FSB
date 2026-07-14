import express from 'express';
import { runRiskCheck } from './risk.orchestrator.js';

const router = express.Router();

// POST /run — manual trigger
router.post('/run', async (req, res) => {
  try {
    const report = await runRiskCheck();
    res.status(200).json(report);
  } catch (error) {
    console.error('[risk-agent] Run failed:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

export default router;
