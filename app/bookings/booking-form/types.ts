import { UseFormRegister, UseFormWatch, FieldErrors } from "react-hook-form";
import { ApplicationPayload } from "@/types/ApplicationKit";

// Field Types
export type FieldType = "text" | "number" | "date" | "select" | "checkbox" | "radio";

// Form Field Interface
export interface FormField {
  name: string;
  label: string;
  type: FieldType;
  options?: string[];
  value: string | string[];
  required?: boolean;
}

// Form Section Interface
export interface FormSection {
  sectionName: string;
  formId: string;
  required: boolean;
  title: string;
  data: FormField[];
}

// Form Data Type with proper nesting
export interface FormData {
  [sectionName: string]: {
    [fieldName: string]: string | string[] | number | boolean | undefined;
  };
}

// Field value type for setValue operations
export type FieldValue = string | string[] | number | boolean | undefined;

// Properly typed touched fields structure
export interface TouchedFields {
  [sectionName: string]: {
    [fieldName: string]: boolean | undefined;
  } | undefined;
}

// Zod Compatible Field Interface
export interface ZodCompatibleField extends FormField {
  sectionName: string;
  sectionRequired: boolean;
}

// Project Info Interface
export interface ProjectInfo {
  projectId: string;
  phaseId: string;
  microLocation: string;
  projectName: string;
  location: string;
}

// Application Form Page Props
export type ApplicationFormPageProps = {
  draftApplication?: ApplicationPayload | null;
};

// Field Component Props
export interface FieldComponentProps {
  field: FormField;
  fieldName: string;
  register: UseFormRegister<FormData>;
  setValue: (name: string, value: FieldValue, options?: { shouldTouch?: boolean; shouldValidate?: boolean }) => void;
  watch: UseFormWatch<FormData>;
  error?: string;
}

// Form Sections Component Props
export interface FormSectionsProps {
  formSections: FormSection[];
  loading: boolean;
  register: UseFormRegister<FormData>;
  setValue: (name: string, value: FieldValue, options?: { shouldTouch?: boolean; shouldValidate?: boolean }) => void;
  watch: UseFormWatch<FormData>;
  errors: FieldErrors<FormData>;
  touchedFields: TouchedFields;
}

// Action Buttons Props
export interface ActionButtonsProps {
  onSaveDraft: () => void;
  onSubmit: () => void;
  submitLoading: boolean;
  onBack: () => void;
}

// Review Section Props
export interface ReviewSectionProps {
  formSections: FormSection[];
  formSnapshot: FormData;
  onEdit: () => void;
  onConfirm: () => void;
  isSubmitting: boolean;
}

// Form Header Props
export interface FormHeaderProps {
  projectName?: string;
  location?: string;
  microLocation?: string;
  loading?: boolean;
}

// Constants
export const FIELD_TYPES = {
  CHECKBOX: "checkbox",
  RADIO: "radio", 
  DATE: "date",
  TEXT: "text",
} as const;

export const FORM_ID = "687b43f1bf7983a30c44df62";

// API Response Types
export interface FormDefinitionResponse {
  data: {
    title: string;
    fields: Array<{
      name: string;
      label: string;
      type: string;
      options?: string[];
      required?: boolean;
    }>;
  };
}

export interface FormKitResponse {
  data: {
    formData: Array<{
      sectionName: string;
      formId: string;
      required?: boolean;
    }>;
  };
  success: boolean;
}

export interface ProjectPhaseResponse {
  success: boolean;
  data: {
    projectId: {
      _id: string;
      name: string;
      microLocation: string;
      location: string;
    };
    _id: string;
  };
}

export interface ApplicationSubmissionResponse {
  success: boolean;
  message?: string;
  error?: string;
}