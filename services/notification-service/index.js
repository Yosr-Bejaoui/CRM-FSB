import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import alertsRouter from './src/modules/alerts/alerts.router.js';
import { requireAuth } from '@crm/auth';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3004;

app.use(cors());
app.use(express.json());

// Routes
app.use('/alerts', requireAuth, alertsRouter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Notification Service is running' });
});

app.listen(PORT, () => {
  console.log(`🔔 Notification Service running on port ${PORT}`);
});
