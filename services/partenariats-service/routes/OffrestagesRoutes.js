import { Router } from 'express';
import { getAllOffreStages, getOffreStageById, createOffreStage, updateOffreStage, deleteOffreStage } from '../controllers/offrestagesController.js';

const router = Router();

router.route('/').get(getAllOffreStages).post(createOffreStage);
router.route('/:offreStageID').get(getOffreStageById).put(updateOffreStage).delete(deleteOffreStage);

export default router;
