import prisma from '../config/db.js';

export const getAllOffreStages = async (req, res) => {
  try {
    const stages = await prisma.offreStage.findMany({
      include: { partenaire: true },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(stages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOffreStageById = async (req, res) => {
  try {
    const { offreStageID } = req.params;
    const offre = await prisma.offreStage.findUnique({
      where: { id: offreStageID },
      include: { partenaire: true }
    });
    if (!offre)
      return res.status(404).json({ message: 'OffreStage not found' });
    res.status(200).json(offre);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createOffreStage = async (req, res) => {
  try {
    const newOffre = await prisma.offreStage.create({
      data: req.body,
      include: { partenaire: true }
    });
    res.status(201).json(newOffre);
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};

export const updateOffreStage = async (req, res) => {
  try {
    const { offreStageID } = req.params;
    const updated = await prisma.offreStage.update({
      where: { id: offreStageID },
      data: req.body,
      include: { partenaire: true }
    });
    res.status(200).json(updated);
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'OffreStage not found' });
    }
    res.status(500).json({ message: error.message });
  }
};

export const deleteOffreStage = async (req, res) => {
  try {
    const { offreStageID } = req.params;
    await prisma.offreStage.delete({ where: { id: offreStageID } });
    res.status(200).json({ message: 'OffreStage deleted successfully' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'OffreStage not found' });
    }
    res.status(500).json({ message: error.message });
  }
};
