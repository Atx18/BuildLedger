import React, { useEffect, useState, useCallback, useMemo, useImperativeHandle, forwardRef } from "react";
import { useForm, FormProvider, FieldNamesMarkedBoolean } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ApplicationKitAPI } from "@/types/ApplicationKit";
import { ZodSchema } from '@/lib/zod/ZodSchema';
import { zodResolver } from '@hookform/resolvers/zod';

// Types
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select' | 'checkbox' | 'radio';
  options?: string[];
  value: string | string[];
  required?: boolean;
}

export interface FormSection {
  sectionName: string;
  formId: string;
  required: boolean;
  title: string;
  data: FormField[];
}

// Update FormData type
type FieldValue = string | number | string[] | undefined;
export interface FormData {
  [key: string]: Record<string, FieldValue> | FieldValue;
}

const FIELD_TYPES = {
  CHECKBOX: "checkbox",
  RADIO: "radio",
  DATE: "date",
  TEXT: "text",
} as const;

// API Service
class FormService {
  static async fetchFormDefinitions(formId: string) {
    const res = await fetch(`/api/form-definitions?id=${formId}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch form definitions: ${res.statusText}`);
    }
    const { data } = await res.json();
    return data;
  }

  static async fetchFormKit(formId: string) {
    const res = await fetch(`/api/application-form?id=${formId}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch form kit: ${res.statusText}`);
    }
    const { data, success } = await res.json();
    if (!success || !data) {
      throw new Error("Failed to fetch main form");
    }
    return data;
  }
}

// Field Components
const CheckboxField = ({
  field,
  fieldName,
  watch,
  setValue,
  error,
  register,
}: {
  field: FormField;
  fieldName: string;
  watch: import("react-hook-form").UseFormWatch<FormData>;
  setValue: import("react-hook-form").UseFormSetValue<FormData>;
  error?: string;
  register: import("react-hook-form").UseFormRegister<FormData>;
}) => {
  const currentValueRaw = watch(fieldName);
  // Ensure we always have an array for checkboxes
  const currentValue: string[] = Array.isArray(currentValueRaw) ? currentValueRaw : [];

  const validationRules = field.required
    ? {
        validate: (value: unknown) => {
          if (!Array.isArray(value) || value.length === 0) {
            return `${field.label} is required`;
          }
          return true;
        },
      }
    : {};

  register(fieldName, validationRules);

  const handleCheckboxChange = useCallback(
    (option: string, checked: boolean) => {
      const currentRaw = watch(fieldName);
      const current: string[] = Array.isArray(currentRaw) ? currentRaw : [];
      
      const updated = checked
        ? [...current, option]
        : current.filter((val: string) => val !== option);
      
      // Set the value as an array directly
      setValue(fieldName, updated, { shouldTouch: true, shouldValidate: true });
    },
    [watch, setValue, fieldName]
  );

  return (
    <div className="flex flex-col gap-1">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {field.options?.map((option) => (
          <label
            key={option}
            className="flex items-center gap-2 cursor-pointer"
          >
            <input
              type="checkbox"
              value={option}
              checked={currentValue.includes(option)}
              onChange={(e) => handleCheckboxChange(option, e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-sm">{option}</span>
          </label>
        ))}
      </div>
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-2 mt-1">
          <p className="text-red-600 text-sm font-medium">{error}</p>
        </div>
      )}
    </div>
  );
};

