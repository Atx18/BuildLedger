import { useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { FieldComponentProps, FIELD_TYPES, FieldValue } from "../types";

export const CheckboxField = ({
  field,
  fieldName,
  watch,
  setValue,
  error,
  register,
}: FieldComponentProps) => {
  const currentValue = watch(fieldName) || [];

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
      const rawValue = watch(fieldName);
      const current = Array.isArray(rawValue) ? rawValue : [];
      const updated = checked
        ? [...current, option]
        : current.filter((val: string) => val !== option);
      setValue(fieldName, updated as FieldValue, { shouldTouch: true, shouldValidate: true });
    },
    [watch, setValue, fieldName]
  );

  if (!field.options) return null;

  return (
    <div className="flex flex-col gap-1">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {field.options.map((option) => (
          <label
            key={option}
            className="flex items-center gap-2 cursor-pointer"
          >
            <input
              type="checkbox"
              value={option}
              checked={Array.isArray(currentValue) && currentValue.includes(option)}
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

export const RadioField = ({
  field,
  fieldName,
  setValue,
  watch,
  error,
  register,
}: FieldComponentProps) => {
  // Ensure the value is always a string to maintain controlled state
  const watchValue = watch(fieldName);
  const currentValue = (typeof watchValue === 'string' ? watchValue : '') || "";

  register(fieldName, {});

  const handleReset = useCallback(() => {
    setValue(fieldName, "" as FieldValue, { shouldTouch: true, shouldValidate: true });
  }, [setValue, fieldName]);

  if (!field.options) return null;

  return (
    <div className="flex flex-col gap-2">
      <input
        type="text"
        className="sr-only"
        {...register(fieldName, {})}
        tabIndex={-1}
        aria-hidden="true"
      />
      <RadioGroup
        value={currentValue} // Always a string, never undefined
        onValueChange={(value) => {
          setValue(fieldName, value as FieldValue, {
            shouldTouch: true,
            shouldValidate: true,
          });
        }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-2"
      >
        {field.options.map((option) => (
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

export const InputField = ({
  field,
  fieldName,
  register,
  error,
  setValue,
}: FieldComponentProps) => {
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
        onChange={(e) => {
          setValue(fieldName, e.target.value as FieldValue, {
            shouldTouch: true,
            shouldValidate: true,
          });
        }}
      />
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-2 mt-1">
          <p className="text-red-600 text-sm font-medium">{error}</p>
        </div>
      )}
    </div>
  );
};