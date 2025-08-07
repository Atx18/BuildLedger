// schemas/config/ExtraChargeConfig.ts
import mongoose from "mongoose";
import { ExtraChargeKeys } from "./config/enums";

const ExtraChargeConfigSchema = new mongoose.Schema({
  extraChargeId: { type: String, required: true, unique: true },
  extraChargeName: { type: String, required: true, enum: ExtraChargeKeys },
  extraChargeInfo: { type: String },
  extraChargePrice: { type: Number, required: true },
  gst: { type: Number, default: 18 }, // GST percentage
  extraChargeGst: { type: Number }, // Price including GST
});

export default mongoose.models.ExtraChargeConfig ||
  mongoose.model("ExtraChargeConfig", ExtraChargeConfigSchema);
