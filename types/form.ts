// types/form.ts
export type FieldTy = {
  name: string;
  label: string;
  type: "text" | "date" | "select" | "radio" | "checkbox" | "email" | "number"; // add more as needed
  required?: boolean;
  options?: string[]; // for select, radio, checkbox
  validations?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
  };
};
