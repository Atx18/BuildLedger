/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

// Define the shape of your form data state
interface FormDataState {
  individualDetails: Record<string, any>;
  bankDetails: Record<string, any>;
  jointDetails: Record<string, any>;
  additionalInfo: Record<string, any>;
  companyDetails: Record<string, any>;
}

// Define the shape of the context value
interface FormContextType {
  formData: FormDataState;
  updateFormData: (section: keyof FormDataState, data: Record<string, any>) => void;
  applicationType: "individual" | "corporate";
  setApplicationType: (type: "individual" | "corporate") => void;
  resetFormData: () => void; // Optional: Add a reset function
}

// Create the context
const FormContext = createContext<FormContextType | undefined>(undefined);

// Define the props for the FormProvider
interface FormProviderProps {
  children: ReactNode;
}

export const FormProvider = ({ children }: FormProviderProps) => {
  const [applicationType, setApplicationType] = useState<"individual" | "corporate">("individual");
  const [formData, setFormData] = useState<FormDataState>({
    individualDetails: {},
    bankDetails: {},
    jointDetails: {},
    additionalInfo: {},
    companyDetails: {},
  });

  const updateFormData = (section: keyof FormDataState, data: Record<string, any>) => {
    setFormData((prevData) => ({
      ...prevData,
      [section]: { ...prevData[section], ...data },
    }));
  };

  const resetFormData = () => {
    setFormData({
      individualDetails: {},
      bankDetails: {},
      jointDetails: {},
      additionalInfo: {},
      companyDetails: {},
    });
    setApplicationType("individual"); // Reset type to default
  };

  return (
    <FormContext.Provider
      value={{
        formData,
        updateFormData,
        applicationType,
        setApplicationType,
        resetFormData,
      }}
    >
      {children}
    </FormContext.Provider>
  );
};

// Custom hook to use the form context
export const useForm = () => {
  const context = useContext(FormContext);
  if (context === undefined) {
    throw new Error("useForm must be used within a FormProvider");
  }
  return context;
};