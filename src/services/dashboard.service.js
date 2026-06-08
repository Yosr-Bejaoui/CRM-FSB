const Student = require('../models/Student.model');
const Note = require('../models/Note.model');
const Absence = require('../models/Absence.model');
const Document = require('../models/Document.model');
const Alert = require('../models/Alert.model');

/**
 * Returns a 360° view of a student (Notes, Absences, Documents, Alerts) in a single request!
 * @param {string} etudiantId - Student ID
 */
const getStudent360 = async (etudiantId) => {
    // We execute all 5 database queries in parallel using Promise.all for fast performance
    const [student, notes, absences, documents, alerts] = await Promise.all([
        Student.findOne({ _id: etudiantId, isActive: true }),
        Note.find({ etudiantId, isActive: true }),
        Absence.find({ etudiantId, isActive: true }),
        Document.find({ etudiantId, isActive: true }),
        Alert.find({ etudiantId, isActive: true, resolved: false }) // Only show active warnings
    ]);

    if (!student) {
        const error = new Error('Etudiant introuvable');
        error.status = 404;
        throw error;
    }

    return {
        student,
        overview: {
            totalNotes: notes.length,
            totalAbsences: absences.length,
            totalDocuments: documents.length,
            activeAlerts: alerts.length
        },
        details: { notes, absences, documents, alerts }
    };
};

module.exports = { getStudent360 };
