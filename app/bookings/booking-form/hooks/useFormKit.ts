import { useState, useCallback, useEffect } from "react";
import { FormService } from "../services";
import { FormSection, FORM_ID, FieldType } from "../types";

export const useFormKit = () => {
  const [formSections, setFormSections] = useState<FormSection[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFormKit = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await FormService.fetchFormKit(FORM_ID);

      const parsedSections = await Promise.all(
        data.formData.map(
          async (section: {
            sectionName: string;
            formId: string;
            required?: boolean;
          }) => {
            const definition = await FormService.fetchFormDefinitions(
              section.formId
            );

            return {
              sectionName: section.sectionName,
              formId: section.formId,
              required: section.required ?? false,
              title: definition.title || section.sectionName,
              data: definition.fields.map(
                (field: {
                  name: string;
                  label: string;
                  type: string;
                  options?: string[];
                  required?: boolean;
                }) => ({
                  name: field.name,
                  label: field.label,
                  type: field.type as FieldType,
                  options: field.options,
                  value: "",
                  required: field.required || false,
                })
              ),
            };
          }
        )
      );

      setFormSections(parsedSections);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unexpected error";
      console.error("Form fetch error:", err);
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFormKit();
  }, [fetchFormKit]);

  return { formSections, loading, error };
};