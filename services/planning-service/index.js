import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import planningRoutes from './routes/planningRoutes.js';
import { requireAuth } from '@crm/auth';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/planning', requireAuth, planningRoutes);

const PORT = process.env.PORT || 5040;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Planning service running on port ${PORT}`));
});
