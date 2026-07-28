import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import riskRouter from './src/modules/risk/risk.router.js';
import { startRiskScheduler } from './src/jobs/scheduler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3007;
const MONGO_URI = process.env.MONGODB_URI;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/risk', riskRouter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Risk Agent Service is running' });
});

async function start() {
  if (MONGO_URI) {
    try {
      await mongoose.connect(MONGO_URI);
      console.log('[risk-agent] Connected to MongoDB Atlas');
    } catch (err) {
      console.error('[risk-agent] MongoDB connection failed:', err.message);
      console.log('[risk-agent] Falling back to mock data');
    }
  } else {
    console.log('[risk-agent] No MONGODB_URI set — using mock data');
  }

  app.listen(PORT, () => {
    console.log(`🚨 Risk Agent Service running on port ${PORT}`);
    if (process.env.RISK_SCHEDULER_ENABLED !== 'false') {
      startRiskScheduler();
    }
  });
}

start();
