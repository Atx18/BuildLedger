// schemas/applicationFormKit.ts
import mongoose from "mongoose";
import { ApplicationState, getValidTransitions } from "./config/enums";
import { ApplicationFormKitType } from "@/types/ApplicationKit";

const validTransitions = getValidTransitions();

// Actor interface for type safety
interface ActorInfo {
  userId: string;
  name?: string;
  role?: "admin" | "buyer" | "system";
  notes?: string;
}

// Audit Trail Subschema
const AuditTrailSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    actor: {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
      name: { type: String },
      role: {
        type: String,
        enum: ["admin", "buyer", "system"],
        required: true,
      },
    },
    notes: { type: String },
  },
  { _id: false }
);

// Main Schema
const ApplicationFormKitSchema = new mongoose.Schema(
  {
    // Core references
    applicationId: {
      type: String,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Project",
    },
    phaseId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Phase",
    },

    // Deprecated: unitId kept optional for now
    unitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Unit",
      required: false,
    },
    generationBatchId: {
      type: String,
      required: false,
    },

    // Unified form data structure
    formData: [
      {
        sectionName: { type: String, required: true },
        subsection: { type: String, required: true },
        formId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
          ref: "Form",
        },
        data: { type: mongoose.Schema.Types.Mixed, required: true },
        required: { type: Boolean, default: true },
        _id: false, // Disable auto-generated _id for form items
      },
    ],

    // Application or Kit
    type: {
      type: String,
      enum: Object.values(ApplicationFormKitType),
      default: "kit",
      required: true,
    },

    // Submission Mode
    mode: {
      type: String,
      enum: ["online", "offline"],
      default: "online",
      required: true,
    },

    // Application Status Lifecycle
    status: {
      type: String,
      enum: ApplicationState,
      default: "draft",
      required: true,
    },

    // Flags
    highPreference: { type: Boolean, default: false },
    allowRefund: { type: Boolean, default: true },
    isVisible: { type: Boolean, default: true },

    // Audit Trail
    auditTrail: { type: [AuditTrailSchema], default: [] },

    // Metadata
    submittedAt: { type: Date },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // Broker Info
    broker: {
      name: String,
      companyName: String,
      registrationId: String,
    },
  },
  {
    timestamps: true,
    collection: "applicationformkits",
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compatibility virtuals to prevent crashes in files still calling .individualForm or .corporateForm
ApplicationFormKitSchema.virtual("individualForm").get(function () {
  return [];
});

ApplicationFormKitSchema.virtual("corporateForm").get(function () {
  return [];
});

// Add indexes for better performance
ApplicationFormKitSchema.index({ projectId: 1, phaseId: 1 });
ApplicationFormKitSchema.index({ status: 1 });
ApplicationFormKitSchema.index({ createdBy: 1 });
ApplicationFormKitSchema.index({ "auditTrail.actor.userId": 1 });

// Extend mongoose.Document to include _actorInfo
interface ApplicationFormKitDocument extends mongoose.Document {
  _actorInfo?: ActorInfo;
  setActor(actorInfo: ActorInfo): this;
}

// Method to set actor info before saving
ApplicationFormKitSchema.methods.setActor = function (
  this: ApplicationFormKitDocument,
  actorInfo: ActorInfo
) {
  this._actorInfo = actorInfo;
  return this;
};

// Pre-save hook to handle submittedAt + audit trail logging
ApplicationFormKitSchema.pre("save", async function (next) {
  if (this.isModified("status") && !this.isNew) {
    try {
      const existing = (await (this.constructor as typeof mongoose.Model)
        .findById(this._id)
        .select("status")
        .lean()) as { status?: string } | null;

      const previousStatus = existing?.status;
      const nextStatus = this.status;

      const allowedNextStatuses =
        previousStatus && typeof previousStatus === "string"
          ? validTransitions[previousStatus]
          : [];

      if (!allowedNextStatuses.includes(nextStatus)) {
        return next(
          new Error(
            `❌ Invalid status transition: ${previousStatus} → ${nextStatus}`
          )
        );
      }

      // Determine fallback role based on transition type
      const transitionKey = `${previousStatus}→${nextStatus}`;

      const systemTransitions = [
        "bank_rejected→alternative_offered",
        "lottery_pool→lottery_selected",
        "lottery_pool→lottery_not_selected",
        "lottery_not_selected→waitlisted",
        "lottery_not_selected→refund_processing",
        "lottery_selected→finalization",
        "manual_unit_allocation→finalization",
        "bank_approved→preferential_check",
        "alternative_accepted→preferential_check",
        "refund_processing→refunded",
      ];

      const buyerTransitions = [
        "alternative_offered→alternative_accepted",
        "alternative_offered→opted_out",
      ];

      let fallbackRole: "admin" | "buyer" | "system" = "admin";
      if (systemTransitions.includes(transitionKey)) {
        fallbackRole = "system";
      } else if (buyerTransitions.includes(transitionKey)) {
        fallbackRole = "buyer";
      }

      // Get actor info from temporary storage
      const actorInput = (this as unknown as ApplicationFormKitDocument)
        ._actorInfo as ActorInfo | undefined;

      // Handle system vs real user IDs
      let userId;
      if (fallbackRole === "system" && !actorInput?.userId) {
        // Create or find a system user
        userId = new mongoose.Types.ObjectId("000000000000000000000000"); // System user ID
      } else {
        userId = actorInput?.userId
          ? new mongoose.Types.ObjectId(actorInput.userId)
          : null;
      }

      const actor = {
        userId: userId,
        name: actorInput?.name || null,
        role: actorInput?.role || fallbackRole,
      };

      // Add to audit trail
      this.auditTrail.push({
        status: this.status,
        timestamp: new Date(),
        actor,
        notes: actorInput?.notes || `Status changed to ${this.status}`,
      });

      // Clear temporary actor info
      delete (this as unknown as ApplicationFormKitDocument)._actorInfo;
    } catch (err) {
      return next(err as Error);
    }
  }

  // Set submittedAt only when first submitted
  if (
    this.isModified("status") &&
    this.status.startsWith("submitted_") &&
    !this.submittedAt
  ) {
    this.submittedAt = new Date();
  }

  next();
});

// Model Export
export const ApplicationFormKit =
  mongoose.models.ApplicationFormKit ||
  mongoose.model("ApplicationFormKit", ApplicationFormKitSchema);
