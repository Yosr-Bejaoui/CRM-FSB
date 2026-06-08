const Alert = require('../models/Alert.model');

/**
 * Lists all active alerts, optionally filtered by student.
 * @param {string} [etudiantId] - Optional student ID
 * @returns {Promise<Array>} List of alerts
 */
const getAlerts = async (etudiantId) => {
    const query = { isActive: true };
    if (etudiantId) query.etudiantId = etudiantId;
    return await Alert.find(query).populate('etudiantId').sort({ createdAt: -1 });
};

/**
 * Marks an alert as resolved.
 * @param {string} id - Alert ID
 * @returns {Promise<Object>} The resolved alert
 */
const resolveAlert = async (id) => {
    const alert = await Alert.findOneAndUpdate(
        { _id: id, isActive: true },
        { resolved: true },
        { new: true }
    );
    if (!alert) {
        const error = new Error('Alerte introuvable');
        error.status = 404;
        throw error;
    }
    return alert;
};

module.exports = { getAlerts, resolveAlert };
