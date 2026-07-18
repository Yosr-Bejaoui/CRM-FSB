import { Router } from 'express';
import {
    getCandidatures,
    createCandidature,
    getCandidatureByID,
    updateCandidatureByID,
    deleteCandidatureByID,
    getCandidatureDocuments,
    addCandidatureDocument,
    getCandidatureDocumentByID,
    updateCandidatureDocumentByID,
    deleteCandidatureDocumentByID,
    deleteCandidaturesByCandidat,
} from '../controllers/candidatureControlller.js';

const router = Router();

router.route('/')
    .get(getCandidatures)
    .post(createCandidature);

router.route('/:candidatureID')
    .get(getCandidatureByID)
    .put(updateCandidatureByID)
    .delete(deleteCandidatureByID);

router.route('/:candidatureID/documents')
    .get(getCandidatureDocuments)
    .post(addCandidatureDocument);

router.route('/:candidatureID/documents/:documentID')
    .get(getCandidatureDocumentByID)
    .put(updateCandidatureDocumentByID)
    .delete(deleteCandidatureDocumentByID);

router.delete('/by-candidat/:candidatId', deleteCandidaturesByCandidat);

export default router;
