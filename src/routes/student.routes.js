const express = require('express');
const { body } = require('express-validator');

const studentController = require('../controllers/student.controller');
const validate = require('../middlewares/validate.middleware');

const router = express.Router();

// NOTE: Once Ranim gives you her middleware, you will import it and use it like this:
// const { verifyToken, checkRole } = require('../middlewares/auth.middleware');
// router.use(verifyToken); // Protects all routes below

// POST /api/students
router.post(
    '/',
    [
        // express-validator rules
        body('nom').notEmpty().withMessage('Le nom est requis'),
        body('prenom').notEmpty().withMessage('Le prénom est requis'),
        body('email').isEmail().withMessage('Email invalide'),
        body('CIN').notEmpty().withMessage('Le CIN est requis'),
        body('anneeUniversitaire').notEmpty().withMessage('L\'année universitaire est requise'),
        validate // Our custom middleware that checks if the rules above failed
    ],
    studentController.createStudent
);

// GET /api/students
router.get('/', studentController.getStudents);

// GET /api/students/:id
router.get('/:id', studentController.getStudentById);

// PUT /api/students/:id
router.put(
    '/:id',
    [
        body('email').optional().isEmail().withMessage('Email invalide'),
        validate
    ],
    studentController.updateStudent
);

// DELETE /api/students/:id
router.delete('/:id', studentController.deleteStudent);

// POST /api/students/:id/transfer
router.post(
    '/:id/transfer',
    [
        body('groupeId').notEmpty().isMongoId().withMessage('L\'ID du groupe est invalide'),
        validate
    ],
    studentController.transferStudent
);

module.exports = router;
