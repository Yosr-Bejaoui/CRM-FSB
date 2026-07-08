import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import candidatRoutes from './routes/candidatRoutes.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/candidats', candidatRoutes);

const PORT = process.env.PORT || 5010;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Candidats service running on port ${PORT}`));
});
