import mongoose from "mongoose";

type Field = {
  fieldName: string;
  value: string | number | boolean;
};

type UserPreference = {
  formId: mongoose.Types.ObjectId;
  fields: Field[];
};

type UnitRule = {
  fieldName: string;
  weight: number;
  isGrouped?: boolean;
};

type UnitPreference = {
  formId: mongoose.Types.ObjectId;
  rules: UnitRule[];
};

type UserPreferenceRule = {
  formId: mongoose.Types.ObjectId;
  fieldName: string;
  weight: number;
};

type AuditTrail = {
  status: string;
  timestamp?: string; // optional, defaults to Date.now
  actor: string;
  notes?: string;
};

export type LotteryConfigInput = {
  projectId: string;
  phaseId: string;
  userPreferenceMap: Record<string, UserPreference>; // key: userId or similar
  unitPreference: UnitPreference;
  userPreferenceRules: UserPreferenceRule[];
  state?: "configured" | "completed";
  completedAt?: string;
  auditTrail?: AuditTrail[];
};
