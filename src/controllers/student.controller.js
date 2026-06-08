const studentService = require('../services/student.service');
const { sendSuccess } = require('../utils/response');

/**
 * Controllers are the "traffic cops". 
 * They receive the request (req), call the service (business logic), and send the response (res).
 * Notice: ZERO business logic inside the controller!
 */

const createStudent = async (req, res, next) => {
    try {
        const student = await studentService.createStudent(req.body);
        return sendSuccess(res, 201, "Étudiant créé avec succès", student);
    } catch (error) {
        next(error); // Goes straight to our Global Error Handler (Step 4)
    }
};

const getStudents = async (req, res, next) => {
    try {
        const students = await studentService.getStudents();
        return sendSuccess(res, 200, "Liste des étudiants récupérée", students);
    } catch (error) {
        next(error);
    }
};

const getStudentById = async (req, res, next) => {
    try {
        const student = await studentService.getStudentById(req.params.id);
        return sendSuccess(res, 200, "Détails de l'étudiant récupérés", student);
    } catch (error) {
        next(error);
    }
};

const updateStudent = async (req, res, next) => {
    try {
        const student = await studentService.updateStudent(req.params.id, req.body);
        return sendSuccess(res, 200, "Étudiant mis à jour avec succès", student);
    } catch (error) {
        next(error);
    }
};

const deleteStudent = async (req, res, next) => {
    try {
        await studentService.deleteStudent(req.params.id);
        return sendSuccess(res, 200, "Étudiant supprimé avec succès");
    } catch (error) {
        next(error);
    }
};

const transferStudent = async (req, res, next) => {
    try {
        const student = await studentService.transferStudent(req.params.id, req.body.groupeId);
        return sendSuccess(res, 200, "Étudiant transféré avec succès", student);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createStudent,
    getStudents,
    getStudentById,
    updateStudent,
    deleteStudent,
    transferStudent
};
