import express from 'express';
import { 
    createSalleController, 
    getSallesController, 
    getSalleByIdController, 
    updateSalleController, 
    deleteSalleController,
    getSallesDisponiblesController
} from './salles.controller.js';

const router = express.Router();

router.get('/disponibles', getSallesDisponiblesController);
router.post('/', createSalleController);
router.get('/', getSallesController);
router.get('/:id', getSalleByIdController);
router.patch('/:id', updateSalleController);
router.delete('/:id', deleteSalleController);

export default router;
