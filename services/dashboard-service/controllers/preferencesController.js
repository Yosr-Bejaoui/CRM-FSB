import UserPreferences from '../models/UserPreferences.js';

export const getPreferences = async (req, res) => {
  try {
    const { userId } = req.params;
    const prefs = await UserPreferences.findOne({ userId }).lean();
    res.json(prefs || { userId, notifications: { email: true, push: true, absences: true, notes: false, alertes: true, messages: true } });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

export const savePreferences = async (req, res) => {
  try {
    const { userId } = req.params;
    const { notifications } = req.body;
    const prefs = await UserPreferences.findOneAndUpdate(
      { userId },
      { userId, notifications },
      { new: true, upsert: true }
    ).lean();
    res.json(prefs);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
