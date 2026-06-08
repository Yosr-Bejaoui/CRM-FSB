const mongoose = require('mongoose');


const alertSchema = new mongoose.Schema({
    etudiantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    
    type: { type: String, enum: ['ABSENCES_EXCESSIVES', 'MOYENNE_INSUFFISANTE', 'CREDITS_INSUFFISANTS'], required: true },
    message: { type: String, required: true },
    resolved: { type: Boolean, default: false },
    
    isActive: { type: Boolean, default: true }
}, { 
    timestamps: true 
});

alertSchema.index({ etudiantId: 1 });
alertSchema.index({ isActive: 1 });

module.exports = mongoose.model('Alert', alertSchema);
