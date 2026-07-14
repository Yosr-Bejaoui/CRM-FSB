import { Router } from 'express';
import { getAllPartenaires, getPartenaireById, createPartenaire, updatePartenaire, deletePartenaire } from '../controllers/partenairesController.js';

const router = Router();

router.route('/').get(getAllPartenaires).post(createPartenaire);
router.route('/:partenaireID').get(getPartenaireById).put(updatePartenaire).delete(deletePartenaire);

export default router;
