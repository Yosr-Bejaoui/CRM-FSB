const mongoose = require('mongoose');


const absenceSchema = new mongoose.Schema({
    etudiantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    coursId: { type: mongoose.Schema.Types.ObjectId, ref: 'Cours', required: true },
    
    date: { type: Date, required: true },
    type: { type: String, enum: ['COURS', 'TD', 'TP'], required: true },
    justifiee: { type: Boolean, default: false },
    
    isActive: { type: Boolean, default: true }
}, { 
    timestamps: true 
});

absenceSchema.index({ etudiantId: 1 });
absenceSchema.index({ coursId: 1 });
absenceSchema.index({ isActive: 1 });

module.exports = mongoose.model('Absence', absenceSchema);
