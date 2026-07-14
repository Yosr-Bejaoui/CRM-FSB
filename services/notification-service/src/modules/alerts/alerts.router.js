import express from 'express'
import { createAlertController, getAlertsController, updateAlertController, deleteAlertController } from './alerts.controller.js'

const router = express.Router()

router.post('/', createAlertController)
router.get('/', getAlertsController)
router.patch('/:id', updateAlertController)
router.delete('/:id', deleteAlertController)

export default router
