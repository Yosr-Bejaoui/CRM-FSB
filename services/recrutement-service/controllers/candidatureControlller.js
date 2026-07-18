import prisma from '../config/db.js';

export const getCandidatures = async (req, res) => {
    try {
        const candidatures = await prisma.candidature.findMany({
            include: {
                candidat: true,
                documents: true,
                poste: true
            }
        });
        // Remove motDePasse from candidat
        const safe = candidatures.map(c => {
            if (c.candidat) {
                const { motDePasse, ...rest } = c.candidat;
                return { ...c, candidat: rest };
            }
            return c;
        });
        res.status(200).json(safe);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createCandidature = async (req, res) => {
    try {
        const { posteId, candidatId, statut, remarques } = req.body;
        if (!posteId) {
            return res.status(400).json({ message: 'Poste obligatoire' });
        }

        const poste = await prisma.poste.findUnique({ where: { id: posteId } });
        if (!poste) {
            return res.status(404).json({ message: 'Poste introuvable' });
        }
        if (poste.statut === false) {
            return res.status(400).json({ message: 'Ce poste est clôturé. Aucune nouvelle candidature acceptée.' });
        }

        const newCandidature = await prisma.candidature.create({
            data: { posteId, candidatId, statut, remarques },
            include: {
                candidat: true,
                documents: true,
                poste: true
            }
        });

        if (newCandidature.candidat) {
            const { motDePasse, ...safeCand } = newCandidature.candidat;
            newCandidature.candidat = safeCand;
        }

        res.status(201).json(newCandidature);
    } catch (error) {
        res.status(409).json({ message: error.message });
    }
};

export const getCandidatureByID = async (req, res) => {
    try {
        const { candidatureID } = req.params;

        const candidature = await prisma.candidature.findUnique({
            where: { id: candidatureID },
            include: {
                candidat: true,
                documents: true,
                poste: true
            }
        });
        if (!candidature)
            return res.status(404).json({ message: 'Candidature not found' });

        if (candidature.candidat) {
            const { motDePasse, ...safeCand } = candidature.candidat;
            candidature.candidat = safeCand;
        }

        res.status(200).json(candidature);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateCandidatureByID = async (req, res) => {
    try {
        const { candidatureID } = req.params;
        const { candidatId, documents, ...safeData } = req.body;

        const updatedCandidature = await prisma.candidature.update({
            where: { id: candidatureID },
            data: safeData,
            include: {
                candidat: true,
                documents: true,
                poste: true
            }
        });

        if (updatedCandidature.candidat) {
            const { motDePasse, ...safeCand } = updatedCandidature.candidat;
            updatedCandidature.candidat = safeCand;
        }

        res.status(200).json(updatedCandidature);
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Candidature introuvable' });
        }
        res.status(500).json({ message: error.message });
    }
};

export const deleteCandidatureByID = async (req, res) => {
    try {
        const { candidatureID } = req.params;

        // Delete related documents first
        await prisma.docCandidature.deleteMany({
            where: { candidatureId: candidatureID }
        });

        await prisma.candidature.delete({
            where: { id: candidatureID }
        });

        res.status(200).json({ message: 'Candidature deleted successfully' });
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Candidature not found' });
        }
        res.status(500).json({ message: error.message });
    }
};

export const getCandidatureDocuments = async (req, res) => {
    try {
        const { candidatureID } = req.params;

        const documents = await prisma.docCandidature.findMany({
            where: { candidatureId: candidatureID }
        });

        res.status(200).json(documents);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const addCandidatureDocument = async (req, res) => {
    try {
        const { candidatureID } = req.params;

        const candidature = await prisma.candidature.findUnique({
            where: { id: candidatureID }
        });
        if (!candidature)
            return res.status(404).json({ message: 'Candidature not found' });

        const newDoc = await prisma.docCandidature.create({
            data: {
                ...req.body,
                candidatureId: candidatureID
            }
        });

        res.status(201).json(newDoc);
    } catch (error) {
        res.status(409).json({ message: error.message });
    }
};

export const getCandidatureDocumentByID = async (req, res) => {
    try {
        const { candidatureID, documentID } = req.params;

        const document = await prisma.docCandidature.findFirst({
            where: {
                id: documentID,
                candidatureId: candidatureID
            }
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
        const { candidatureId, ...safeData } = req.body;

        // Verify the document belongs to this candidature
        const existing = await prisma.docCandidature.findFirst({
            where: { id: documentID, candidatureId: candidatureID }
        });
        if (!existing)
            return res.status(404).json({ message: 'Document not found in this candidature' });

        const updatedDoc = await prisma.docCandidature.update({
            where: { id: documentID },
            data: safeData
        });

        res.status(200).json(updatedDoc);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteCandidatureDocumentByID = async (req, res) => {
    try {
        const { candidatureID, documentID } = req.params;

        const existing = await prisma.docCandidature.findFirst({
            where: { id: documentID, candidatureId: candidatureID }
        });
        if (!existing)
            return res.status(404).json({ message: 'Document not found in this candidature' });

        await prisma.docCandidature.delete({
            where: { id: documentID }
        });

        res.status(200).json({ message: 'Document removed from candidature successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Called by candidats-service when deleting a candidat
export const deleteCandidaturesByCandidat = async (req, res) => {
    try {
        const { candidatId } = req.params;

        // Delete docs for all candidatures of this candidat
        const candidatures = await prisma.candidature.findMany({
            where: { candidatId },
            select: { id: true }
        });

        for (const c of candidatures) {
            await prisma.docCandidature.deleteMany({
                where: { candidatureId: c.id }
            });
        }

        await prisma.candidature.deleteMany({
            where: { candidatId }
        });

        res.status(200).json({ message: 'Candidatures supprimées' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
