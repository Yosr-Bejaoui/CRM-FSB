import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import './models/candidat.js';
import posteRoutes from './routes/posteRoutes.js';
import candidatureRoutes from './routes/candidatureRoutes.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/postes', posteRoutes);
app.use('/api/candidatures', candidatureRoutes);
app.get('/health', (_, res) => res.json({ status: 'Recrutement service is running' }));

const PORT = process.env.PORT || 5020;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Recrutement service running on port ${PORT}`));
});
