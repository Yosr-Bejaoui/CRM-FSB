import mongoose from 'mongoose';

export const TYPE_DOCUMENT_CANDIDATURE = [
    'DIPLOME',
    'RELEVE_NOTES',
    'CV',
    'LETTRE_MOTIVATION',
    'PHOTO',
    'CIN',
];

const docCandidatureSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: {
                values: TYPE_DOCUMENT_CANDIDATURE,
                message: '{VALUE} is not a valid document type',
            },
            required: [true, 'Please add a document type'],
        },
        fichierURL: {
            type: String,
            required: [true, 'Please add a document URL'],
        },
        dateDepot: {
            type: Date,
            default: Date.now,
        },
        candidature: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Candidature',
            required: [true, 'Please link a candidature'],
        },
    },
    { timestamps: true }
);

export default mongoose.model('DocCandidature', docCandidatureSchema);
