import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import partenairesRoutes from './routes/partenairesRoutes.js';
import offresStagesRoutes from './routes/OffrestagesRoutes.js';
import candidatureStagesRoutes from './routes/candidatureStagesRoutes.js';
import opportunitesRoutes from './routes/opportunitesRoutes.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/partenaires', partenairesRoutes);
app.use('/api/offres-stages', offresStagesRoutes);
app.use('/api/candidatures-stage', candidatureStagesRoutes);
app.use('/api/opportunites', opportunitesRoutes);
app.get('/health', (_, res) => res.json({ status: 'Partenariats service is running' }));

const PORT = process.env.PORT || 5030;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Partenariats service running on port ${PORT}`));
});
