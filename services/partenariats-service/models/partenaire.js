import mongoose from "mongoose";

const partnerSchema = new mongoose.Schema({
  nom: { type: String, required: [true, 'Please add a name'] },
  secteur: { type: String, required: [true, 'Please add a sector'] },
  email: { type: String, required: [true, 'Please add an email'], unique: true },
  telephone: { type: String, required: [true, 'Please add a phone number'] },
  adresse: { type: String, required: [true, 'Please add an address'] },
  siteWeb: { type: String },
  type: {
    type: String,
    enum: ['ENTREPRISE', 'LABORATOIRE', 'ORGANISME', 'ASSOCIATION'],
    required: [true, 'Please add a type'],
  },
  statut: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model('Partenaire', partnerSchema);
