const Document = require('../models/Document.model');
const Student = require('../models/Student.model');

/**
 * Generates a document record for a student.
 * In a real-world scenario, this function would use a library (like pdfkit) 
 * to generate a PDF, upload it to AWS S3 or Cloudinary, and save that URL.
 * Here, we will mock the URL generation.
 * 
 * @param {string} etudiantId - Student ID
 * @param {string} type - Type of document (e.g., 'ATTESTATION', 'RELEVE_NOTES')
 * @returns {Promise<Object>} The created document record
 */
const generateDocument = async (etudiantId, type) => {
    // 1. Verify the student exists
    const student = await Student.findOne({ _id: etudiantId, isActive: true });
    if (!student) {
        const error = new Error('Étudiant introuvable pour la génération du document');
        error.status = 404;
        throw error;
    }

    // 2. Mock the file generation and URL mapping
    // Example: /downloads/ATTESTATION-123456-1670000000.pdf
    const mockFileUrl = `/downloads/${type}_${student.CIN}_${Date.now()}.pdf`;

    const newDocument = new Document({
        etudiantId,
        type,
        fichierURL: mockFileUrl
    });

    return await newDocument.save();
};

/**
 * Retrieves all generated documents for a specific student.
 * @param {string} etudiantId - Student ID
 * @returns {Promise<Array>} List of document records
 */
const listDocuments = async (etudiantId) => {
    return await Document.find({ etudiantId, isActive: true })
        .sort({ dateGeneration: -1 }); // Newest first
};

/**
 * Fetches a specific document for downloading.
 * @param {string} id - Document ID
 * @returns {Promise<Object>} The document record containing the URL
 */
const getDocumentForDownload = async (id) => {
    const document = await Document.findOne({ _id: id, isActive: true });
    
    if (!document) {
        const error = new Error('Document introuvable ou supprimé');
        error.status = 404;
        throw error;
    }
    
    return document;
};

module.exports = {
    generateDocument,
    listDocuments,
    getDocumentForDownload
};
