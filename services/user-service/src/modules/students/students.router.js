import express from 'express'
import { createStudentController, getStudentsController, getStudentByIdController, updateStudentController, deleteStudentController, getGroupesController } from './students.controller.js'

const router = express.Router()

router.post('/', createStudentController)
router.get('/', getStudentsController)
router.get('/groupes', getGroupesController)
router.get('/:id', getStudentByIdController)
router.patch('/:id', updateStudentController)
router.put('/:id', updateStudentController)
router.delete('/:id', deleteStudentController)

export default router
