"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";

// UI Components
import Header from "@/components/ui/Header";
import Stepper from "@/components/ui/Stepper";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Toaster } from "@/components/ui/sonner";

// Local imports
import {
  FormData,
  ApplicationFormPageProps,
  ZodCompatibleField,
  TouchedFields,
  FieldValue,
} from "../types";
import { FormService } from "../services";
import { useFormKit, useProjectInfo } from "../hooks";
import { FormSections, ActionButtons, ReviewSection, FormHeader } from "./";
import { showToast } from "../utils/toast";
import { isFieldEmpty, LoadingSpinner, ErrorDisplay } from "../utils/formUtils";

// Types and Schema
import { ApplicationPayload } from "@/types/ApplicationKit";
import { ZodSchema } from "@/lib/zod/ZodSchema";

// Application Form Component that accepts props
export function ApplicationFormComponent({
  draftApplication,
}: ApplicationFormPageProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const searchParams = useSearchParams();

  const queryProjectId = searchParams.get("projectId");
  const queryPhaseId = searchParams.get("phaseId");

  // Custom hooks
  const {
    projectInfo,
    loading: projectLoading,
    error: projectError,
  } = useProjectInfo(queryProjectId, queryPhaseId);
  const { formSections, loading: formLoading, error: formError } = useFormKit();

  // State
  const [submitLoading, setSubmitLoading] = useState(false);
  const [reviewMode, setReviewMode] = useState(false);
  const [formSnapshot, setFormSnapshot] = useState<FormData | null>(null);

  const userId = session?.user?.id;
  const applicationId = draftApplication?._id;

  // Computed values
  const bookingData = useMemo(() => {
    if (projectInfo) {
      return {
        projectId: projectInfo.projectId,
        phaseId: projectInfo.phaseId,
      };
    }

    if (draftApplication) {
      return {
        projectId: draftApplication.projectId,
        phaseId: draftApplication.phaseId,
      };
    }
    return null;
  }, [projectInfo, draftApplication]);

  const defaultValues = useMemo(() => {
    if (!draftApplication || !Array.isArray(draftApplication.formData))
      return undefined;

    return draftApplication.formData.reduce((acc, section) => {
      acc[section.sectionName] = (section.data || {}) as {
        [fieldName: string]: string | string[] | number | boolean | undefined;
      };
      return acc;
    }, {} as FormData);
  }, [draftApplication]);

  const allFields: ZodCompatibleField[] = useMemo(() => {
    return formSections.flatMap((section) =>
      section.data.map((field) => ({
        ...field,
        sectionName: section.sectionName,
        sectionRequired: section.required || false,
        name: `${section.sectionName}.${field.name}`,
        type:
          field.type === "checkbox"
            ? "checkbox"
            : field.type === "radio"
            ? "radio"
            : field.type === "date"
            ? "date"
            : "text",
      }))
    );
  }, [formSections]);


const addressFieldMapping = useMemo(() => [
  { permanent: "first_applicant_complete_details.permanentAddress", correspondence: "first_applicant_complete_details.correspondenceAddress" },
  { permanent: "first_applicant_complete_details.permanentCity", correspondence: "first_applicant_complete_details.correspondenceCity" },
  { permanent: "first_applicant_complete_details.permanentState", correspondence: "first_applicant_complete_details.correspondenceState" },
  { permanent: "first_applicant_complete_details.permanentPin", correspondence: "first_applicant_complete_details.correspondencePin" },
  { permanent: "first_applicant_complete_details.permanentPostOffice", correspondence: "first_applicant_complete_details.correspondencePostOffice" },
  { permanent: "first_applicant_complete_details.permanentPoliceStation", correspondence: "first_applicant_complete_details.correspondencePoliceStation" },
], []);



  const zodSchema = ZodSchema(allFields);

  // Form setup
  const methods = useForm<FormData>({
    mode: "onChange",
    defaultValues,
    resolver: allFields.length > 0 ? zodResolver(zodSchema) : undefined,
  });

  const {
    register,
    setValue: rhfSetValue,
    handleSubmit,
    watch,
    formState: { errors, touchedFields },
  } = methods;

  // Wrapper function to match our custom setValue signature
  const setValue = (
    name: string,
    value: FieldValue,
    options?: { shouldTouch?: boolean; shouldValidate?: boolean }
  ) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rhfSetValue(name as any, value as any, options);
  };

  // Effects
  useEffect(() => {
    if (defaultValues) {
      methods.reset(defaultValues);
    }
  }, [defaultValues, methods]);

  const correspondenceAddressSame = watch("first_applicant_complete_details.correspondenceAddressSame");

  // You may need to know your section structure;
  // If all the address fields are in the same section, adapt accordingly.
