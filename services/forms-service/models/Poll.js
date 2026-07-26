import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  type: {
    type: String,
    enum: ['single', 'multiple', 'text', 'rating'],
    required: true,
  },
  options: [{ type: String }],
  required: { type: Boolean, default: true },
}, { _id: false });

const pollSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true },
    description: { type: String, default: '' },
    cible: {
      type: String,
      enum: ['etudiant', 'enseignant', 'tous'],
      default: 'tous',
    },
    questions: [questionSchema],
    statut: {
      type: String,
      enum: ['brouillon', 'actif', 'ferme'],
      default: 'brouillon',
    },
    anonymous: { type: Boolean, default: true },
    createdBy: { type: String },
    responses: [{
      respondentId: { type: String },
      respondentEmail: { type: String },
      answers: { type: mongoose.Schema.Types.Mixed },
      submittedAt: { type: Date, default: Date.now },
    }],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

pollSchema.virtual('id').get(function () { return this._id.toString(); });

export default mongoose.model('Poll', pollSchema);
