import mongoose from 'mongoose';

export const GRADES_UNIVERSITAIRES = [
  'Assistant',
  'Assistant Hospitalo-Universitaire',
  'Maître Assistant',
  'Maître de Conférences',
  'Professeur',
  'Professeur Émérite',
  'Enseignant-Chercheur',
];

const posteSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: [true, 'Veuillez saisir un titre'],
    },
    grade: {
      type: String,
      enum: {
        values: GRADES_UNIVERSITAIRES,
        message: '{VALUE} n\'est pas un grade valide',
      },
      required: [true, 'Veuillez sélectionner un grade'],
    },
    description: {
      type: String,
    },
    statut: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Poste', posteSchema);
