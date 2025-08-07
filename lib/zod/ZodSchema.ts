import { ZodCompatibleField } from "@/app/bookings/booking-form/types";
import { z, ZodTypeAny } from "zod";

type FieldType =
  | "text"
  | "date"
  | "checkbox"
  | "radio"
  | "email"
  | "number"
  | "select";

interface Field {
  name: string; // in format "SectionName.fieldName"
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
}

// No hardcoded list - we'll use the sectionRequired property from fields

// Field patterns for validation
const VALIDATION_PATTERNS = {
  email: /^\S+@\S+\.\S+$/,
  phone: /^[6-9]\d{9}$/,
  aadhaar: /^\d{12}$/,
  pan: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
  pin: /^\d{6}$/,
  ifsc: /^[A-Z]{4}0[A-Z0-9]{6}$/,
  accountNumber: /^\d{9,18}$/,
  // Date patterns - supports multiple formats
  dateISO: /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
  dateSlash: /^\d{2}\/\d{2}\/\d{4}$/, // DD/MM/YYYY
  dateDash: /^\d{2}-\d{2}-\d{4}$/, // DD-MM-YYYY
} as const;

const VALIDATION_MESSAGES = {
  email: "Invalid email address",
  phone: "Phone number must be a valid 10-digit Indian mobile number",
  aadhaar: "Aadhaar must be 12 digits",
  pan: "Invalid PAN format",
  pin: "PIN code must be 6 digits",
  ifsc: "Invalid IFSC code format",
  accountNumber: "Account number must be 9-18 digits",
  age: "Age must be a number between 18 and 100",
  gender: "Invalid gender selected",
  dob: "Invalid date of birth",
  dobFormat: "Date must be in DD/MM/YYYY, DD-MM-YYYY, or YYYY-MM-DD format",
  dobAge: "Age must be between 18 and 100 years",
  dobFuture: "Date of birth cannot be in the future",
} as const;

const GENDER_OPTIONS = ["Male", "Female"] as const;

/**
 * Check if a value is considered empty
 */
const isEmpty = (value: unknown): boolean => {
  if (value === null || value === undefined || value === "") return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "object") {
    return Object.keys(value).length === 0 || 
           Object.values(value).every(v => isEmpty(v));
  }
  return false;
};

/**
 * Check if a section has any filled fields
 */
const sectionHasFilledFields = (sectionData: Record<string, unknown>): boolean => {
  if (!sectionData || typeof sectionData !== "object") return false;
  
  return Object.values(sectionData).some(value => !isEmpty(value));
};

/**
 * Validates date of birth with comprehensive checks
 */
const validateDOB = (dateStr: string): { isValid: boolean; error?: string } => {
  if (!dateStr) return { isValid: false, error: VALIDATION_MESSAGES.dob };

  let date: Date;
  
  // Try to parse different date formats
  if (VALIDATION_PATTERNS.dateISO.test(dateStr)) {
    // YYYY-MM-DD format
    date = new Date(dateStr);
  } else if (VALIDATION_PATTERNS.dateSlash.test(dateStr)) {
    // DD/MM/YYYY format
    const [day, month, year] = dateStr.split('/');
    date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  } else if (VALIDATION_PATTERNS.dateDash.test(dateStr)) {
    // DD-MM-YYYY format
    const [day, month, year] = dateStr.split('-');
    date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  } else {
    return { isValid: false, error: VALIDATION_MESSAGES.dobFormat };
  }

  // Check if date is valid
  if (isNaN(date.getTime())) {
    return { isValid: false, error: VALIDATION_MESSAGES.dob };
  }

  // Check if date is not in the future
  const today = new Date();
  if (date > today) {
    return { isValid: false, error: VALIDATION_MESSAGES.dobFuture };
  }

  // Calculate age
  const age = today.getFullYear() - date.getFullYear();
  const monthDiff = today.getMonth() - date.getMonth();
  const dayDiff = today.getDate() - date.getDate();
  
  let actualAge = age;
  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
    actualAge--;
  }

  // Check age range (18 to 100 years)
  if (actualAge < 18 || actualAge > 100) {
    return { isValid: false, error: VALIDATION_MESSAGES.dobAge };
  }

  return { isValid: true };
};

