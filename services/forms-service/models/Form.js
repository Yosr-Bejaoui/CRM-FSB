import mongoose from 'mongoose';

const fieldSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['text', 'textarea', 'select', 'multiselect', 'checkbox', 'radio', 'number', 'date', 'file'],
    required: true,
  },
  label: { type: String, required: true },
  placeholder: { type: String, default: '' },
  required: { type: Boolean, default: false },
  options: [{ type: String }],
  validation: {
    min: { type: Number },
    max: { type: Number },
    pattern: { type: String },
  },
}, { _id: false });

const formSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true },
    description: { type: String, default: '' },
    categorie: {
      type: String,
      enum: ['recrutement', 'evaluation_etudiant', 'evaluation_enseignant', 'enquete', 'autre'],
      required: true,
    },
    cible: {
      type: String,
      enum: ['candidat', 'etudiant', 'enseignant', 'tous'],
      default: 'tous',
    },
    fields: [fieldSchema],
    statut: {
      type: String,
      enum: ['brouillon', 'publie', 'ferme'],
      default: 'brouillon',
    },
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

formSchema.virtual('id').get(function () { return this._id.toString(); });

export default mongoose.model('Form', formSchema);
