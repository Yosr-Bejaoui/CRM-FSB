const alertService = require('../services/alert.service');
const { sendSuccess } = require('../utils/response');

const getAlerts = async (req, res, next) => {
    try {
        const alerts = await alertService.getAlerts(req.query.etudiantId);
        return sendSuccess(res, 200, "Liste des alertes récupérée", alerts);
    } catch (error) {
        next(error);
    }
};

const resolveAlert = async (req, res, next) => {
    try {
        const alert = await alertService.resolveAlert(req.params.id);
        return sendSuccess(res, 200, "Alerte marquée comme résolue", alert);
    } catch (error) {
        next(error);
    }
};

module.exports = { getAlerts, resolveAlert };
