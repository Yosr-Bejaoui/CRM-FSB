import mongoose from 'mongoose';

const widgetSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, required: true },
  title: { type: String, required: true },
  config: { type: mongoose.Schema.Types.Mixed, default: {} },
  position: { type: Number, default: 0 },
  visible: { type: Boolean, default: true },
  colSpan: { type: Number, default: 4 },
});

const dashboardConfigSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true },
    widgets: [widgetSchema],
  },
  { timestamps: true }
);

export default mongoose.model('DashboardConfig', dashboardConfigSchema);
