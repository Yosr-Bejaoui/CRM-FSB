const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
    nom: { type: String, required: true },
    prenom: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    motDePasse: { type: String, required: true },
    telephone: { type: String },
    role: { 
        type: String, 
        required: true,
        enum: ['ADMIN', 'ENSEIGNANT', 'AGENT_ADMINISTRATIF', 'CHEF_DEPARTEMENT', 'DIRECTION', 'CANDIDAT', 'PARTENAIRE'] 
    },
    isActive: { type: Boolean, default: true }
}, {
    timestamps: true
});

// Hash password before saving if modified
userSchema.pre('save', async function() {
    if (!this.isModified('motDePasse')) {
        return;
    }
    const salt = await bcrypt.genSalt(10);
    this.motDePasse = await bcrypt.hash(this.motDePasse, salt);
});

// Compare password method
userSchema.methods.comparePassword = async function(passwordToCheck) {
    return await bcrypt.compare(passwordToCheck, this.motDePasse);
};

const User = mongoose.model('User', userSchema);

module.exports = User;
