const Student = require('../models/Student.model');

/**
 * Creates a new student in the database.
 * @param {Object} studentData - Data for the new student
 * @returns {Promise<Object>} The created student
 */
const createStudent = async (studentData) => {
    const existing = await Student.findOne({ 
        $or: [{ CIN: studentData.CIN }, { email: studentData.email }] 
    });
    
    if (existing) {
        const error = new Error('Un étudiant avec ce CIN ou email existe déjà');
        error.status = 400;
        throw error;
    }

    const student = new Student(studentData);
    return await student.save();
};

/**
 * Retrieves all active students.
 * @returns {Promise<Array>} List of students
 */
const getStudents = async () => {
    // Only return isActive: true (soft delete rule)
    return await Student.find({ isActive: true }).populate('groupeId');
};

/**
 * Retrieves a specific student by ID.
 * @param {string} id - Student ID
 * @returns {Promise<Object>} The student document
 */
const getStudentById = async (id) => {
    const student = await Student.findOne({ _id: id, isActive: true }).populate('groupeId');
    if (!student) {
        const error = new Error('Étudiant introuvable');
        error.status = 404;
        throw error;
    }
    return student;
};

/**
 * Updates a student's information.
 * @param {string} id - Student ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} The updated student
 */
const updateStudent = async (id, updateData) => {
    const student = await Student.findOneAndUpdate(
        { _id: id, isActive: true },
        updateData,
        { new: true, runValidators: true } // "new: true" returns the document AFTER update
    );
    
    if (!student) {
        const error = new Error('Étudiant introuvable');
        error.status = 404;
        throw error;
    }
    return student;
};

/**
 * Soft deletes a student (sets isActive to false).
 * @param {string} id - Student ID
 * @returns {Promise<Object>} The deactivated student
 */
const deleteStudent = async (id) => {
    // We can just reuse our update method!
    return await updateStudent(id, { isActive: false });
};

/**
 * Transfers a student to a different Groupe (Class).
 * @param {string} id - Student ID
 * @param {string} newGroupeId - ID of the new Groupe
 * @returns {Promise<Object>} The updated student
 */
const transferStudent = async (id, newGroupeId) => {
    return await updateStudent(id, { groupeId: newGroupeId });
};

module.exports = {
    createStudent,
    getStudents,
    getStudentById,
    updateStudent,
    deleteStudent,
    transferStudent
};
