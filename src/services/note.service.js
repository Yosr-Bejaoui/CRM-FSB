const Note = require('../models/Note.model');

/**
 * Adds a new grade (Note) for a student in a course.
 * @param {Object} noteData - Data containing etudiantId, coursId, valeur, etc.
 * @returns {Promise<Object>} The created note
 */
const addNote = async (noteData) => {
    // 1. Business Logic: check if a grade already exists for this exact course and session for this student
    const existing = await Note.findOne({
        etudiantId: noteData.etudiantId,
        coursId: noteData.coursId,
        session: noteData.session,
        isActive: true
    });

    if (existing) {
        const error = new Error('Une note existe déjà pour cet étudiant dans cette session et ce cours');
        error.status = 400;
        throw error;
    }

    // 2. Save the note
    const note = new Note(noteData);
    return await note.save();
};

/**
 * Retrieves all active notes for a specific student.
 * @param {string} etudiantId - Student ID
 * @returns {Promise<Array>} List of notes
 */
const getNotesByStudent = async (etudiantId) => {
    // Populate allows us to fetch data from referenced collections (if they exist)
    return await Note.find({ etudiantId, isActive: true })
        .populate('coursId'); // Assumes Ranim or someone creates a 'Cours' model eventually
};

/**
 * Generates a summary of grades for a student in a specific semester.
 * Calculates the average if possible.
 * @param {string} etudiantId - Student ID
 * @param {number} semestre - Semester number (1 or 2)
 * @returns {Promise<Object>} Summary object including average
 */
const getSemesterSummary = async (etudiantId, semestre) => {
    const notes = await Note.find({ etudiantId, semestre, isActive: true }).populate('coursId');
    
    // Calculate the average (assuming all courses have the same weight for simplicity here)
    // If you need coefficients (Credits), you would pull them from the populated 'coursId' object
    let average = 0;
    if (notes.length > 0) {
        const sum = notes.reduce((acc, currentNote) => acc + currentNote.valeur, 0);
        average = sum / notes.length;
    }

    return {
        notes,
        moyenne: average.toFixed(2), // Limit to 2 decimal places
        totalMatieres: notes.length
    };
};

/**
 * Updates an existing note.
 * @param {string} id - Note ID
 * @param {Object} updateData - Data to update (e.g., changing 'valeur')
 * @returns {Promise<Object>} The updated note
 */
const updateNote = async (id, updateData) => {
    const note = await Note.findOneAndUpdate(
        { _id: id, isActive: true },
        updateData,
        { new: true, runValidators: true }
    );
    
    if (!note) {
        const error = new Error('Note introuvable');
        error.status = 404;
        throw error;
    }
    return note;
};

/**
 * Soft deletes a note.
 * @param {string} id - Note ID
 * @returns {Promise<Object>} The deactivated note
 */
const deleteNote = async (id) => {
    return await updateNote(id, { isActive: false });
};

module.exports = {
    addNote,
    getNotesByStudent,
    getSemesterSummary,
    updateNote,
    deleteNote
};
