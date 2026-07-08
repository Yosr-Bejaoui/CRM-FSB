import { Router } from 'express';
import { getAllOpportunites, getOpportuniteById, createOpportunite, updateOpportunite, deleteOpportunite } from '../controllers/opportunitesController.js';

const router = Router();

router.route('/').get(getAllOpportunites).post(createOpportunite);
router.route('/:opportuniteID').get(getOpportuniteById).put(updateOpportunite).delete(deleteOpportunite);

export default router;
