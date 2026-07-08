import mongoose from 'mongoose';

export const TYPE_DOCUMENT = [
    'ATTESTATION',
    'RELEVE_NOTES',
    'CONVENTION',
    'RAPPORT_PFE',
];

const documentSchema = new mongoose.Schema(
    {
        type: {
            type: String,   
            enum: {
                values: TYPE_DOCUMENT,
                message: '{VALUE} is not a valid document type',
            },
            required: [true, 'Please add a document type'],
        },
        dateGeneration: {
            type: Date,
            default: Date.now,
        },
        fichierURL: {
            type: String,
            required: [true, 'Please add a document URL'],
        },
        candidat: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Candidat',
            required: [true, 'Please link a candidat'],
        },
    },
    { timestamps: true }
);

export default mongoose.model('Document', documentSchema);
