import { Router } from 'express';
import {
  getPostes,
  createPoste,
  getPosteByID,
  updatePosteByID,
  deletePosteByID,
  getCandidaturesByPoste,
  cloturerPoste,
  getResultats,
  envoyerEmails,
} from '../controllers/posteController.js';

const router = Router();

router.route('/')
  .get(getPostes)
  .post(createPoste);

router.route('/:posteID')
  .get(getPosteByID)
  .put(updatePosteByID)
  .delete(deletePosteByID);

router.get('/:posteID/candidatures', getCandidaturesByPoste);
router.post('/:posteID/cloturer', cloturerPoste);
router.get('/:posteID/resultats', getResultats);
router.post('/:posteID/envoyer-emails', envoyerEmails);

export default router;
