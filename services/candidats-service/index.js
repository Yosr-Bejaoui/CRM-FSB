import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import candidatRoutes from './routes/candidatRoutes.js';
import { requireAuth } from '@crm/auth';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/candidats', requireAuth, candidatRoutes);

const PORT = process.env.PORT || 5010;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Candidats service running on port ${PORT}`));
});
