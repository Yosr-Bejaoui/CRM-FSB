import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  nom:        { type: String, required: true },
  prenom:     { type: String, required: true },
  email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
  motDePasse: { type: String, required: true },
  role:       { type: String, enum: ['ETUDIANT', 'ENSEIGNANT', 'ADMIN', 'DIRECTION', 'CANDIDAT', 'AGENT_ADMINISTRATIF', 'CHEF_DEPARTEMENT', 'PARTENAIRE'], default: 'ETUDIANT' },
  telephone:  { type: String, default: null },
  statut:     { type: Boolean, default: true },
}, { timestamps: true })

export const User = mongoose.model('User', userSchema)
