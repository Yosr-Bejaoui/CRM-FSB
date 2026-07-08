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
} from '../controllers/candidatureControlller.js';
import Candidature from '../models/candidature.js';
import DocCandidature from '../models/docCandidature.js';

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

router.delete('/by-candidat/:candidatID', async (req, res) => {
  try {
    const { candidatID } = req.params;
    const affected = await Candidature.find({ candidat: candidatID });
    const ids = affected.map(c => c._id);
    if (ids.length > 0) {
      await DocCandidature.deleteMany({ candidature: { $in: ids } });
    }
    await Candidature.deleteMany({ candidat: candidatID });
    res.json({ deleted: ids.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
