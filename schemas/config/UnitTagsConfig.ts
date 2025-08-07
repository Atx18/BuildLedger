// schemas/config/UnitTagConfig.ts
import mongoose from "mongoose";

const UnitTagConfigSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "Project" },
  name: { type: String, required: true },
  description: { type: String },
});
UnitTagConfigSchema.index({ projectId: 1, name: 1 }, { unique: true }); // Unique UnitTag name per project
export default mongoose.models.UnitTagConfig || mongoose.model("UnitTagConfig", UnitTagConfigSchema);
