import DashboardConfig from '../models/DashboardConfig.js';

export const getDashboardConfig = async (req, res) => {
  try {
    const config = await DashboardConfig.findOne({ userId: req.params.userId });
    if (!config) return res.json({ userId: req.params.userId, widgets: [] });
    res.json(config);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const saveDashboardConfig = async (req, res) => {
  try {
    const { userId, widgets } = req.body;
    const config = await DashboardConfig.findOneAndUpdate(
      { userId },
      { widgets },
      { new: true, upsert: true, runValidators: true },
    );
    res.json(config);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
