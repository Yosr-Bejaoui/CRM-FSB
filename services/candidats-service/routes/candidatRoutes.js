import { Router } from 'express';
import {
    getCandidats,
    createCandidat,
    getCandidatByID,
    updateCandidatByID,
    deleteCandidatByID,
    getCandidatDocuments,
    addCandidatDocument,
    getDocumentByID,
    updateDocumentByID,
    deleteDocumentByID,
} from '../controllers/candidateController.js';

const router = Router();

router.route('/')
    .get(getCandidats)
    .post(createCandidat);

router.route('/:candidatID')
    .get(getCandidatByID)
    .put(updateCandidatByID)
    .delete(deleteCandidatByID);

router.route('/:candidatID/documents')
    .get(getCandidatDocuments)
    .post(addCandidatDocument);

router.route('/:candidatID/documents/:documentID')
    .get(getDocumentByID)
    .put(updateDocumentByID)
    .delete(deleteDocumentByID);

export default router;
