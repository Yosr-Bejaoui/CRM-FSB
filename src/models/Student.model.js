const mongoose = require('mongoose');
const bcrypt = require('bcrypt');


const studentSchema = new mongoose.Schema({
    nom: { type: String, required: true },
    prenom: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    motDePasse: { type: String },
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

// Hash password before saving if modified and exists
studentSchema.pre('save', async function() {
    if (!this.motDePasse || !this.isModified('motDePasse')) {
        return;
    }
    const salt = await bcrypt.genSalt(10);
    this.motDePasse = await bcrypt.hash(this.motDePasse, salt);
});

// Compare password method
studentSchema.methods.comparePassword = async function(passwordToCheck) {
    if (!this.motDePasse) return false;
    return await bcrypt.compare(passwordToCheck, this.motDePasse);
};

studentSchema.index({ CIN: 1 });
studentSchema.index({ isActive: 1 });

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
