import express from 'express'
import { createEnseignantController, getEnseignantsController, getEnseignantByIdController, updateEnseignantController, deleteEnseignantController } from './enseignants.controller.js'

const router = express.Router()

router.post('/', createEnseignantController)
router.get('/', getEnseignantsController)
router.get('/:id', getEnseignantByIdController)
router.patch('/:id', updateEnseignantController)
router.delete('/:id', deleteEnseignantController)

export default router
