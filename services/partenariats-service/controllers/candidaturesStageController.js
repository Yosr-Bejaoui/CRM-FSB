import prisma from '../config/db.js';

export const getCandidaturesStage = async (req, res) => {
  try {
    const candidatures = await prisma.candidatureStage.findMany({
      include: {
        etudiant: true,
        offreStage: {
          include: { partenaire: true }
        }
      }
    });
    res.status(200).json(candidatures);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createCandidatureStage = async (req, res) => {
  try {
    const newC = await prisma.candidatureStage.create({
      data: req.body,
      include: {
        etudiant: true,
        offreStage: {
          include: { partenaire: true }
        }
      }
    });
    res.status(201).json(newC);
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};

export const getCandidatureStageById = async (req, res) => {
  try {
    const { id } = req.params;
    const c = await prisma.candidatureStage.findUnique({
      where: { id },
      include: {
        etudiant: true,
        offreStage: {
          include: { partenaire: true }
        }
      }
    });
    if (!c) return res.status(404).json({ message: 'CandidatureStage not found' });
    res.status(200).json(c);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCandidatureStage = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await prisma.candidatureStage.update({
      where: { id },
      data: req.body,
      include: {
        etudiant: true,
        offreStage: {
          include: { partenaire: true }
        }
      }
    });
    res.status(200).json(updated);
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'CandidatureStage not found' });
    }
    res.status(500).json({ message: error.message });
  }
};

export const deleteCandidatureStage = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.candidatureStage.delete({ where: { id } });
    res.status(200).json({ message: 'CandidatureStage deleted successfully' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'CandidatureStage not found' });
    }
    res.status(500).json({ message: error.message });
  }
};

// Called by candidats-service when deleting a candidat
export const deleteCandidatureStageByCandidat = async (req, res) => {
  try {
    const { candidatId } = req.params;
    await prisma.candidatureStage.deleteMany({
      where: { etudiantId: candidatId }
    });
    res.status(200).json({ message: 'CandidatureStages supprimées' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
