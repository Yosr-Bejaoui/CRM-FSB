const noteService = require('../services/note.service');
const { sendSuccess } = require('../utils/response');

const addNote = async (req, res, next) => {
    try {
        const note = await noteService.addNote(req.body);
        return sendSuccess(res, 201, "Note ajoutée avec succès", note);
    } catch (error) {
        next(error);
    }
};

const getNotesByStudent = async (req, res, next) => {
    try {
        const notes = await noteService.getNotesByStudent(req.params.etudiantId);
        return sendSuccess(res, 200, "Notes de l'étudiant récupérées", notes);
    } catch (error) {
        next(error);
    }
};

const getSemesterSummary = async (req, res, next) => {
    try {
        // req.query allows us to accept ?semestre=1 in the URL
        const semestre = parseInt(req.query.semestre) || 1; 
        const summary = await noteService.getSemesterSummary(req.params.etudiantId, semestre);
        return sendSuccess(res, 200, `Bilan du semestre ${semestre} généré`, summary);
    } catch (error) {
        next(error);
    }
};

const updateNote = async (req, res, next) => {
    try {
        const note = await noteService.updateNote(req.params.id, req.body);
        return sendSuccess(res, 200, "Note modifiée avec succès", note);
    } catch (error) {
        next(error);
    }
};

const deleteNote = async (req, res, next) => {
    try {
        await noteService.deleteNote(req.params.id);
        return sendSuccess(res, 200, "Note supprimée");
    } catch (error) {
        next(error);
    }
};

module.exports = {
    addNote,
    getNotesByStudent,
    getSemesterSummary,
    updateNote,
    deleteNote
};
