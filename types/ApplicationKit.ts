import { ApplicationState } from "@/schemas/config/enums";
import mongoose from "mongoose";

export enum ApplicationFormKitType {
  KIT = "kit",
  APPLICATION = "application",
}

export type FormItemType = {
  sectionName: string;
  subsection: string;
  formId: string;
  data: Record<string, string | number | string[]>;
  required?: boolean;
};

export type Form = {
  _id: string;
  name: string;
  title: string;
  fields: Array<{
    name: string;
    label: string;
    type: 'text' | 'email' | 'password' | 'number' | 'select' | 'radio' | 'checkbox' | 'file';
    options?: string[]; // Only for select, radio, checkbox
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    email?: boolean;
    phone?: boolean;
    defaultValue?: unknown;
  }>;
}


export type FormItemExpandedType = {
  sectionName: string;
  subsection: string;
  formId: Form;
  data: Record<string, string | number | string[]>;
  required?: boolean;
  status?: string;
  broker?: {
    name?: string;
    companyName?: string;
    registrationId?: string;
  };
}


export interface CreateApplicationInput {
  applicationId?: string; 
  projectId: string;
  phaseId: string;
  unitId?: string; // optional as per schema
  mode?: "online" | "offline";
  createdBy: mongoose.Types.ObjectId;
  type?: "kit" | "application"; // default is "kit"
  status?: string; // can be any valid status enum
  formData: FormItemType[];
  broker?: {
    name?: string;
    companyName?: string;
    registrationId?: string;
  };
}

export interface UpdateApplicationInput {
  applicationId?: string; 
  phaseId?: string;
  mode?: "online" | "offline";
  updatedBy?: mongoose.Types.ObjectId;
  notes?: string; // optional notes for audit trail
  formData?: FormItemType[];
  broker?: {
    name?: string;
    companyName?: string;
    registrationId?: string;
  };
  individualForm?: FormItemType[];
  corporateForm?: FormItemType[];
  status?: ApplicationState;
}

export interface FormSection {
  sectionName: string;
  firstName?: string;
  lastName?: string;
  data: Record<string, string | number | string[]>;
  formData?: FormItemType[];
  status?: string;
  broker?: {
    name?: string;
    companyName?: string;
    registrationId?: string;
  };
}

export interface ApplicationRaw {
  _id: string;
  applicationId: string;
  projectId: string;
  phaseId: string;
  unitId?: string;
  status: string;
  type: "kit" | "application";
  formData: FormItemType[];
  mode: "online" | "offline";
  highPreference?: boolean;
  allowRefund?: boolean;
  broker?: {
    name?: string;
    companyName?: string;
    registrationId?: string;
  };
  createdAt: string;
  submittedAt?: string;
  updatedAt?: string;
}

export interface PhaseAPI {
  phaseId?: string;
  id?: string;
  name?: string;
  label?: string;
}

export interface AuditTrailEntry {
  status: string;
  timestamp: Date | string;
  actor: {
    userId: string;
    name?: string;
    role?: string;
  };
  notes?: string;
}

export interface ApplicationKitAPI {
  _id: string;
  applicationId: string;
  projectId?: { name?: string };
  phaseId?: { name?: string };
  unitId?: { unitId?: string };
  applicationType?: string;
  type?: "kit" | "application";
  status?: string;
  mode?: string;
  formData?: FormItemExpandedType[];
  submittedAt?: string;
  updatedAt?: string;
  createdAt?: string;
  isVisible?: boolean;
  broker?: {
    name?: string;
    companyName?: string;
    registrationId?: string;
  };
  auditTrail?: AuditTrailEntry[];
}

export interface ApplicationPayload {
  applicationId?: string;
  _id?: string;
  projectId: string;
  phaseId: string;
  status: "draft" | "submitted_offline_payment";
  createdBy: string | undefined;
  formData: {
    sectionName: string;
    subsection?: string;
    formId: string;
    required: boolean;
    data: Record<string, unknown>;
  }[];
  type: string;
  mode: string;
  highPreference: boolean;
  allowRefund: boolean;
}
