import { Router } from 'express';
import { getCandidaturesStage, createCandidatureStage, getCandidatureStageById, updateCandidatureStage, deleteCandidatureStage, deleteCandidatureStageByCandidat } from '../controllers/candidaturesStageController.js';

const router = Router();

router.route('/').get(getCandidaturesStage).post(createCandidatureStage);
router.route('/:id').get(getCandidatureStageById).put(updateCandidatureStage).delete(deleteCandidatureStage);

router.delete('/by-candidat/:candidatId', deleteCandidatureStageByCandidat);

export default router;
