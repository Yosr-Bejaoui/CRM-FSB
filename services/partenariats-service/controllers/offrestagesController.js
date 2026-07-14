import mongoose from 'mongoose';
import OffreStage from '../models/offrestage.js';

const isValidID = (id) => mongoose.Types.ObjectId.isValid(id);

export const getAllOffreStages = async (req, res) => {
  try {
    const stages = await OffreStage.find().populate('partenaire').sort({ createdAt: -1 });
    res.status(200).json(stages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOffreStageById = async (req, res) => {
  try {
    const { offreStageID } = req.params;
    if (!isValidID(offreStageID))
      return res.status(400).json({ message: 'Invalid ID' });
    const offre = await OffreStage.findById(offreStageID).populate('partenaire');
    if (!offre)
      return res.status(404).json({ message: 'OffreStage not found' });
    res.status(200).json(offre);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createOffreStage = async (req, res) => {
  try {
    const newOffre = await OffreStage.create(req.body);
    const populated = await OffreStage.findById(newOffre._id).populate('partenaire');
    res.status(201).json(populated);
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};

export const updateOffreStage = async (req, res) => {
  try {
    const { offreStageID } = req.params;
    if (!isValidID(offreStageID))
      return res.status(400).json({ message: 'Invalid ID' });
    const updated = await OffreStage.findByIdAndUpdate(offreStageID, req.body, { new: true, runValidators: true }).populate('partenaire');
    if (!updated)
      return res.status(404).json({ message: 'OffreStage not found' });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteOffreStage = async (req, res) => {
  try {
    const { offreStageID } = req.params;
    if (!isValidID(offreStageID))
      return res.status(400).json({ message: 'Invalid ID' });
    const deleted = await OffreStage.findByIdAndDelete(offreStageID);
    if (!deleted)
      return res.status(404).json({ message: 'OffreStage not found' });
    res.status(200).json({ message: 'OffreStage deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
