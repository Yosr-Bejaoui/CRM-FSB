import mongoose from "mongoose";

const opportuniteSchema = new mongoose.Schema({
  titre: { type: String, required: [true, 'Please add a title'] },
  description: { type: String, required: [true, 'Please add a description'] },
  type: {
    type: String,
    enum: ['FORMATION', 'RECHERCHE', 'EVENEMENT', 'PROJET', 'AUTRE'],
    required: [true, 'Please add a type'],
  },
  dateDebut: { type: Date, required: [true, 'Please add a start date'] },
  dateFin: { type: Date },
  partenaire: { type: mongoose.Schema.Types.ObjectId, ref: 'Partenaire', required: [true, 'Please link a partner'] },
  statut: {
    type: String,
    enum: ['PLANIFIEE', 'EN_COURS', 'TERMINEE', 'ANNULEE'],
    default: 'PLANIFIEE',
  },
}, { timestamps: true });

export default mongoose.model('Opportunite', opportuniteSchema);
