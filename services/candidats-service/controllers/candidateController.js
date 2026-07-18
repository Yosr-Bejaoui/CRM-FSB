import prisma from '../config/db.js';
import bcrypt from 'bcryptjs';

export const getCandidats = async (req, res) => {
    try {
        const candidats = await prisma.candidat.findMany({
            include: { documents: true }
        });
        
        // Remove motDePasse from the response
        const safeCandidats = candidats.map(c => {
            const { motDePasse, ...rest } = c;
            return rest;
        });
        
        res.status(200).json(safeCandidats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createCandidat = async (req, res) => {
    try {
        let { motDePasse, ...rest } = req.body;
        
        if (motDePasse) {
            const salt = await bcrypt.genSalt(10);
            motDePasse = await bcrypt.hash(motDePasse, salt);
        }

        const newCandidat = await prisma.candidat.create({
            data: {
                ...rest,
                motDePasse
            }
        });

        const { motDePasse: _, ...result } = newCandidat;
        res.status(201).json(result);
    } catch (error) {
        res.status(409).json({ message: error.message });
    }
};

export const getCandidatByID = async (req, res) => {
    try {
        const { candidatID } = req.params;

        const candidat = await prisma.candidat.findUnique({
            where: { id: candidatID },
            include: { documents: true }
        });

        if (!candidat)
            return res.status(404).json({ message: 'Candidat not found' });

        const { motDePasse, ...safeCandidat } = candidat;
        res.status(200).json(safeCandidat);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateCandidatByID = async (req, res) => {
    try {
        const { candidatID } = req.params;
        const { motDePasse, ...safeData } = req.body;
        
        if (motDePasse)
            return res.status(400).json({ message: 'Use /change-password to update the password' });

        const updatedCandidat = await prisma.candidat.update({
            where: { id: candidatID },
            data: safeData
        });

        const { motDePasse: _, ...safeResult } = updatedCandidat;
        res.status(200).json(safeResult);
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Candidat not found' });
        }
        res.status(500).json({ message: error.message });
    }
};

export const deleteCandidatByID = async (req, res) => {
    try {
        const { candidatID } = req.params;

        // Delete all related documents first
        await prisma.document.deleteMany({
            where: { candidatId: candidatID }
        });

        const candidat = await prisma.candidat.delete({
            where: { id: candidatID }
        });

        try {
            await fetch('http://recrutement-service:5020/api/candidatures/by-candidat/' + candidatID, { method: 'DELETE' });
            await fetch('http://partenariats-service:5030/api/candidatures-stage/by-candidat/' + candidatID, { method: 'DELETE' });
        } catch (fetchErr) {
            console.error('Failed to call other services:', fetchErr);
        }

        res.status(200).json({ message: 'Candidat deleted successfully' });
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Candidat not found' });
        }
        res.status(500).json({ message: error.message });
    }
};

export const getCandidatDocuments = async (req, res) => {
    try {
        const { candidatID } = req.params;

        const documents = await prisma.document.findMany({
            where: { candidatId: candidatID },
            orderBy: { dateGeneration: 'desc' }
        });

        res.status(200).json(documents);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const addCandidatDocument = async (req, res) => {
    try {
        const { candidatID } = req.params;

        const candidat = await prisma.candidat.findUnique({
            where: { id: candidatID }
        });

        if (!candidat)
            return res.status(404).json({ message: 'Candidat not found' });

        const newDocument = await prisma.document.create({
            data: {
                ...req.body,
                candidatId: candidatID
            }
        });

        res.status(201).json(newDocument);
    } catch (error) {
        res.status(409).json({ message: error.message });
    }
};

export const getDocumentByID = async (req, res) => {
    try {
        const { documentID } = req.params;

        const document = await prisma.document.findUnique({
            where: { id: documentID }
        });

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
        const { candidat, ...safeData } = req.body;

        const updatedDocument = await prisma.document.update({
            where: { id: documentID },
            data: safeData
        });

        res.status(200).json(updatedDocument);
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Document not found' });
        }
        res.status(500).json({ message: error.message });
    }
};

export const deleteDocumentByID = async (req, res) => {
    try {
        const { documentID } = req.params;

        await prisma.document.delete({
            where: { id: documentID }
        });

        res.status(200).json({ message: 'Document deleted successfully' });
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Document not found' });
        }
        res.status(500).json({ message: error.message });
    }
};
