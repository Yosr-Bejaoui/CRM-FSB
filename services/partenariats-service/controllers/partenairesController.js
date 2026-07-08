import mongoose from 'mongoose';
import Partenaire from '../models/partenaire.js';

const isValidID = (id) => mongoose.Types.ObjectId.isValid(id);

export const getAllPartenaires = async (req, res) => {
  try {
    const partenaires = await Partenaire.find().sort({ createdAt: -1 });
    res.status(200).json(partenaires);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPartenaireById = async (req, res) => {
  try {
    const { partenaireID } = req.params;
    if (!isValidID(partenaireID))
      return res.status(400).json({ message: 'Invalid partenaire ID' });
    const partenaire = await Partenaire.findById(partenaireID);
    if (!partenaire)
      return res.status(404).json({ message: 'Partenaire not found' });
    res.status(200).json(partenaire);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createPartenaire = async (req, res) => {
  try {
    const newPartenaire = await Partenaire.create(req.body);
    res.status(201).json(newPartenaire);
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};

export const updatePartenaire = async (req, res) => {
  try {
    const { partenaireID } = req.params;
    if (!isValidID(partenaireID))
      return res.status(400).json({ message: 'Invalid partenaire ID' });

    const updated = await Partenaire.findByIdAndUpdate(partenaireID, req.body, { new: true, runValidators: true });
    if (!updated)
      return res.status(404).json({ message: 'Partenaire not found' });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deletePartenaire = async (req, res) => {
  try {
    const { partenaireID } = req.params;
    if (!isValidID(partenaireID))
      return res.status(400).json({ message: 'Invalid partenaire ID' });

    const partenaire = await Partenaire.findByIdAndDelete(partenaireID);
    if (!partenaire)
      return res.status(404).json({ message: 'Partenaire not found' });
    res.status(200).json({ message: 'Partenaire deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
