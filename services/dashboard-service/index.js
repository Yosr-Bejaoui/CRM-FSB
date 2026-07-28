import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import dashboardRoutes from './routes/dashboardRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/dashboard-config', dashboardRoutes);
app.get('/health', (_, res) => res.json({ status: 'Dashboard service is running' }));

const PORT = process.env.PORT || 5050;
const MONGODB_URI = process.env.MONGODB_URI;

mongoose.connect(MONGODB_URI || 'mongodb://localhost:27017/crm-education')
  .then(() => {
    console.log(`MongoDB Connected: ${mongoose.connection.host}`);
    const server = app.listen(PORT, () => console.log(`Dashboard service running on port ${PORT}`));
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.log(`Port ${PORT} busy, retrying in 2s...`);
        setTimeout(() => { server.close(); server.listen(PORT); }, 2000);
      }
    });
  })
  .catch((err) => {
    console.warn('[Dashboard] MongoDB unavailable, starting without DB:', err.message);
    const server = app.listen(PORT, () => console.log(`Dashboard service running on port ${PORT}`));
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.log(`Port ${PORT} busy, retrying in 2s...`);
        setTimeout(() => { server.close(); server.listen(PORT); }, 2000);
      }
    });
  });