const RadioField = ({
  field,
  fieldName,
  setValue,
  watch,
  error,
  register,
}: {
  field: FormField;
  fieldName: string;
  setValue: import("react-hook-form").UseFormSetValue<FormData>;
  watch: import("react-hook-form").UseFormWatch<FormData>;
  error?: string;
  register: import("react-hook-form").UseFormRegister<FormData>;
}) => {
  const currentValueRaw = watch(fieldName);
  // Ensure the value is always a string to maintain controlled state
  const currentValue: string = typeof currentValueRaw === 'string' ? currentValueRaw : '';

  const validationRules = field.required
    ? { required: `${field.label} is required` }
    : {};
  // Register the field for validation, but do not render a hidden input
  register(fieldName, validationRules);
  const handleReset = useCallback(() => {
    setValue(fieldName, "", { shouldTouch: true, shouldValidate: true });
  }, [setValue, fieldName]);
  return (
    <div className="flex flex-col gap-2">
      <RadioGroup
        value={currentValue} // Always a string, never undefined
        onValueChange={(value) => {
          setValue(fieldName, value, { shouldTouch: true, shouldValidate: true });
        }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-2"
      >
        {field.options?.map((option) => (
          <div key={option} className="flex items-center space-x-2">
            <RadioGroupItem value={option} id={`${fieldName}-${option}`} />
            <Label
              htmlFor={`${fieldName}-${option}`}
              className="cursor-pointer text-sm"
            >
              {option}
            </Label>
          </div>
        ))}
      </RadioGroup>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="cursor-pointer text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-full px-3 py-1 mt-1 w-fit"
        onClick={handleReset}
      >
        Reset
      </Button>
      {error && <p className="text-red-600 text-sm font-medium">{error}</p>}
    </div>
  );
};

const InputField = ({
  field,
  fieldName,
  register,
  error,
}: {
  field: FormField;
  fieldName: string;
  register: import("react-hook-form").UseFormRegister<FormData>;
  error?: string;
}) => {
  const validationRules = field.required
    ? { required: `${field.label} is required` }
    : {};
  return (
    <div className="flex flex-col gap-1">
      <Input
        type={field.type === FIELD_TYPES.DATE ? "date" : "text"}
        id={fieldName}
        {...register(fieldName, validationRules)}
        className={
          error ? "border-red-500 focus:border-red-500 focus:ring-red-500" : ""
        }
      />
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-2 mt-1">
          <p className="text-red-600 text-sm font-medium">{error}</p>
        </div>
      )}
    </div>
  );
};

