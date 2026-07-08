import mongoose from 'mongoose';
import Candidature from '../models/candidature.js';
import DocCandidature from '../models/docCandidature.js';
import Poste from '../models/poste.js';

const isValidID = (id) => mongoose.Types.ObjectId.isValid(id);

export const getCandidatures = async (req, res) => {
    try {
        const candidatures = await Candidature.find()
            .populate('candidat', '-motDePasse')
            .populate('documents')
            .populate('poste');
        res.status(200).json(candidatures);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createCandidature = async (req, res) => {
    try {
        const { poste, candidat, statut, remarques } = req.body;
        if (!poste) {
            return res.status(400).json({ message: 'Poste obligatoire' });
        }

        const posteDoc = await Poste.findById(poste);
        if (!posteDoc) {
            return res.status(404).json({ message: 'Poste introuvable' });
        }
        if (posteDoc.statut === false) {
            return res.status(400).json({ message: 'Ce poste est clôturé. Aucune nouvelle candidature acceptée.' });
        }

        const newCandidature = new Candidature({ poste, candidat, statut, remarques });
        await newCandidature.save();
        const populated = await Candidature.findById(newCandidature._id)
            .populate('candidat', '-motDePasse')
            .populate('documents')
            .populate('poste');
        res.status(201).json(populated);
    } catch (error) {
        res.status(409).json({ message: error.message });
    }
};

export const getCandidatureByID = async (req, res) => {
    try {
        const { candidatureID } = req.params;
        if (!isValidID(candidatureID))
            return res.status(400).json({ message: 'Invalid candidature ID' });

        const candidature = await Candidature.findById(candidatureID)
            .populate('candidat', '-motDePasse')
            .populate('documents');
        if (!candidature)
            return res.status(404).json({ message: 'Candidature not found' });

        res.status(200).json(candidature);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateCandidatureByID = async (req, res) => {
    try {
        const { candidatureID } = req.params;
        if (!isValidID(candidatureID))
            return res.status(400).json({ message: 'Invalid candidature ID' });

        const { candidat, documents, ...safeData } = req.body;

        let updatedCandidature = await Candidature.findByIdAndUpdate(
            candidatureID,
            safeData,
            { new: true, runValidators: true }
        );
        if (!updatedCandidature)
            return res.status(404).json({ message: 'Candidature introuvable' });

        updatedCandidature = await Candidature.findById(updatedCandidature._id)
            .populate('candidat', '-motDePasse')
            .populate('documents')
            .populate('poste');

        res.status(200).json(updatedCandidature);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteCandidatureByID = async (req, res) => {
    try {
        const { candidatureID } = req.params;
        if (!isValidID(candidatureID))
            return res.status(400).json({ message: 'Invalid candidature ID' });

        const candidature = await Candidature.findByIdAndDelete(candidatureID);
        if (!candidature)
            return res.status(404).json({ message: 'Candidature not found' });

        await DocCandidature.deleteMany({ candidature: candidatureID });

        res.status(200).json({ message: 'Candidature deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getCandidatureDocuments = async (req, res) => {
    try {
        const { candidatureID } = req.params;
        if (!isValidID(candidatureID))
            return res.status(400).json({ message: 'Invalid candidature ID' });

        const candidature = await Candidature.findById(candidatureID)
            .populate('documents');
        if (!candidature)
            return res.status(404).json({ message: 'Candidature not found' });

        res.status(200).json(candidature.documents);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const addCandidatureDocument = async (req, res) => {
    try {
        const { candidatureID } = req.params;
        if (!isValidID(candidatureID))
            return res.status(400).json({ message: 'Invalid candidature ID' });

        const candidature = await Candidature.findById(candidatureID);
        if (!candidature)
            return res.status(404).json({ message: 'Candidature not found' });

        const newDoc = new DocCandidature({ ...req.body, candidature: candidatureID });
        await newDoc.save();

        candidature.documents.push(newDoc._id);
        await candidature.save();

        res.status(201).json(newDoc);
    } catch (error) {
        res.status(409).json({ message: error.message });
    }
};

export const getCandidatureDocumentByID = async (req, res) => {
    try {
        const { candidatureID, documentID } = req.params;
        if (!isValidID(candidatureID) || !isValidID(documentID))
            return res.status(400).json({ message: 'Invalid ID' });

        const document = await DocCandidature.findOne({
            _id: documentID,
            candidature: candidatureID,
        });
        if (!document)
            return res.status(404).json({ message: 'Document not found in this candidature' });

        res.status(200).json(document);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateCandidatureDocumentByID = async (req, res) => {
    try {
        const { candidatureID, documentID } = req.params;
        if (!isValidID(candidatureID) || !isValidID(documentID))
            return res.status(400).json({ message: 'Invalid ID' });

        const { candidature, ...safeData } = req.body;

        const updatedDoc = await DocCandidature.findOneAndUpdate(
            { _id: documentID, candidature: candidatureID },
            safeData,
            { new: true, runValidators: true }
        );
        if (!updatedDoc)
            return res.status(404).json({ message: 'Document not found in this candidature' });

        res.status(200).json(updatedDoc);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteCandidatureDocumentByID = async (req, res) => {
    try {
        const { candidatureID, documentID } = req.params;
        if (!isValidID(candidatureID) || !isValidID(documentID))
            return res.status(400).json({ message: 'Invalid ID' });

        const document = await DocCandidature.findOneAndDelete({
            _id: documentID,
            candidature: candidatureID,
        });
        if (!document)
            return res.status(404).json({ message: 'Document not found in this candidature' });

        await Candidature.findByIdAndUpdate(candidatureID, {
            $pull: { documents: document._id },
        });

        res.status(200).json({ message: 'Document removed from candidature successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
