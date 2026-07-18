import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import posteRoutes from './routes/posteRoutes.js';
import candidatureRoutes from './routes/candidatureRoutes.js';
import { requireAuth } from '@crm/auth';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/postes', requireAuth, posteRoutes);
app.use('/api/candidatures', requireAuth, candidatureRoutes);

const PORT = process.env.PORT || 5020;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Recrutement service running on port ${PORT}`));
});
