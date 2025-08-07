import { Label } from "@/components/ui/label";
import { CheckboxField, RadioField, InputField } from "./FormFields";
import { FieldComponentProps, FIELD_TYPES, FormData, TouchedFields } from "../types";
import { FieldErrors } from "react-hook-form";

// Utility function to get form errors with proper typing
const getFormError = (
  errors: FieldErrors<FormData>,
  touchedFields: TouchedFields,
  sectionName: string,
  fieldName: string
): string | undefined => {
  // Check if field is touched first
  const isFieldTouched = touchedFields[sectionName]?.[fieldName];

  if (!isFieldTouched) return undefined;

  // Check for error in the nested structure
  const sectionErrors = errors[sectionName];
  if (sectionErrors && typeof sectionErrors === 'object' && fieldName in sectionErrors) {
    const fieldError = (sectionErrors as Record<string, { message?: string }>)[fieldName];
    return fieldError?.message;
  }

  return undefined;
};

interface FormFieldRendererProps extends Omit<FieldComponentProps, 'error'> {
  errors: FieldErrors<FormData>;
  touchedFields: TouchedFields;
}

export const FormFieldRenderer = ({
  field,
  fieldName,
  register,
  setValue,
  watch,
  errors,
  touchedFields,
}: FormFieldRendererProps) => {
  // Parse the fieldName to get section and field parts
  const [sectionName, actualFieldName] = fieldName.split(".");
  const error = getFormError(
    errors,
    touchedFields,
    sectionName,
    actualFieldName
  );

  const renderField = () => {
    const fieldProps: FieldComponentProps = {
      field,
      fieldName,
      register,
      setValue,
      watch,
      error,
    };

    switch (field.type) {
      case FIELD_TYPES.CHECKBOX:
        return <CheckboxField {...fieldProps} />;
      case FIELD_TYPES.RADIO:
        return <RadioField {...fieldProps} />;
      default:
        return <InputField {...fieldProps} />;
    }
  };

  return (
    <div className="flex flex-col space-y-2">
      <Label htmlFor={fieldName} className={error ? "text-red-700" : ""}>
        {field.label}
        {field.required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      {renderField()}
    </div>
  );
};