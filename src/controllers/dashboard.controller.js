const dashboardService = require('../services/dashboard.service');
const { sendSuccess } = require('../utils/response');

const getStudentDashboard = async (req, res, next) => {
    try {
        const dashboard = await dashboardService.getStudent360(req.params.etudiantId);
        return sendSuccess(res, 200, "Dashboard 360° généré avec succès", dashboard);
    } catch (error) {
        next(error);
    }
};

module.exports = { getStudentDashboard };
