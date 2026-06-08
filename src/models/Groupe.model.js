const mongoose = require('mongoose');

/**
 * Groupe Schema (Class / Student group)
 */
const groupeSchema = new mongoose.Schema({
    nom: { type: String, required: true },
    filiere: { type: String, required: true },
    niveau: { type: String, required: true },
    anneeUniversitaire: { type: String, required: true },
    isActive: { type: Boolean, default: true }
}, {
    timestamps: true
});

groupeSchema.index({ nom: 1 });
groupeSchema.index({ isActive: 1 });

module.exports = mongoose.model('Groupe', groupeSchema);
