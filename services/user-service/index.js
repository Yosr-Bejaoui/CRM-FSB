import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import usersRouter from './src/modules/users/users.router.js';
import studentsRouter from './src/modules/students/students.router.js';
import enseignantsRouter from './src/modules/enseignants/enseignants.router.js';
import { requireAuth } from '@crm/auth';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

// Routes
app.use('/users', requireAuth, usersRouter);
app.use('/students', requireAuth, studentsRouter);
app.use('/enseignants', requireAuth, enseignantsRouter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'User Service is running' });
});

app.listen(PORT, () => {
  console.log(`👤 User Service running on port ${PORT}`);
});
