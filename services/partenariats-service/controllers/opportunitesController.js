import mongoose from 'mongoose';
import Opportunite from '../models/opportunite.js';

const isValidID = (id) => mongoose.Types.ObjectId.isValid(id);

export const getAllOpportunites = async (req, res) => {
  try {
    const ops = await Opportunite.find().populate('partenaire').sort({ createdAt: -1 });
    res.status(200).json(ops);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOpportuniteById = async (req, res) => {
  try {
    const { opportuniteID } = req.params;
    if (!isValidID(opportuniteID))
      return res.status(400).json({ message: 'Invalid ID' });
    const op = await Opportunite.findById(opportuniteID).populate('partenaire');
    if (!op) return res.status(404).json({ message: 'Opportunite not found' });
    res.status(200).json(op);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createOpportunite = async (req, res) => {
  try {
    const newOp = await Opportunite.create(req.body);
    const populated = await Opportunite.findById(newOp._id).populate('partenaire');
    res.status(201).json(populated);
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};

export const updateOpportunite = async (req, res) => {
  try {
    const { opportuniteID } = req.params;
    if (!isValidID(opportuniteID))
      return res.status(400).json({ message: 'Invalid ID' });
    const updated = await Opportunite.findByIdAndUpdate(opportuniteID, req.body, { new: true, runValidators: true }).populate('partenaire');
    if (!updated) return res.status(404).json({ message: 'Opportunite not found' });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteOpportunite = async (req, res) => {
  try {
    const { opportuniteID } = req.params;
    if (!isValidID(opportuniteID))
      return res.status(400).json({ message: 'Invalid ID' });
    const deleted = await Opportunite.findByIdAndDelete(opportuniteID);
    if (!deleted) return res.status(404).json({ message: 'Opportunite not found' });
    res.status(200).json({ message: 'Opportunite deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
