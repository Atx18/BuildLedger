import mongoose from "mongoose";
import { UnitStatus } from "./config/enums";

export interface UnitDocument extends mongoose.Document {
  unitId: string;
  projectId: mongoose.Types.ObjectId;
  phaseId: mongoose.Types.ObjectId;
  unitTypeId: mongoose.Types.ObjectId;
  tower: string;
  floor: number;
  apartmentNumber: string;
  unitTags: string[];
  price: number;
  gst: number;
  gstPrice?: number;
  allocationState: "sold" | "allotted" | "available" | "Preferred";
  allottedApplicationId?: mongoose.Types.ObjectId;
  unitStatus: string;
  isVisible: boolean;
  createdBy?: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}
const UnitSchema = new mongoose.Schema(
  {
    unitId: { type: String, required: true, unique: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "Project" },
    phaseId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "Phase" },
    unitTypeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UnitTypeConfig",
    },
    tower: { type: String, required: true },
    floor: { type: Number, required: true, min: 0 },
    apartmentNumber: { type: String, required: true },
    unitTags: [{ type: String, required: true }],
    price: { type: Number, required: true, min: 0 },
    gst: { type: Number, default: 1, min: 0 },
    gstPrice: { type: Number },
    allocationState: {
      type: String,
      enum: ["sold", "allotted", "available", "preferred", "hold"],
      default: "available",
    },
    allottedApplicationId: { type: mongoose.Schema.Types.ObjectId, ref: "Application" },
    unitStatus: { type: String, enum: UnitStatus, required: true }, //TODO: To be removed.
    isVisible: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);
//TODO: Indexes for performance
export const Unit = mongoose.models.Unit || mongoose.model("Unit", UnitSchema);
