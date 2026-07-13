const User = require('../models/User.model');
const Student = require('../models/Student.model');
const jwt = require('jsonwebtoken');

/**
 * Login - checks User table, then Student table
 */
const login = async (email, password) => {
    // Try User table first (staff, admin, teachers)
    let user = await User.findOne({ email, isActive: true });
    let userType = 'User';

    // If not found, try Student table
    if (!user) {
        user = await Student.findOne({ email, isActive: true });
        userType = 'Student';
    }

    if (!user) {
        const error = new Error('Utilisateur introuvable');
        error.statusCode = 404;
        throw error;
    }

    // Verify password if it exists
    if (user.motDePasse) {
        const isValid = await user.comparePassword(password);
        if (!isValid) {
            const error = new Error('Mot de passe incorrect');
            error.statusCode = 401;
            throw error;
        }
    }

    // Create JWT token
    const token = jwt.sign(
        {
            id: user._id.toString(),
            email: user.email,
            role: user.role,
            userType
        },
        process.env.JWT_SECRET || 'default-secret',
        { expiresIn: '8h' }
    );

    return {
        token,
        user: {
            id: user._id.toString(),
            nom: user.nom,
            prenom: user.prenom,
            email: user.email,
            role: user.role,
            userType
        }
    };
};

/**
 * Verify token
 */
const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET || 'default-secret');
    } catch (error) {
        throw new Error('Token invalide ou expiré');
    }
};

/**
 * Get user by ID
 */
const getUserById = async (id, userType) => {
    const Model = userType === 'Student' ? Student : User;
    const user = await Model.findById(id).select('-motDePasse');
    
    if (!user) {
        const error = new Error('Utilisateur introuvable');
        error.statusCode = 404;
        throw error;
    }

    return user;
};

/**
 * Forgot password - generates reset code
 */
const forgotPassword = async (email) => {
    // Try both tables
    let user = await User.findOne({ email, isActive: true });
    if (!user) {
        user = await Student.findOne({ email, isActive: true });
    }

    if (!user) {
        // Don't reveal if email exists or not
        return { message: 'Si cet e-mail existe, un code de réinitialisation a été envoyé.' };
    }

    // In real scenario, generate code and send via email
    // For now, just acknowledge
    return { message: 'Un code de réinitialisation a été envoyé à votre adresse e-mail.' };
};

module.exports = {
    login,
    verifyToken,
    getUserById,
    forgotPassword
};
