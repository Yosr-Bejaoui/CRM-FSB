import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import partenairesRoutes from './routes/partenairesRoutes.js';
import offresStagesRoutes from './routes/OffrestagesRoutes.js';
import candidatureStagesRoutes from './routes/candidatureStagesRoutes.js';
import opportunitesRoutes from './routes/opportunitesRoutes.js';
import { requireAuth } from '@crm/auth';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/partenaires', requireAuth, partenairesRoutes);
app.use('/api/offres-stages', requireAuth, offresStagesRoutes);
app.use('/api/candidatures-stage', requireAuth, candidatureStagesRoutes);
app.use('/api/opportunites', requireAuth, opportunitesRoutes);

const PORT = process.env.PORT || 5030;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Partenariats service running on port ${PORT}`));
});
