import { createEnseignant, getEnseignants, getEnseignantById, updateEnseignant, deleteEnseignant } from './enseignants.service.js'

export const createEnseignantController = async (req, res) => {
    try {
        const enseignant = await createEnseignant(req.body)
        res.status(201).json(enseignant)
    } catch (error) {
        res.status(400).json({ error: error.message })
    }
}

export const getEnseignantsController = async (req, res) => {
    try {
        const enseignants = await getEnseignants()
        res.json(enseignants)
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
}

export const getEnseignantByIdController = async (req, res) => {
    try {
        const enseignant = await getEnseignantById(req.params.id)
        res.json(enseignant)
    } catch (error) {
        res.status(404).json({ error: error.message })
    }
}

export const updateEnseignantController = async (req, res) => {
    try {
        const enseignant = await updateEnseignant(req.params.id, req.body)
        res.json(enseignant)
    } catch (error) {
        res.status(404).json({ error: error.message })
    }
}

export const deleteEnseignantController = async (req, res) => {
    try {
        const result = await deleteEnseignant(req.params.id)
        res.json(result)
    } catch (error) {
        res.status(404).json({ error: error.message })
    }
}
