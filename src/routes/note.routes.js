const express = require('express');
const { body } = require('express-validator');

const noteController = require('../controllers/note.controller');
const validate = require('../middlewares/validate.middleware');

const router = express.Router();

// POST /api/notes
router.post(
    '/',
    [
        body('etudiantId').notEmpty().isMongoId().withMessage('ID étudiant invalide'),
        body('coursId').notEmpty().isMongoId().withMessage('ID cours invalide'),
        body('valeur').isFloat({ min: 0, max: 20 }).withMessage('La note doit être entre 0 et 20'),
        body('session').isIn(['ORDINAIRE', 'RATTRAPAGE']).withMessage('Session invalide'),
        body('semestre').isIn([1, 2]).withMessage('Semestre invalide (1 ou 2)'),
        body('anneeUniversitaire').notEmpty().withMessage('Année universitaire requise'),
        validate
    ],
    noteController.addNote
);

// GET /api/notes/student/:etudiantId
router.get('/student/:etudiantId', noteController.getNotesByStudent);

// GET /api/notes/student/:etudiantId/summary?semestre=1
router.get('/student/:etudiantId/summary', noteController.getSemesterSummary);

// PUT /api/notes/:id
router.put(
    '/:id',
    [
        body('valeur').optional().isFloat({ min: 0, max: 20 }).withMessage('La note doit être entre 0 et 20'),
        validate
    ],
    noteController.updateNote
);

// DELETE /api/notes/:id
router.delete('/:id', noteController.deleteNote);

module.exports = router;