/**
 * Helper for optional fields with conditional validation
 * Only validates if the field has a value (not empty/undefined)
 */
const createOptionalValidator = <T extends z.ZodTypeAny>(
  validator: T,
  refineFn: (val: z.infer<T>) => boolean,
  message: string
) =>
  validator
    .optional()
    .refine(
      (val) => val === undefined || val === "" || refineFn(val),
      { message }
    );

/**
 * Creates validators for text-based fields with format validation
 */
const createTextValidator = (field: Field, isRequired: boolean): ZodTypeAny => {
  const fieldLower = field.name.toLowerCase();
  let validator: ZodTypeAny = z.string();

  if (isRequired) {
    validator = (validator as z.ZodString).min(1, `${field.label} is required`);
  } else {
    validator = validator.optional();
  }

  // Apply format-specific validation for optional fields
  if (!isRequired) {
    if (fieldLower.includes("email")) {
      return createOptionalValidator(
        z.string(),
        (val) => VALIDATION_PATTERNS.email.test(val),
        VALIDATION_MESSAGES.email
      );
    }

    if (fieldLower.includes("mobile") || fieldLower.includes("phone")) {
      return createOptionalValidator(
        z.string(),
        (val) => VALIDATION_PATTERNS.phone.test(val),
        VALIDATION_MESSAGES.phone
      );
    }

    if (fieldLower.includes("aadhaar") || fieldLower.includes("aadhar")) {
      return createOptionalValidator(
        z.string(),
        (val) => VALIDATION_PATTERNS.aadhaar.test(val),
        VALIDATION_MESSAGES.aadhaar
      );
    }

    if (fieldLower.includes("pin")) {
      return createOptionalValidator(
        z.string(),
        (val) => VALIDATION_PATTERNS.pin.test(val),
        VALIDATION_MESSAGES.pin
      );
    }

    if (fieldLower.includes("ifsc")) {
      return createOptionalValidator(
        z.string(),
        (val) => VALIDATION_PATTERNS.ifsc.test(val),
        VALIDATION_MESSAGES.ifsc
      );
    }

    if (fieldLower.includes("account") && (fieldLower.includes("number") || fieldLower.includes("no"))) {
      return createOptionalValidator(
        z.string(),
        (val) => VALIDATION_PATTERNS.accountNumber.test(val),
        VALIDATION_MESSAGES.accountNumber
      );
    }

    if (fieldLower.includes("age")) {
      return createOptionalValidator(
        z.string(),
        (val) => {
          const age = Number(val);
          return /^\d+$/.test(val) && age >= 18 && age <= 100;
        },
        VALIDATION_MESSAGES.age
      );
    }

    if (fieldLower.includes("gender")) {
      return createOptionalValidator(
        z.string(),
        (val) => GENDER_OPTIONS.includes(val as typeof GENDER_OPTIONS[number]),
        VALIDATION_MESSAGES.gender
      );
    }

    // DOB validation for optional fields
    if (fieldLower.includes("dob") || fieldLower.includes("birth") || fieldLower.includes("date_of_birth")) {
      return z
        .string()
        .optional()
        .refine(
          (val) => {
            if (val === undefined || val === "") return true;
            const result = validateDOB(val);
            return result.isValid;
          },
          (val) => {
            if (!val) return { message: VALIDATION_MESSAGES.dob };
            const result = validateDOB(val as string);
            return { message: result.error || VALIDATION_MESSAGES.dob };
          }
        );
    }
  } else {
    // Apply format validation for required fields
    if (fieldLower.includes("email")) {
      validator = (validator as z.ZodString).refine(
        (val) => VALIDATION_PATTERNS.email.test(val),
        { message: VALIDATION_MESSAGES.email }
      );
    }

    if (fieldLower.includes("mobile") || fieldLower.includes("phone")) {
      validator = (validator as z.ZodString).refine(
        (val) => VALIDATION_PATTERNS.phone.test(val),
        { message: VALIDATION_MESSAGES.phone }
      );
    }

    if (fieldLower.includes("aadhaar") || fieldLower.includes("aadhar")) {
      validator = (validator as z.ZodString).refine(
        (val) => VALIDATION_PATTERNS.aadhaar.test(val),
        { message: VALIDATION_MESSAGES.aadhaar }
      );
    }

    if (fieldLower.includes("pin")) {
      validator = (validator as z.ZodString).refine(
        (val) => VALIDATION_PATTERNS.pin.test(val),
        { message: VALIDATION_MESSAGES.pin }
      );
    }

    if (fieldLower.includes("ifsc")) {
      validator = (validator as z.ZodString).refine(
        (val) => VALIDATION_PATTERNS.ifsc.test(val),
        { message: VALIDATION_MESSAGES.ifsc }
      );
    }

    if (fieldLower.includes("account") && (fieldLower.includes("number") || fieldLower.includes("no"))) {
      validator = (validator as z.ZodString).refine(
        (val) => VALIDATION_PATTERNS.accountNumber.test(val),
        { message: VALIDATION_MESSAGES.accountNumber }
      );
    }

    if (fieldLower.includes("age")) {
      validator = (validator as z.ZodString).refine(
        (val) => {
          const age = Number(val);
          return /^\d+$/.test(val) && age >= 18 && age <= 100;
        },
        { message: VALIDATION_MESSAGES.age }
      );
    }

    if (fieldLower.includes("gender")) {
      validator = (validator as z.ZodString).refine(
        (val) => GENDER_OPTIONS.includes(val as typeof GENDER_OPTIONS[number]),
        { message: VALIDATION_MESSAGES.gender }
      );
    }

    // DOB validation for required fields
    if (fieldLower.includes("dob") || fieldLower.includes("birth") || fieldLower.includes("date_of_birth")) {
      validator = (validator as z.ZodString).refine(
        (val) => {
          const result = validateDOB(val);
          return result.isValid;
        },
        (val) => {
          const result = validateDOB(val);
          return { message: result.error || VALIDATION_MESSAGES.dob };
        }
      );
    }
  }

  return validator;
};

