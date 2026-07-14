import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const candidatSchema = new mongoose.Schema(
    {
        nom: {
            type: String,
            required: [true, 'Please add a name'],
        },
        prenom: {
            type: String,
            required: [true, 'Please add a firstname'],
        },
        email: {
            type: String,
            required: [true, 'Please add an email'],
            unique: true,
        },
        telephone: {
            type: String,
            required: [true, 'Please add a phone number'],
        },
        motDePasse: {
            type: String,
            required: [true, 'Please add a password'],
        },
        passwordHint: {
            type: String,
        },
        statut: {
            type: Boolean,
            default: true,
        },
        CIN: {
            type: String,
            required: [true, 'Please add a CIN'],
            unique: true,
        },
        dateInscription: {
            type: Date,
            default: Date.now,
        },
        documents: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Document',
            },
        ],
    },
    { timestamps: true }
);

candidatSchema.pre('save', async function (next) {
    if (!this.isModified('motDePasse')) return next();
    const salt = await bcrypt.genSalt(10);
    this.motDePasse = await bcrypt.hash(this.motDePasse, salt);
    next();
});

candidatSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.motDePasse);
};

export default mongoose.model('Candidat', candidatSchema);
