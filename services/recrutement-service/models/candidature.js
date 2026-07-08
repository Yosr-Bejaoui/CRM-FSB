import mongoose from 'mongoose';

export const STATUT_CANDIDATURE = ['NOUVEAU', 'INCOMPLET', 'EN_ETUDE', 'ACCEPTE', 'REFUSE'];

const candidatureSchema = new mongoose.Schema(
    {
        poste: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Poste',
            required: [true, 'Veuillez lier un poste'],
        },
        statut: {
            type: String,
            enum: {
                values: STATUT_CANDIDATURE,
                message: '{VALUE} n\'est pas un statut valide',
            },
            default: 'NOUVEAU',
        },
        remarques: {
            type: String,
        },
        candidat: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Candidat',
            required: [true, 'Veuillez lier un candidat'],
        },
        documents: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'DocCandidature',
            },
        ],
    },
    { timestamps: true }
);

export default mongoose.model('Candidature', candidatureSchema);
