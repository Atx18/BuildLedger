import mongoose from "mongoose";
import { ToiletTypes, ParkingTypes } from "./enums";

const UnitTypeConfigSchema = new mongoose.Schema(
  {
    unitTypeId: { type: String, required: true, unique: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project" },
    phaseId: { type: mongoose.Schema.Types.ObjectId, ref: "Phase" },
    propertyPriceRange: { type: Number, required: true, min: 0 },
    label: { type: String, required: true },
    bhk: { type: Number, required: true, min: 0 },
    studyRooms: { type: Number, min: 0 },
    carpetArea: { type: Number, required: true, min: 0 },
    builtUpArea: { type: Number, required: true, min: 0 },
    saleableArea: { type: Number, required: true, min: 0 },
    toilets: [{ type: String, enum: ToiletTypes, required: true }],
    floorPlan: { type: String, required: true }, // URL or file ref
    isometricView: { type: String, required: true }, // URL or file ref
    associatedProperty: [{ type: String, enum: ParkingTypes }],
    isVisible: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.models.UnitTypeConfig || mongoose.model("UnitTypeConfig", UnitTypeConfigSchema);
