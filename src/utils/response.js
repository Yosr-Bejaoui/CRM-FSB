/**
 * Helper function to send successful API responses.
 * Ensures that all success messages follow the exact same structure across the team project.
 *
 * @param {Object} res - Express response object used to send the response back to the client
 * @param {number} status - HTTP status code (e.g., 200 for OK, 201 for Created)
 * @param {string} message - A brief readable success statement
 * @param {Object|Array} data - The actual payload/data we want to return
 */
const sendSuccess = (res, status = 200, message = "Opération réussie", data = {}) => {
    return res.status(status).json({
        status,
        message,
        data
    });
};

/**
 * Helper function to send error API responses.
 * Allows the frontend to always know exactly where to map error messages from.
 *
 * @param {Object} res - Express response object
 * @param {number} status - HTTP error status code (e.g., 400 for Bad Request, 404 for Not Found)
 * @param {string} message - A brief readable error statement
 * @param {string|Object} error - Detailed error information (e.g., validation rules broken)
 */
const sendError = (res, status = 500, message = "Erreur interne du serveur", error = "") => {
    return res.status(status).json({
        status,
        message,
        error
    });
};

module.exports = {
    sendSuccess,
    sendError
};
