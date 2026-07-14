import express from 'express'
import { createNoteController, getNotesController, updateNoteController, deleteNoteController, exportNotesController } from './notes.controller.js'

const router = express.Router()

router.post('/', createNoteController)
router.get('/', getNotesController)
router.get('/export/:coursId', exportNotesController)
router.patch('/:id', updateNoteController)
router.delete('/:id', deleteNoteController)

export default router
