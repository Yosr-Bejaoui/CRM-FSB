const documentService = require('../services/document.service');
const { sendSuccess, sendError } = require('../utils/response');

const generateDocument = async (req, res, next) => {
    try {
        const { etudiantId, type } = req.body;
        const document = await documentService.generateDocument(etudiantId, type);
        
        return sendSuccess(res, 201, `Document de type ${type} généré avec succès`, document);
    } catch (error) {
        next(error);
    }
};

const listDocuments = async (req, res, next) => {
    try {
        const documents = await documentService.listDocuments(req.params.etudiantId);
        return sendSuccess(res, 200, "Liste des documents récupérée", documents);
    } catch (error) {
        next(error);
    }
};

const downloadDocument = async (req, res, next) => {
    try {
        const document = await documentService.getDocumentForDownload(req.params.id);
        
        // In a real application sending actual files from a local disk, 
        // you would use: return res.download(pathToFile);
        // Since we are storing URLs (mocked or cloud), we return the URL so the frontend can open it.
        return sendSuccess(res, 200, "Lien de téléchargement récupéré", { url: document.fichierURL });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    generateDocument,
    listDocuments,
    downloadDocument
};
