import express from 'express'
import { createUserController, getUsersController, getUserByIdController, updateUserController, deleteUserController } from './users.controller.js'

const router = express.Router()

router.post('/', createUserController)
router.get('/', getUsersController)
router.get('/:id', getUserByIdController)
router.patch('/:id', updateUserController)
router.delete('/:id', deleteUserController)

export default router
