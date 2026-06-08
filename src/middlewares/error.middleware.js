const { sendError } = require('../utils/response');

/**
 * Global Error Handling Middleware.
 * In Express, any middleware function that takes exactly 4 arguments (err, req, res, next)
 * is automatically treated as an error handler.
 * 
 * If a controller uses try/catch and an error happens, we call next(error).
 * Express then skips all normal routes and jumps straight down here.
 */
const errorHandler = (err, req, res, next) => {
    // Log the error in the server console for us developers to debug
    console.error(`[Error]: ${err.message}`);

    // Determine the HTTP status code (default to 500 for a server crash)
    const statusCode = err.status || 500;
    
    // Determine the message to show the frontend
    const message = err.message || "Erreur interne du serveur";

    // In development mode, we send the stack trace to help debug. In production, we hide it.
    const errorDetails = process.env.NODE_ENV === 'development' ? err.stack : "Erreur non spécifiée";

    // We use our helper from Step 3 to ensure the error perfectly matches the team format!
    return sendError(res, statusCode, message, errorDetails);
};

module.exports = errorHandler;
