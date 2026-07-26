import express from 'express';
import { getCoursPlanning, createCoursPlanning } from '../controllers/planningController.js';

const router = express.Router();

router.get('/cours', getCoursPlanning);
router.post('/cours', createCoursPlanning);

export default router;
