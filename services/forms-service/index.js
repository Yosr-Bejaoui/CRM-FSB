import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import formRoutes from './routes/formRoutes.js';
import pollRoutes from './routes/pollRoutes.js';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/forms', formRoutes);
app.use('/api/polls', pollRoutes);
app.get('/health', (_, res) => res.json({ status: 'Forms service is running' }));

const PORT = process.env.PORT || 5040;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Forms service running on port ${PORT}`));
});
