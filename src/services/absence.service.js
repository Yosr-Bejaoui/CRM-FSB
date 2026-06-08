const Absence = require('../models/Absence.model');
const Alert = require('../models/Alert.model');

/**
 * Marks a student as absent for a specific course/date.
 * Includes auto-alert logic if absences exceed a threshold.
 * @param {Object} absenceData - Data containing etudiantId, coursId, date, type
 * @returns {Promise<Object>} The created absence record
 */
const markAbsence = async (absenceData) => {
    // 1. Save the new absence
    const absence = new Absence(absenceData);
    await absence.save();

    // 2. Business Logic: Auto-Alert for excessive absences
    // E.g., if a student hits 3 unjustified absences in the SAME course, we trigger an alert
    const unjustifiedCount = await Absence.countDocuments({
        etudiantId: absenceData.etudiantId,
        coursId: absenceData.coursId,
        justifiee: false,
        isActive: true
    });

    if (unjustifiedCount >= 3) {
        // Check if an unresolved alert for this already exists to prevent spamming
        const existingAlert = await Alert.findOne({
            etudiantId: absenceData.etudiantId,
            type: 'ABSENCES_EXCESSIVES',
            resolved: false,
            isActive: true
        });

        if (!existingAlert) {
            // Create a new alert referencing the student
            const newAlert = new Alert({
                etudiantId: absenceData.etudiantId,
                type: 'ABSENCES_EXCESSIVES',
                message: `Attention: L'étudiant a atteint ${unjustifiedCount} absences non justifiées dans ce cours.`
            });
            await newAlert.save();
        }
    }

    return absence;
};

/**
 * Retrieves all active absences for a specific student.
 * @param {string} etudiantId - Student ID
 * @returns {Promise<Array>} List of absences
 */
const getAbsences = async (etudiantId) => {
    return await Absence.find({ etudiantId, isActive: true })
        .populate('coursId')
        .sort({ date: -1 }); // Sort by newest first
};

/**
 * Justifies an absence (e.g. they brought a medical note).
 * @param {string} id - Absence ID
 * @returns {Promise<Object>} The updated absence
 */
const justifyAbsence = async (id) => {
    const absence = await Absence.findOneAndUpdate(
        { _id: id, isActive: true },
        { justifiee: true },
        { new: true }
    );
    
    if (!absence) {
        const error = new Error('Absence introuvable');
        error.status = 404;
        throw error;
    }
    return absence;
};

/**
 * Generates simple presence statistics for a student.
 * @param {string} etudiantId - Student ID
 * @returns {Promise<Object>} Object containing counts
 */
const getPresenceStats = async (etudiantId) => {
    const total = await Absence.countDocuments({ etudiantId, isActive: true });
    const justifiees = await Absence.countDocuments({ etudiantId, justifiee: true, isActive: true });
    const nonJustifiees = total - justifiees;

    return {
        total,
        justifiees,
        nonJustifiees
    };
};

module.exports = {
    markAbsence,
    getAbsences,
    justifyAbsence,
    getPresenceStats
};
