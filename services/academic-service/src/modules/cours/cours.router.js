import express from 'express'
import { createCoursController, getCoursController, getCoursByIdController, updateCoursController, deleteCoursController } from './cours.controller.js'

const router = express.Router()

router.post('/', createCoursController)
router.get('/', getCoursController)
router.get('/:id', getCoursByIdController)
router.patch('/:id', updateCoursController)
router.delete('/:id', deleteCoursController)

export default router
