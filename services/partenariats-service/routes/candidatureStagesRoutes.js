import { Router } from 'express';
import { getCandidaturesStage, createCandidatureStage, getCandidatureStageById, updateCandidatureStage, deleteCandidatureStage } from '../controllers/candidaturesStageController.js';
import CandidatureStage from '../models/candidatureStage.js';

const router = Router();

router.route('/').get(getCandidaturesStage).post(createCandidatureStage);
router.route('/:id').get(getCandidatureStageById).put(updateCandidatureStage).delete(deleteCandidatureStage);

router.delete('/by-candidat/:candidatID', async (req, res) => {
  try {
    const { candidatID } = req.params;
    await CandidatureStage.deleteMany({ etudiant: candidatID });
    res.json({ deleted: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
