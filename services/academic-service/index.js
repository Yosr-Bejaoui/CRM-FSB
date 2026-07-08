import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import coursRouter from './src/modules/cours/cours.router.js';
import notesRouter from './src/modules/notes/notes.router.js';
import absencesRouter from './src/modules/absences/absences.router.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3003;

app.use(cors());
app.use(express.json());

// Routes
app.use('/cours', coursRouter);
app.use('/notes', notesRouter);
app.use('/absences', absencesRouter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Academic Service is running' });
});

app.listen(PORT, () => {
  console.log(`📚 Academic Service running on port ${PORT}`);
});
