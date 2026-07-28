import mongoose from 'mongoose';

const candidatSchema = new mongoose.Schema(
    {
        nom: { type: String, required: true },
        prenom: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        telephone: { type: String, required: true },
        motDePasse: { type: String, required: true },
        CIN: { type: String, required: true, unique: true },
        statut: { type: Boolean, default: true },
        dateInscription: { type: Date, default: Date.now },
        documents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Document' }],
    },
    { timestamps: true }
);

export default mongoose.model('Candidat', candidatSchema);
