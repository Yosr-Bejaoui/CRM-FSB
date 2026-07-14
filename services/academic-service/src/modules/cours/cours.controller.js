import { createCours, getCours, getCoursById, updateCours, deleteCours } from './cours.service.js'

export const createCoursController = async (req, res) => {
    try {
        const cours = await createCours(req.body)
        res.status(201).json(cours)
    } catch (error) {
        res.status(400).json({ error: error.message })
    }
}

export const getCoursController = async (req, res) => {
    try {
        const cours = await getCours(req.query)
        res.json(cours)
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
}

export const getCoursByIdController = async (req, res) => {
    try {
        const cours = await getCoursById(req.params.id)
        res.json(cours)
    } catch (error) {
        res.status(404).json({ error: error.message })
    }
}

export const updateCoursController = async (req, res) => {
    try {
        const cours = await updateCours(req.params.id, req.body)
        res.json(cours)
    } catch (error) {
        res.status(404).json({ error: error.message })
    }
}

export const deleteCoursController = async (req, res) => {
    try {
        const result = await deleteCours(req.params.id)
        res.json(result)
    } catch (error) {
        res.status(404).json({ error: error.message })
    }
}
