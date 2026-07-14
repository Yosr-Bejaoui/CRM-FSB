import mongoose from 'mongoose';

const evaluationResultSchema = new mongoose.Schema(
  {
    poste: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Poste',
      required: true,
    },
    candidature: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Candidature',
      required: true,
    },
    candidat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Candidat',
      required: true,
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
    },
    decision: {
      type: String,
      enum: ['ACCEPTE', 'REFUSE', 'EN_ETUDE', 'INCOMPLET'],
      default: 'EN_ETUDE',
    },
    commentaire: String,
    pointsForts: [String],
    pointsFaibles: [String],
    emailEnvoye: {
      type: Boolean,
      default: false,
    },
    cloture: {
      type: Boolean,
      default: false,
    },
    rang: {
      type: Number,
      default: null,
    },
    estChoisi: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

evaluationResultSchema.index({ poste: 1, score: -1 });

export default mongoose.model('EvaluationResult', evaluationResultSchema);
