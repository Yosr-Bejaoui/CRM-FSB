import prisma from '../config/db.js';

export const getAllPartenaires = async (req, res) => {
  try {
    const partenaires = await prisma.partenaire.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json(partenaires);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPartenaireById = async (req, res) => {
  try {
    const { partenaireID } = req.params;
    const partenaire = await prisma.partenaire.findUnique({
      where: { id: partenaireID }
    });
    if (!partenaire)
      return res.status(404).json({ message: 'Partenaire not found' });
    res.status(200).json(partenaire);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createPartenaire = async (req, res) => {
  try {
    const newPartenaire = await prisma.partenaire.create({ data: req.body });
    res.status(201).json(newPartenaire);
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};

export const updatePartenaire = async (req, res) => {
  try {
    const { partenaireID } = req.params;
    const updated = await prisma.partenaire.update({
      where: { id: partenaireID },
      data: req.body
    });
    res.status(200).json(updated);
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Partenaire not found' });
    }
    res.status(500).json({ message: error.message });
  }
};

export const deletePartenaire = async (req, res) => {
  try {
    const { partenaireID } = req.params;
    await prisma.partenaire.delete({ where: { id: partenaireID } });
    res.status(200).json({ message: 'Partenaire deleted successfully' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Partenaire not found' });
    }
    res.status(500).json({ message: error.message });
  }
};
