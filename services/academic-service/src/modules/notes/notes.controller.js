import { createNote, getNotes, updateNote, deleteNote, exportNotes } from './notes.service.js'

export const createNoteController = async (req, res) => {
    try {
        const note = await createNote(req.body)
        res.status(201).json(note)
    } catch (error) {
        res.status(400).json({ error: error.message })
    }
}

export const getNotesController = async (req, res) => {
    try {
        const notes = await getNotes(req.query)
        res.json(notes)
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
}

export const updateNoteController = async (req, res) => {
    try {
        const note = await updateNote(req.params.id, req.body)
        res.json(note)
    } catch (error) {
        res.status(404).json({ error: error.message })
    }
}

export const deleteNoteController = async (req, res) => {
    try {
        const result = await deleteNote(req.params.id)
        res.json(result)
    } catch (error) {
        res.status(404).json({ error: error.message })
    }
}

export const exportNotesController = async (req, res) => {
    try {
        const notes = await exportNotes(req.params.coursId)
        res.json(notes)
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
}
