import mongoose, { Schema } from "mongoose";

const LotteryConfigSchema = new Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    phaseId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    triggerCount: {
      type: Number,
      required: true,
    },
    userPreferenceMap: {
      type: Map,
      of: new Schema({
        formId: { type: mongoose.Schema.Types.ObjectId, required: true },
        fields: [
          {
            fieldName: { type: String, required: true },
            value: Schema.Types.Mixed, // This can be string, number, etc.
          },
        ],
      }),
    },
    // Unit-level preference rules
    unitPreference: {
      formId: { type: mongoose.Schema.Types.ObjectId, required: true },
      rules: [
        {
          fieldName: { type: String, required: true },
          baseWeight: { type: Number, required: true },
          valueMap: [
            {
              value: { type: String, required: true },
              weight: { type: Number, required: true },
            },
          ],
          isGrouped: { type: Boolean, default: false },
        },
      ],
    },
    // Rules to calculate user scores
    userPreferenceRules: [
      {
        formId: { type: mongoose.Schema.Types.ObjectId, required: true },
        fieldName: { type: String, required: true },
        baseWeight: { type: Number, required: true },
        valueMap: [
          {
            value: { type: String, required: true },
            weight: { type: Number, required: true },
          },
        ],
      },
    ],
    // Configuration and completion state
    state: {
      type: String,
      enum: ["configured", "completed"],
      default: "configured",
    },
    // Timestamps
    // Just keep completedAt (createdAt and updatedAt will be auto-managed)
    completedAt: { type: Date },
    // Audit trail for tracking changes and actions
    auditTrail: [
      {
        status: { type: String, required: true }, // e.g. "created", "modified"
        timestamp: { type: Date, default: Date.now },
        actor: {
          type: Schema.Types.Mixed, // Can be ObjectId (legacy) or object with user details
          required: true,
        },
        notes: { type: String },
      },
    ],
  },
  { timestamps: true }
);
// ✅ Pre-save hook to auto-fill completedAt
LotteryConfigSchema.pre("save", function (next) {
  if (this.isModified("state") && this.state === "completed" && !this.completedAt) {
    this.completedAt = new Date();
  }
  next();
});

// Indexes
LotteryConfigSchema.index({ projectId: 1 });
LotteryConfigSchema.index({ phaseId: 1 });

export const LotteryConfig = mongoose.models.LotteryConfig || mongoose.model("LotteryConfig", LotteryConfigSchema);
