import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// CRUD for SessionExamen
router.post('/sessions', async (req, res) => {
  try {
    const session = await prisma.sessionExamen.create({ data: req.body });
    res.status(201).json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/sessions', async (req, res) => {
  try {
    const sessions = await prisma.sessionExamen.findMany({ include: { epreuves: true } });
    res.status(200).json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Remove salle logic from here, as it's now in the salles module

// ---- Surveillances ----
router.post('/surveillances', async (req, res) => {
  try {
    const surveillance = await prisma.surveillance.create({ data: req.body });
    res.status(201).json(surveillance);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
