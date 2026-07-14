import mongoose from "mongoose";

const offrestageSchema = new mongoose.Schema({
  intitule: { type: String, required: [true, 'Please add a title'] },
  description: { type: String, required: [true, 'Please add a description'] },
  dateDebut: { type: Date, required: [true, 'Please add a start date'] },
  dateFin: { type: Date, required: [true, 'Please add an end date'] },
  partenaire: { type: mongoose.Schema.Types.ObjectId, ref: 'Partenaire' },
  placesDisponibles: { type: Number, required: [true, 'Please add available places'] },
  statut: {
    type: String,
    enum: ['OUVERTE', 'FERMEE', 'POURVUE'],
    default: 'OUVERTE',
  },
}, { timestamps: true });

export default mongoose.model('OffreStage', offrestageSchema);
