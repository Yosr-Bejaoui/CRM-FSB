const express = require('express');
const dashboardController = require('../controllers/dashboard.controller');

const router = express.Router();

// GET /api/dashboard/360/:etudiantId
router.get('/360/:etudiantId', dashboardController.getStudentDashboard);

module.exports = router;
