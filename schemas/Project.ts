import { Schema, model, models } from "mongoose";
import { ProjectStatus } from "./config/enums";
const ProjectSchema = new Schema(
  {
    projectId: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    microLocation: {
      type: String,
      required: true,
    },
    projectImageUrl: {
      type: String,
    },
    amenities: [
      {
        type: String,
      },
    ], // TODO: To be Removed

    currentPhase: {
      type: String,
    },
    dateOfCompletion: {
      type: Date,
    }, //TODO: To be Removed
    developerName: String,
    provisionalBookingAmount: Number,
    startingPrice: Number,
    description: String,
    projectstatus: {
      type: String,
      enum: ProjectStatus,
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

export default models.Project || model("Project", ProjectSchema);