/**
 * Creates validators for radio fields
 */
const createRadioValidator = (field: Field, isRequired: boolean): ZodTypeAny => {
  if (isRequired) {
    return z
      .string()
      .min(1, `${field.label} is required`)
      .refine(
        (val) => field.options?.includes(val) ?? false,
        { message: `Please select a valid option for ${field.label}` }
      );
  }

  // For optional radio fields, validate only if a value is provided
  return z
    .string()
    .optional()
    .refine(
      (val) => val === undefined || val === "" || (field.options?.includes(val) ?? false),
      { message: `Please select a valid option for ${field.label}` }
    );
};

/**
 * Creates validators for checkbox fields
 */
const createCheckboxValidator = (field: Field, isRequired: boolean): ZodTypeAny => {
  let validator: ZodTypeAny = z.array(z.string());

  if (isRequired) {
    validator = (validator as z.ZodArray<z.ZodString>).min(
      1,
      `Please select at least one option for ${field.label}`
    );
  } else {
    // For optional checkbox fields, allow empty arrays
    validator = z
      .array(z.string())
      .optional()
      .transform((val) => val ?? []);
  }

  // Validate that all selected options are valid
  if (field.options && field.options.length > 0) {
    validator = validator.refine(
      (val: string[]) => {
        if (!val || val.length === 0) return true; // Allow empty for optional fields
        return val.every((item) => field.options!.includes(item));
      },
      { message: `Invalid option selected for ${field.label}` }
    );
  }

  return validator;
};

/**
 * Creates a validator for a single field based on its type and requirements
 */
