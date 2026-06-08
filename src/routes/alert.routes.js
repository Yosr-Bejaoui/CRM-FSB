const express = require('express');
const alertController = require('../controllers/alert.controller');

const router = express.Router();

// GET /api/alerts (can pass ?etudiantId=... to filter)
router.get('/', alertController.getAlerts);

// PATCH /api/alerts/:id/resolve
router.patch('/:id/resolve', alertController.resolveAlert);

module.exports = router;
