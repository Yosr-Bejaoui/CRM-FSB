import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import coursRouter from './src/modules/cours/cours.router.js';
import notesRouter from './src/modules/notes/notes.router.js';
import absencesRouter from './src/modules/absences/absences.router.js';
import { requireAuth } from '@crm/auth';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3003;

app.use(cors());
app.use(express.json());

// Routes
import deliberationRouter from './src/modules/deliberation/deliberation.router.js';
import examensRouter from './src/modules/examens/examens.router.js';
import sallesRouter from './src/modules/salles/salles.router.js';

app.use('/cours', requireAuth, coursRouter);
app.use('/notes', requireAuth, notesRouter);
app.use('/absences', requireAuth, absencesRouter);
app.use('/deliberation', requireAuth, deliberationRouter);
app.use('/examens', requireAuth, examensRouter);
app.use('/salles', requireAuth, sallesRouter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Academic Service is running' });
});

app.listen(PORT, () => {
  console.log(`📚 Academic Service running on port ${PORT}`);
});