useEffect(() => {
  if (correspondenceAddressSame === "Yes") {
    addressFieldMapping.forEach(({ permanent, correspondence }) => {
      const permanentValue = methods.getValues(permanent);
      const correspondenceValue = methods.getValues(correspondence);

      // Only update if different to avoid infinite loop
      if (correspondenceValue !== permanentValue) {
        methods.setValue(correspondence, permanentValue ?? "", {
          shouldValidate: true,
          shouldDirty: true,
        });
      }
    });
  } else if (correspondenceAddressSame === "No") {
    addressFieldMapping.forEach(({ correspondence }) => {
      const correspondenceValue = methods.getValues(correspondence);
      console.log(typeof correspondenceValue, correspondenceValue);

      // Only clear if not already empty
      if (
        correspondenceValue &&
        (typeof correspondenceValue === "string" || typeof correspondenceValue === "number") &&
        String(correspondenceValue).trim() !== ""
      ) {
        // @ts-expect-error - remove this line and solve with claude if possible
        methods.setValue(correspondence, "", {
          shouldValidate: true,
          shouldDirty: true,
        });
      }
    });
  }
}, [addressFieldMapping, correspondenceAddressSame, methods]);



  // Handlers
  const buildApplicationPayload = useCallback(
    (
      status: "draft" | "submitted_offline_payment",
      formData: FormData
    ): ApplicationPayload => {
      if (!bookingData) {
        throw new Error("Missing booking data");
      }

      const transformed = formSections
        .map((section) => {
          const sectionData = (formData[section.sectionName] || {}) as Record<
            string,
            unknown
          >;

          const reducedData = section.data.reduce((acc, field) => {
            acc[field.name] = sectionData[field.name] ?? "";
            return acc;
          }, {} as Record<string, unknown>);

          return {
            sectionName: section.sectionName,
            subsection: section.sectionName,
            formId: section.formId,
            required: section.required,
            data: reducedData,
          };
        })
        .filter(Boolean) as ApplicationPayload["formData"];

      return {
        ...bookingData,
        status,
        applicationId,
        createdBy: userId,
        formData: transformed,
        type: "application",
        mode: "online",
        highPreference: false,
        allowRefund: true,
      };
    },
    [bookingData, formSections, userId, applicationId]
  );

  const handleFormSubmission = useCallback(
    async (
      status: "draft" | "submitted_offline_payment",
      formData: FormData
    ) => {
      if (!bookingData) {
        showToast.dataNotReady();
        return;
      }
      try {
        setSubmitLoading(true);
        const payload = buildApplicationPayload(status, formData);

        await FormService.submitApplication(payload);

        if (status === "draft") {
          showToast.formSaved();
          router.push("/user/dashboard?section=apps");
        } else {
          localStorage.setItem("hasfilledForm", "true");
          showToast.formSubmitted();
          router.push("/bookings/terms");
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        const action = status === "draft" ? "saving draft" : "submission";
        showToast.formError(action, message);
      } finally {
        setSubmitLoading(false);
      }
    },
    [bookingData, buildApplicationPayload, router]
  );

  const handleSaveDraft = useCallback(async () => {
    const rawValues = methods.getValues();

    for (const section of formSections) {
      const sectionData = (rawValues[section.sectionName] ?? {}) as {
        [fieldName: string]: string | string[] | number | boolean | undefined;
      };

      section.data.forEach((field) => {
        const value = sectionData[field.name];
        if (
          isFieldEmpty(value) ||
          (typeof value === "string" && value.trim() === "")
        ) {
          sectionData[field.name] = "";
        }
      });

      rawValues[section.sectionName] = sectionData;
    }

    await handleFormSubmission("draft", rawValues);
  }, [formSections, methods, handleFormSubmission]);

  // Function to manually touch all fields
  const touchAllFields = useCallback(() => {
    formSections.forEach((section) => {
      section.data.forEach((field) => {
        const fieldPath = `${section.sectionName}.${field.name}`;
        rhfSetValue(fieldPath, methods.getValues(fieldPath), {
          shouldTouch: true,
        });
      });
    });
  }, [formSections, methods, rhfSetValue]);

  const handleFormSubmit = useCallback(async () => {
    // Touch all fields first to show errors
    touchAllFields();

    const isValid = await methods.trigger();

    if (!isValid) {
      showToast.validationError();
      setTimeout(() => {
        const firstErrorField = Object.keys(errors)[0];
        if (firstErrorField) {
          const element = document.getElementById(firstErrorField);
          element?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
      return;
    }

    handleSubmit(
      (formData) => {
        setFormSnapshot(formData);
        setReviewMode(true);
      },
      (validationErrors) => {
        console.error("Form validation errors:", validationErrors);
      }
    )();
  }, [methods, errors, handleSubmit, touchAllFields]);

  const handleBackNavigation = useCallback(() => {
    router.push("/bookings/inventory");
  }, [router]);

  const handleEditReview = useCallback(() => {
    setReviewMode(false);
  }, []);

  const handleConfirmSubmission = useCallback(() => {
    if (formSnapshot) {
      handleFormSubmission("submitted_offline_payment", formSnapshot);
    }
  }, [formSnapshot, handleFormSubmission]);

  // Loading states
  if (projectLoading) {
    return <LoadingSpinner message="Fetching project details..." />;
  }

  if (projectError) {
    return (
      <Alert variant="destructive" className="m-6">
        <AlertDescription>
          Failed to load project information: {projectError}
        </AlertDescription>
      </Alert>
    );
  }

  if (formError) {
    return <ErrorDisplay error={formError} />;
  }

  // Convert react-hook-form TouchedFields to our custom type
  const typedTouchedFields: TouchedFields = Object.keys(touchedFields).reduce(
    (acc, sectionName) => {
      const sectionTouched = touchedFields[sectionName];
      if (sectionTouched && typeof sectionTouched === "object") {
        acc[sectionName] = sectionTouched as {
          [fieldName: string]: boolean | undefined;
        };
      }
      return acc;
    },
    {} as TouchedFields
  );

  return (
    <div className="min-h-screen bg-white font-inter">
      <Toaster position="top-right" />
      <Header />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <FormHeader
          projectName={projectInfo?.projectName}
          location={projectInfo?.location}
          microLocation={projectInfo?.microLocation}
          loading={projectLoading}
        />

        <div className="mt-6">
          <Stepper currentStep={1} />
        </div>

        <div className="mt-10">
          <h3 className="text-xl font-semibold mb-4">Fill Application Form</h3>

          <FormProvider {...methods}>
            <form>
              {!reviewMode && (
                <>
                  <FormSections
                    formSections={formSections}
                    loading={formLoading}
                    register={register}
                    setValue={setValue}
                    watch={watch}
                    errors={errors}
                    touchedFields={typedTouchedFields}
                  />

                  <ActionButtons
                    onSaveDraft={handleSaveDraft}
                    onSubmit={handleFormSubmit}
                    submitLoading={submitLoading}
                    onBack={handleBackNavigation}
                  />
                </>
              )}

              {reviewMode && formSnapshot && (
                <ReviewSection
                  formSections={formSections}
                  formSnapshot={formSnapshot}
                  onEdit={handleEditReview}
                  onConfirm={handleConfirmSubmission}
                  isSubmitting={submitLoading}
                />
              )}
            </form>
          </FormProvider>
        </div>
      </div>
    </div>
  );
}
