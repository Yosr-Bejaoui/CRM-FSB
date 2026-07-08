import express from 'express'
import { createAbsenceController, getAbsencesController, updateAbsenceController, deleteAbsenceController } from './absences.controller.js'

const router = express.Router()

router.post('/', createAbsenceController)
router.get('/', getAbsencesController)
router.patch('/:id', updateAbsenceController)
router.delete('/:id', deleteAbsenceController)

export default router
