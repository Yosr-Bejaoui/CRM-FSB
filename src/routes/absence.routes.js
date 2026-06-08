const express = require('express');
const { body } = require('express-validator');

const absenceController = require('../controllers/absence.controller');
const validate = require('../middlewares/validate.middleware');

const router = express.Router();

// POST /api/absences
router.post(
    '/',
    [
        body('etudiantId').notEmpty().isMongoId().withMessage('ID étudiant invalide'),
        body('coursId').notEmpty().isMongoId().withMessage('ID cours invalide'),
        body('date').isISO8601().toDate().withMessage('Date invalide'),
        body('type').isIn(['COURS', 'TD', 'TP']).withMessage('Type d\'absence invalide'),
        validate
    ],
    absenceController.markAbsence
);

// GET /api/absences/student/:etudiantId
router.get('/student/:etudiantId', absenceController.getAbsences);

// GET /api/absences/student/:etudiantId/stats
router.get('/student/:etudiantId/stats', absenceController.getPresenceStats);

// PATCH /api/absences/:id/justify   (PATCH is often used for small, precise updates)
router.patch('/:id/justify', absenceController.justifyAbsence);

module.exports = router;
