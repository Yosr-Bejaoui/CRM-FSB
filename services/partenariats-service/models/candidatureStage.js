import mongoose from "mongoose";

const candidatureStageSchema = new mongoose.Schema({
  etudiant: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidat' },
  offrestage: { type: mongoose.Schema.Types.ObjectId, ref: 'OffreStage' },
  dateCandidature: { type: Date, default: Date.now },
  statut: {
    type: String,
    enum: ['EN_ATTENTE', 'ACCEPTEE', 'REFUSEE'],
    default: 'EN_ATTENTE',
  },
  motivation: { type: String, required: [true, 'Please add a motivation letter'] },
}, { timestamps: true });

export default mongoose.model('CandidatureStage', candidatureStageSchema);
