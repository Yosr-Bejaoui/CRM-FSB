const express = require('express');
const { body } = require('express-validator');

const documentController = require('../controllers/document.controller');
const validate = require('../middlewares/validate.middleware');

const router = express.Router();

// POST /api/documents/generate
router.post(
    '/generate',
    [
        body('etudiantId').notEmpty().isMongoId().withMessage('ID étudiant invalide'),
        body('type').isIn(['ATTESTATION', 'RELEVE_NOTES', 'CONVENTION', 'RAPPORT_PFE']).withMessage('Type de document non valide'),
        validate
    ],
    documentController.generateDocument
);

// GET /api/documents/student/:etudiantId
router.get('/student/:etudiantId', documentController.listDocuments);

// GET /api/documents/:id/download
router.get('/:id/download', documentController.downloadDocument);

module.exports = router;
