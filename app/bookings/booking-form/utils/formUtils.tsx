import React from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
// import Header from "@/components/ui/Header";

// Utility function to check if a field is empty
export const isFieldEmpty = (value: unknown): boolean => {
  return (
    value === undefined ||
    value === "" ||
    (Array.isArray(value) && value.length === 0)
  );
};

// Loading spinner component
export const LoadingSpinner: React.FC<{ message: string }> = ({ message }) => (
  <div className="min-h-screen flex items-center justify-center text-gray-700">
    {message}
  </div>
);

// Error display component
export const ErrorDisplay: React.FC<{ error: string }> = ({ error }) => (
  <div className="min-h-screen bg-white font-inter">
    {/* <Header /> */}
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Alert variant="destructive">
        <AlertDescription>Failed to load form: {error}</AlertDescription>
      </Alert>
    </div>
  </div>
);