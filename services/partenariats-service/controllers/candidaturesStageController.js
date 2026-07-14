import mongoose from 'mongoose';
import CandidatureStage from '../models/candidatureStage.js';
import OffreStage from '../models/offrestage.js';

const isValidID = (id) => mongoose.Types.ObjectId.isValid(id);

export const getCandidaturesStage = async (req, res) => {
  try {
    const c = await CandidatureStage.find()
      .populate('etudiant')
      .populate({ path: 'offrestage', populate: { path: 'partenaire' } });
    res.status(200).json(c);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createCandidatureStage = async (req, res) => {
  try {
    const newC = await CandidatureStage.create(req.body);
    const populated = await CandidatureStage.findById(newC._id)
      .populate('etudiant')
      .populate({ path: 'offrestage', populate: { path: 'partenaire' } });
    res.status(201).json(populated);
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};

export const getCandidatureStageById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidID(id))
      return res.status(400).json({ message: 'Invalid ID format' });
    const c = await CandidatureStage.findById(id)
      .populate('etudiant')
      .populate({ path: 'offrestage', populate: { path: 'partenaire' } });
    if (!c) return res.status(404).json({ message: 'CandidatureStage not found' });
    res.status(200).json(c);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCandidatureStage = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidID(id))
      return res.status(400).json({ message: 'Invalid ID format' });
    const updated = await CandidatureStage.findByIdAndUpdate(id, req.body, { new: true, runValidators: true })
      .populate('etudiant')
      .populate({ path: 'offrestage', populate: { path: 'partenaire' } });
    if (!updated) return res.status(404).json({ message: 'CandidatureStage not found' });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteCandidatureStage = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidID(id))
      return res.status(400).json({ message: 'Invalid ID format' });
    const deleted = await CandidatureStage.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'CandidatureStage not found' });
    res.status(200).json({ message: 'CandidatureStage deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
