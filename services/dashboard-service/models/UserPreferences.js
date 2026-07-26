import mongoose from 'mongoose';

const userPreferencesSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      absences: { type: Boolean, default: true },
      notes: { type: Boolean, default: false },
      alertes: { type: Boolean, default: true },
      messages: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export default mongoose.model('UserPreferences', userPreferencesSchema);
