import { useMemo } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FormFieldRenderer } from "./FormFieldRenderer";
import { FormSectionsProps } from "../types";

export const FormSections = ({
  formSections,
  loading,
  register,
  setValue,
  watch,
  errors,
  touchedFields,
}: FormSectionsProps) => {
  const defaultAccordionValues = useMemo(
    () =>
      formSections.map((section) => `${section.sectionName}-${section.formId}`),
    [formSections]
  );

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
              {section.data.map((field, fieldIdx) => {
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