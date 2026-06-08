const absenceService = require('../services/absence.service');
const { sendSuccess } = require('../utils/response');

const markAbsence = async (req, res, next) => {
    try {
        const absence = await absenceService.markAbsence(req.body);
        return sendSuccess(res, 201, "Absence enregistrée avec succès", absence);
    } catch (error) {
        next(error);
    }
};

const getAbsences = async (req, res, next) => {
    try {
        const absences = await absenceService.getAbsences(req.params.etudiantId);
        return sendSuccess(res, 200, "Liste des absences récupérée", absences);
    } catch (error) {
        next(error);
    }
};

const justifyAbsence = async (req, res, next) => {
    try {
        // We don't need req.body because we are just flipping a switch to "true"
        const absence = await absenceService.justifyAbsence(req.params.id);
        return sendSuccess(res, 200, "Absence justifiée avec succès", absence);
    } catch (error) {
        next(error);
    }
};

const getPresenceStats = async (req, res, next) => {
    try {
        const stats = await absenceService.getPresenceStats(req.params.etudiantId);
        return sendSuccess(res, 200, "Statistiques de présence calculées", stats);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    markAbsence,
    getAbsences,
    justifyAbsence,
    getPresenceStats
};
