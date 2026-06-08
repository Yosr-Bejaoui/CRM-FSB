const mongoose = require('mongoose');


const studentSchema = new mongoose.Schema({
    nom: { type: String, required: true },
    prenom: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    telephone: { type: String },
    statut: { type: String, default: 'ACTIF' },
    role: { 
        type: String, 
        default: 'ETUDIANT', 
        enum: ['ADMIN', 'ENSEIGNANT', 'AGENT_ADMINISTRATIF', 'CHEF_DEPARTEMENT', 'ETUDIANT', 'CANDIDAT'] 
    },

    CIN: { type: String, required: true, unique: true },
    anneeUniversitaire: { type: String, required: true }, 
    
    groupeId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Groupe' 
    },

    // Soft delete field: Instead of deleting a student permanently, we turn this to false
    isActive: { type: Boolean, default: true }

}, {
    timestamps: true 
});


studentSchema.index({ CIN: 1 });
studentSchema.index({ isActive: 1 });

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
