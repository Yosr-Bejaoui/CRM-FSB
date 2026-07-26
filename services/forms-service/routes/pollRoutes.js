import { Router } from 'express';
import {
  getPolls, getPollById, createPoll, updatePoll, deletePoll,
  submitPollResponse, getPollStats,
} from '../controllers/pollController.js';

const router = Router();

router.route('/')
  .get(getPolls)
  .post(createPoll);

router.route('/:id')
  .get(getPollById)
  .put(updatePoll)
  .delete(deletePoll);

router.post('/:id/responses', submitPollResponse);
router.get('/:id/stats', getPollStats);

export default router;