const createFieldValidator = (field: Field, isRequired: boolean): ZodTypeAny => {
  switch (field.type) {
    case "text":
    case "date":
    case "email":
    case "number":
      return createTextValidator(field, isRequired);

    case "radio":
      return createRadioValidator(field, isRequired);

    case "checkbox":
      return createCheckboxValidator(field, isRequired);

    case "select":
      if (isRequired) {
        return z
          .string()
          .min(1, `${field.label} is required`)
          .refine(
            (val) => field.options?.includes(val) ?? false,
            { message: `Please select a valid option for ${field.label}` }
          );
      }
      return z
        .string()
        .optional()
        .refine(
          (val) => val === undefined || val === "" || (field.options?.includes(val) ?? false),
          { message: `Please select a valid option for ${field.label}` }
        );

    default:
      console.warn(`Unknown field type: ${field.type}`);
      return z.any().optional();
  }
};

/**
 * Creates a conditional section validator that implements the required logic:
 * - If section is completely empty, it's valid
 * - If any field is filled, then all required fields must be filled
 */
const createConditionalSectionValidator = (
  sectionName: string,
  sectionFields: Record<string, ZodTypeAny>,
  fieldsMetadata: Record<string, { required: boolean; label: string }>
) => {
  const baseSchema = z.object(sectionFields);
  
  return baseSchema.refine(
    (sectionData) => {
      // If the section is completely empty, it's valid
      if (!sectionHasFilledFields(sectionData)) {
        return true;
      }
      
      // If any field is filled, check that all required fields are also filled
      const requiredFields = Object.entries(fieldsMetadata)
        .filter(([, meta]) => meta.required)
        .map(([fieldName]) => fieldName);
      
      for (const requiredField of requiredFields) {
        const value = sectionData[requiredField];
        if (isEmpty(value)) {
          return false;
        }
      }
      
      return true;
    },
    (sectionData) => {
      // Find the first missing required field to show a specific error
      const requiredFields = Object.entries(fieldsMetadata)
        .filter(([, meta]) => meta.required)
        .map(([fieldName, meta]) => ({ fieldName, label: meta.label }));
      
      for (const { fieldName, label } of requiredFields) {
        const value = sectionData[fieldName];
        if (isEmpty(value)) {
          return {
            message: `${label}`,
            path: [fieldName]
          };
        }
      }
      
      return {
        message: `All required fields must be completed when any field in ${sectionName} is filled`,
        path: []
      };
    }
  );
};

/**
 * Main function to create Zod schema from field definitions
 */
export function ZodSchema(fields: ZodCompatibleField[]) {
  const schemaShape: Record<string, ZodTypeAny> = {};
  const sectionMap: Record<string, Record<string, ZodTypeAny>> = {};
  const sectionMetadata: Record<string, Record<string, { required: boolean; label: string }>> = {};
  const sectionRequiredStatus: Record<string, boolean> = {};

  // Process each field and organize by section
  fields.forEach((field) => {
    const [sectionName, fieldName] = field.name.split(".");
    
    if (!sectionName || !fieldName) {
      console.warn(`Invalid field name format: ${field.name}`);
      return;
    }

    if (!sectionMap[sectionName]) {
      sectionMap[sectionName] = {};
      sectionMetadata[sectionName] = {};
    }

    // Track section required status from the field's sectionRequired property
    sectionRequiredStatus[sectionName] = field.sectionRequired;
    
    const isStrictSection = field.sectionRequired;
    
    // For strict sections, use the original required logic
    // For non-strict sections, all fields are initially optional (conditional validation happens at section level)
    const isRequiredField = isStrictSection ? !!(field.required) : false;
    
    sectionMap[sectionName][fieldName] = createFieldValidator(field, isRequiredField);
    sectionMetadata[sectionName][fieldName] = {
      required: !!(field.required),
      label: field.label
    };
  });

  // Create section objects with conditional validation
  for (const sectionName in sectionMap) {
    const isStrictSection = sectionRequiredStatus[sectionName];
    
    if (isStrictSection) {
      // For strict sections, use standard validation
      schemaShape[sectionName] = z.object(sectionMap[sectionName]);
    } else {
      // For non-strict sections, use conditional validation
      schemaShape[sectionName] = createConditionalSectionValidator(
        sectionName,
        sectionMap[sectionName],
        sectionMetadata[sectionName]
      );
    }
  }

  return z.object(schemaShape);
}