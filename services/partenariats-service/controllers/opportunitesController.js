import prisma from '../config/db.js';

export const getAllOpportunites = async (req, res) => {
  try {
    const ops = await prisma.opportunite.findMany({
      include: { partenaire: true },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(ops);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOpportuniteById = async (req, res) => {
  try {
    const { opportuniteID } = req.params;
    const op = await prisma.opportunite.findUnique({
      where: { id: opportuniteID },
      include: { partenaire: true }
    });
    if (!op) return res.status(404).json({ message: 'Opportunite not found' });
    res.status(200).json(op);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createOpportunite = async (req, res) => {
  try {
    const newOp = await prisma.opportunite.create({
      data: req.body,
      include: { partenaire: true }
    });
    res.status(201).json(newOp);
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};

export const updateOpportunite = async (req, res) => {
  try {
    const { opportuniteID } = req.params;
    const updated = await prisma.opportunite.update({
      where: { id: opportuniteID },
      data: req.body,
      include: { partenaire: true }
    });
    res.status(200).json(updated);
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Opportunite not found' });
    }
    res.status(500).json({ message: error.message });
  }
};

export const deleteOpportunite = async (req, res) => {
  try {
    const { opportuniteID } = req.params;
    await prisma.opportunite.delete({ where: { id: opportuniteID } });
    res.status(200).json({ message: 'Opportunite deleted successfully' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Opportunite not found' });
    }
    res.status(500).json({ message: error.message });
  }
};
