import { createAbsence, getAbsences, updateAbsence, deleteAbsence } from './absences.service.js'

export const createAbsenceController = async (req, res) => {
    try {
        const absence = await createAbsence(req.body)
        res.status(201).json(absence)
    } catch (error) {
        res.status(400).json({ error: error.message })
    }
}

export const getAbsencesController = async (req, res) => {
    try {
        const absences = await getAbsences(req.query)
        res.json(absences)
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
}

export const updateAbsenceController = async (req, res) => {
    try {
        const absence = await updateAbsence(req.params.id, req.body)
        res.json(absence)
    } catch (error) {
        res.status(404).json({ error: error.message })
    }
}

export const deleteAbsenceController = async (req, res) => {
    try {
        const result = await deleteAbsence(req.params.id)
        res.json(result)
    } catch (error) {
        res.status(404).json({ error: error.message })
    }
}
