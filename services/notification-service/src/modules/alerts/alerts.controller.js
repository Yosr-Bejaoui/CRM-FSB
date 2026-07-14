import { createAlert, getAlerts, updateAlert, deleteAlert } from './alerts.service.js'

export const createAlertController = async (req, res) => {
    try {
        const alert = await createAlert(req.body)
        res.status(201).json(alert)
    } catch (error) {
        res.status(400).json({ error: error.message })
    }
}

export const getAlertsController = async (req, res) => {
    try {
        const result = await getAlerts(req.query)
        res.json(result)
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
}

export const updateAlertController = async (req, res) => {
    try {
        const alert = await updateAlert(req.params.id, req.body)
        res.json(alert)
    } catch (error) {
        res.status(404).json({ error: error.message })
    }
}

export const deleteAlertController = async (req, res) => {
    try {
        const result = await deleteAlert(req.params.id)
        res.json(result)
    } catch (error) {
        res.status(404).json({ error: error.message })
    }
}
