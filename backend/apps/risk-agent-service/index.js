import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import riskRouter from './src/modules/risk/risk.router.js';
import { startRiskScheduler } from './src/jobs/scheduler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3006;

app.use(cors());
app.use(express.json());

console.log('[risk-agent] Using real backend data from the CRM API');

// Routes
app.use('/risk', riskRouter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Risk Agent Service is running' });
});

app.listen(PORT, () => {
  console.log(`🚨 Risk Agent Service running on port ${PORT}`);

  if (process.env.RISK_SCHEDULER_ENABLED !== 'false') {
    startRiskScheduler();
  }
});
