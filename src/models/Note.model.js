const mongoose = require('mongoose');


const noteSchema = new mongoose.Schema({
    etudiantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    coursId: { type: mongoose.Schema.Types.ObjectId, ref: 'Cours', required: true }, // 'Cours' would be defined in another module
    
    valeur: { type: Number, required: true, min: 0, max: 20 },
    
    session: { type: String, enum: ['ORDINAIRE', 'RATTRAPAGE'], required: true },
    semestre: { type: Number, enum: [1, 2], required: true },
    anneeUniversitaire: { type: String, required: true },
    
    isActive: { type: Boolean, default: true }
}, { 
    timestamps: true 
});

noteSchema.index({ etudiantId: 1 });
noteSchema.index({ coursId: 1 });
noteSchema.index({ isActive: 1 });

module.exports = mongoose.model('Note', noteSchema);
