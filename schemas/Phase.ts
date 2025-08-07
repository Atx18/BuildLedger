import mongoose, { Schema, model, models } from "mongoose";

const PhaseSchema = new Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
    },
    phaseId: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: String,
    startDate: {
      type: Date,
      //  required: true,
    },
    endDate: {
      type: Date,
      //  required: true,
    },
    reraId: String,
    lotteryStartDate: Date,
    lotteryEndDate: Date,
    totalUnits: Number,
    activeUnits: Number,
    isApplicationPaused: {
      type: Boolean,
      default: false,
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);
// Add indexes for better query performance
PhaseSchema.index({ projectId: 1, name: 1 }, { unique: true }); // Unique phase name per project

export default models.Phase || model("Phase", PhaseSchema);
