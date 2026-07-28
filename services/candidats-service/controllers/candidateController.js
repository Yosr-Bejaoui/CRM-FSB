import mongoose from 'mongoose';
import Candidat from '../models/candidat.js';
import Document from '../models/document.js';

const isValidID = (id) => mongoose.Types.ObjectId.isValid(id);

export const getCandidats = async (req, res) => {
    try {
        const candidats = await Candidat.find()
            .select('-motDePasse')
            .populate('documents');
        res.status(200).json(candidats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createCandidat = async (req, res) => {
    try {
        const newCandidat = new Candidat(req.body);
        await newCandidat.save();
        const result = newCandidat.toObject();
        delete result.motDePasse;
        res.status(201).json(result);
    } catch (error) {
        res.status(409).json({ message: error.message });
    }
};

export const getCandidatByID = async (req, res) => {
    try {
        const { candidatID } = req.params;
        if (!isValidID(candidatID))
            return res.status(400).json({ message: 'Invalid candidat ID' });

        const candidat = await Candidat.findById(candidatID)
            .select('-motDePasse')
            .populate('documents');
        if (!candidat)
            return res.status(404).json({ message: 'Candidat not found' });

        res.status(200).json(candidat);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateCandidatByID = async (req, res) => {
    try {
        const { candidatID } = req.params;
        if (!isValidID(candidatID))
            return res.status(400).json({ message: 'Invalid candidat ID' });

        const { motDePasse, ...safeData } = req.body;
        if (motDePasse)
            return res.status(400).json({ message: 'Use /change-password to update the password' });

        const updatedCandidat = await Candidat.findByIdAndUpdate(
            candidatID,
            safeData,
            { new: true, runValidators: true }
        ).select('-motDePasse');

        if (!updatedCandidat)
            return res.status(404).json({ message: 'Candidat not found' });

        res.status(200).json(updatedCandidat);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteCandidatByID = async (req, res) => {
    try {
        const { candidatID } = req.params;
        if (!isValidID(candidatID))
            return res.status(400).json({ message: 'Invalid candidat ID' });

        const candidat = await Candidat.findByIdAndDelete(candidatID);
        if (!candidat)
            return res.status(404).json({ message: 'Candidat not found' });

        await Document.deleteMany({ candidat: candidatID });

        await fetch('http://localhost:5020/api/candidatures/by-candidat/' + candidatID, { method: 'DELETE' }).catch(() => {});
        await fetch('http://localhost:5030/api/candidatures-stage/by-candidat/' + candidatID, { method: 'DELETE' }).catch(() => {});

        res.status(200).json({ message: 'Candidat deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getCandidatDocuments = async (req, res) => {
    try {
        const { candidatID } = req.params;
        if (!isValidID(candidatID))
            return res.status(400).json({ message: 'Invalid candidat ID' });

        const documents = await Document.find({ candidat: candidatID })
            .sort({ dateGeneration: -1 });

        res.status(200).json(documents);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const addCandidatDocument = async (req, res) => {
    try {
        const { candidatID } = req.params;
        if (!isValidID(candidatID))
            return res.status(400).json({ message: 'Invalid candidat ID' });

        const candidat = await Candidat.findById(candidatID);
        if (!candidat)
            return res.status(404).json({ message: 'Candidat not found' });

        const newDocument = new Document({ ...req.body, candidat: candidatID });
        await newDocument.save();

        candidat.documents.push(newDocument._id);
        await candidat.save();

        res.status(201).json(newDocument);
    } catch (error) {
        res.status(409).json({ message: error.message });
    }
};

export const getDocumentByID = async (req, res) => {
    try {
        const { documentID } = req.params;
        if (!isValidID(documentID))
            return res.status(400).json({ message: 'Invalid document ID' });

        const document = await Document.findById(documentID);
        if (!document)
            return res.status(404).json({ message: 'Document not found' });

        res.status(200).json(document);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateDocumentByID = async (req, res) => {
    try {
        const { documentID } = req.params;
        if (!isValidID(documentID))
            return res.status(400).json({ message: 'Invalid document ID' });

        const { candidat, ...safeData } = req.body;

        const updatedDocument = await Document.findByIdAndUpdate(
            documentID,
            safeData,
            { new: true, runValidators: true }
        );
        if (!updatedDocument)
            return res.status(404).json({ message: 'Document not found' });

        res.status(200).json(updatedDocument);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteDocumentByID = async (req, res) => {
    try {
        const { candidatID, documentID } = req.params;
        if (!isValidID(documentID) || !isValidID(candidatID))
            return res.status(400).json({ message: 'Invalid ID' });

        const document = await Document.findByIdAndDelete(documentID);
        if (!document)
            return res.status(404).json({ message: 'Document not found' });

        await Candidat.findByIdAndUpdate(candidatID, {
            $pull: { documents: document._id },
        });

        res.status(200).json({ message: 'Document deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
