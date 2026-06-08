const mongoose = require('mongoose');


const documentSchema = new mongoose.Schema({
    etudiantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    
    type: { type: String, enum: ['ATTESTATION', 'RELEVE_NOTES', 'CONVENTION', 'RAPPORT_PFE'], required: true },
    fichierURL: { type: String, required: true },
    dateGeneration: { type: Date, default: Date.now },
    
    isActive: { type: Boolean, default: true }
}, { 
    timestamps: true 
});

documentSchema.index({ etudiantId: 1 });
documentSchema.index({ isActive: 1 });

module.exports = mongoose.model('Document', documentSchema);
