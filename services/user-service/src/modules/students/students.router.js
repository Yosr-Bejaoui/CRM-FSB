import express from 'express'
import { createStudentController, getStudentsController, getStudentByIdController, updateStudentController, deleteStudentController } from './students.controller.js'

const router = express.Router()

router.post('/', createStudentController)
router.get('/', getStudentsController)
router.get('/:id', getStudentByIdController)
router.patch('/:id', updateStudentController)
router.delete('/:id', deleteStudentController)

export default router
