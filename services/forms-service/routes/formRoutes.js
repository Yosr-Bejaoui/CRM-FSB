import { Router } from 'express';
import {
  getForms, getFormById, createForm, updateForm, deleteForm,
  submitFormResponse, getFormStats,
} from '../controllers/formController.js';

const router = Router();

router.route('/')
  .get(getForms)
  .post(createForm);

router.route('/:id')
  .get(getFormById)
  .put(updateForm)
  .delete(deleteForm);

router.post('/:id/responses', submitFormResponse);
router.get('/:id/stats', getFormStats);

export default router;