const getNestedError = (
  errors: import("react-hook-form").FieldErrors<FormData>,
  path: string
): string | undefined => {
  const parts = path.split(".");
  let current: unknown = errors;
  for (const part of parts) {
    if (
      current &&
      typeof current === "object" &&
      part in (current as Record<string, unknown>)
    ) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return (current as { message?: string })?.message;
};

// Add getFormError utility from booking-form
const getFormError = (
  errors: import("react-hook-form").FieldErrors<FormData>,
  touchedFields: FieldNamesMarkedBoolean<FormData>,
  sectionName: string,
  fieldName: string
): string | undefined => {
  // Check if field is touched first
  let isFieldTouched = false;
  const sectionTouched = touchedFields[sectionName];
  if (sectionTouched && typeof sectionTouched === "object" && !Array.isArray(sectionTouched)) {
    // @ts-expect-error: nested structure from react-hook-form
    isFieldTouched = !!(sectionTouched[sectionName]?.[fieldName] || sectionTouched[fieldName]);
  }
  if (!isFieldTouched) return undefined;
  // Try the double-nested path first (current structure)
  const doubleNestedPath = `${sectionName}.${sectionName}.${fieldName}`;
  const error = getNestedError(errors, doubleNestedPath);
  if (error) return error;
  // Fallback to single-nested path
  const singleNestedPath = `${sectionName}.${fieldName}`;
  return getNestedError(errors, singleNestedPath);
};

const FormFieldRenderer = ({
  field,
  fieldName,
  register,
  setValue,
  watch,
  errors,
  touchedFields,
}: {
  field: FormField;
  fieldName: string;
  register: import("react-hook-form").UseFormRegister<FormData>;
  setValue: import("react-hook-form").UseFormSetValue<FormData>;
  watch: import("react-hook-form").UseFormWatch<FormData>;
  errors: import("react-hook-form").FieldErrors<FormData>;
  touchedFields: Partial<FieldNamesMarkedBoolean<FormData>>;
}) => {
  // Parse the fieldName to get section and field parts
  const [sectionName, actualFieldName] = fieldName.split(".");
  // Use getFormError for error extraction
  const error = getFormError(
    errors,
    touchedFields as FieldNamesMarkedBoolean<FormData>,
    sectionName,
    actualFieldName
  );
  const isTouched = fieldName in touchedFields;
 console.log('[DynamicForm] Rendering field:', fieldName, 'Error:', error, 'Touched:', isTouched);
  const renderField = () => {
    switch (field.type) {
      case FIELD_TYPES.CHECKBOX:
        return (
          <CheckboxField
            field={field}
            fieldName={fieldName}
            watch={watch}
            setValue={setValue}
            error={error}
            register={register}
          />
        );
      case FIELD_TYPES.RADIO:
        return (
          <RadioField
            field={field}
            fieldName={fieldName}
            setValue={setValue}
            watch={watch}
            error={error}
            register={register}
          />
        );
      default:
        return (
          <InputField
            field={field}
            fieldName={fieldName}
            register={register}
            error={error}
          />
        );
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

const FormSections = ({
  formSections,
  loading,
  register,
  setValue,
  watch,
  errors,
  touchedFields,
}: {
  formSections: FormSection[];
  loading: boolean;
  register: import("react-hook-form").UseFormRegister<FormData>;
  setValue: import("react-hook-form").UseFormSetValue<FormData>;
  watch: import("react-hook-form").UseFormWatch<FormData>;
  errors: import("react-hook-form").FieldErrors<FormData>;
  touchedFields: Partial<FieldNamesMarkedBoolean<FormData>>;
}) => {
  const defaultAccordionValues = useMemo(
    () =>
      formSections
        ? formSections.map((section) => `${section.sectionName}-${section.formId}`)
        : [],
    [formSections]
  );
  if (!formSections) return null;
  if (loading || formSections.length === 0) {
    return (
      <div className="flex justify-center py-8">
        <p>Loading form...</p>
      </div>
    );
  }
  return (
    <Accordion
      type="multiple"
      defaultValue={defaultAccordionValues}
      className="w-full space-y-2"
    >
      {formSections.map((section) => (
        <AccordionItem
          key={`${section.sectionName}-${section.formId}`}
          value={`${section.sectionName}-${section.formId}`}
        >
          <AccordionTrigger>{section.title}</AccordionTrigger>
          <AccordionContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.isArray(section.data) && section.data.map((field, fieldIdx) => {
                const fieldName = `${section.sectionName}.${field.name}`;
                return (
                  <FormFieldRenderer
                    key={`${field.name}-${fieldIdx}`}
                    field={field}
                    fieldName={fieldName}
                    register={register}
                    setValue={setValue}
                    watch={watch}
                    errors={errors}
                    touchedFields={touchedFields}
                  />
                );
              })}
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
};

// Main Dynamic Form Component
interface ApplicationDynamicFormProps {
  applicationData: ApplicationKitAPI;
  formId: string;
  mode: "edit" | "view";
  onSubmit: (data: FormData) => void;
}

export interface ApplicationDynamicFormHandle {
  submit: () => void;
  saveDraft: () => void;
  touchAllFields: () => void;
}

const ApplicationDynamicForm = forwardRef<ApplicationDynamicFormHandle, ApplicationDynamicFormProps>(
  ({ applicationData, formId, onSubmit }, ref) => {
    const [formSections, setFormSections] = useState<FormSection[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Build ZodCompatibleField array from formSections
    const allFields = useMemo(() => {
      return formSections.flatMap((section) =>
        section.data.map((field) => ({
          ...field,
          name: `${section.sectionName}.${field.name}`,
          required: field.required || false,
          sectionName: section.sectionName,
          sectionRequired: section.required,
        }))
      );
    }, [formSections]);

    // Generate zodSchema and resolver from correct field types
    const zodSchema = useMemo(() => {
      if (allFields.length === 0) return null;
      return ZodSchema(allFields);
    }, [allFields]);

    const resolver = useMemo(() => {
      if (!zodSchema) return undefined;
      return zodResolver(zodSchema);
    }, [zodSchema]);

    // Merge API data into form sections
    const mergeFilledData = useCallback(
      (sections: FormSection[], filledData: ApplicationKitAPI) => {
        if (!filledData?.formData) return sections;
        return sections.map((section) => {
          const filledSection = filledData.formData?.find(
            (s) => s.sectionName === section.sectionName
          );
          if (!filledSection || typeof filledSection.data !== 'object') return section;
          return {
            ...section,
            data: section.data.map((field) => ({
              ...field,
              value:
                filledSection.data && typeof filledSection.data === 'object' && !Array.isArray(filledSection.data) && Object.prototype.hasOwnProperty.call(filledSection.data, field.name)
                  ? (filledSection.data as Record<string, unknown>)[field.name] as string | string[] || ""
                  : "",
            })),
          };
        });
      },
      []
    );

    useEffect(() => {
      async function fetchAndBuildForm() {
        setLoading(true);
        setError(null);
        try {
          const kit = await FormService.fetchFormKit(formId);
          const parsedSections = await Promise.all(
            (kit.formData as { sectionName: string; formId: string; required?: boolean }[]).map(async (section) => {
              const definition = await FormService.fetchFormDefinitions(section.formId);
              return {
                sectionName: section.sectionName,
                formId: section.formId,
                required: section.required ?? false,
                title: definition.title || section.sectionName,
                data: (definition.fields as FormField[]).map((field) => ({
                  name: field.name,
                  label: field.label,
                  type: field.type,
                  options: field.options,
                  value: "",
                  required: field.required || false,
                })),
              };
            })
          );
          setFormSections(mergeFilledData(parsedSections, applicationData));
        } catch (err) {
          setError(err instanceof Error ? err.message : "Unexpected error");
        } finally {
          setLoading(false);
        }
      }
      fetchAndBuildForm();
    // Only depend on formId and the unique id of the application
    }, [formId, applicationData, mergeFilledData]);

    // Build defaultValues for react-hook-form
    const defaultValues = useMemo(() => {
      const values: FormData = {};
      formSections.forEach((section) => {
        if (!values[section.sectionName]) values[section.sectionName] = {};
        if (section.data && Array.isArray(section.data)) {
          section.data.forEach((field) => {
            // Initialize checkbox fields as empty arrays, others as empty strings
            const defaultValue = field.type === FIELD_TYPES.CHECKBOX 
              ? (Array.isArray(field.value) ? field.value : [])
              : (field.value || "");
              
            (values[section.sectionName] as Record<string, string | number | string[] | undefined>)[field.name] = defaultValue;
          });
        }
      });
      return values;
    }, [formSections]);

    const methods = useForm<FormData>({
      mode: "onChange",
      defaultValues,
      resolver,
    });
    const {
      register,
      setValue,
      handleSubmit,
      watch,
      formState: { errors, touchedFields },
    } = methods;


    useImperativeHandle(ref, () => ({
      submit: () => {
        console.log('[DynamicForm] submit function called');
        // Directly trigger react-hook-form's handleSubmit
        methods.handleSubmit(
          (data) => {
            console.log('[DynamicForm] onSubmit called with:', data);
            onSubmit(data);
          },
          (errors) => {
            console.log('[DynamicForm] validation errors:', errors);
          }
        )();
      },
      saveDraft: () => {
        console.log('[DynamicForm] saveDraft called');
        onSubmit(methods.getValues());
      },
      touchAllFields: () => {
        // Mark all fields as touched
        formSections.forEach((section) => {
          section.data.forEach((field) => {
            const fieldPath = `${section.sectionName}.${field.name}`;
            methods.setValue(fieldPath, methods.getValues(fieldPath), { shouldTouch: true });
          });
        });
      }
    }), [methods, onSubmit, formSections]);
    React.useEffect(() => {
      if (ref) {
        console.log('[DynamicForm] useImperativeHandle ref set', ref);
      }
    }, [ref]);

    useEffect(() => {
      methods.reset(defaultValues);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [defaultValues]);

    if (error) {
      return <div className="text-red-600">{error}</div>;
    }

    return (
      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit((data) => {
            console.log('[DynamicForm] onSubmit called with:', data);
            onSubmit(data);
          })}
        >
          <FormSections
            formSections={formSections}
            loading={loading}
            register={register}
            setValue={setValue}
            watch={watch}
            errors={errors}
            touchedFields={touchedFields}
          />
          {/* No hidden or debug submit button needed */}
        </form>
      </FormProvider>
    );
  }
);

ApplicationDynamicForm.displayName = "ApplicationDynamicForm";

export default ApplicationDynamicForm;