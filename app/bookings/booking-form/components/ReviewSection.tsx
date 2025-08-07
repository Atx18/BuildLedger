import { Button } from "@/components/ui/button";
import { ReviewSectionProps } from "../types";

export const ReviewSection = ({
  formSections,
  formSnapshot,
  onEdit,
  onConfirm,
  isSubmitting,
}: ReviewSectionProps) => (
  <div className="mt-6 space-y-6">
    <h4 className="text-2xl font-semibold text-gray-800 mb-4">
      Review My Application
    </h4>

    {formSections.map((section) => {
      const sectionData = (formSnapshot[section.sectionName] ?? {}) as Record<
        string,
        unknown
      >;

      return (
        <div
          key={section.sectionName}
          className="border border-gray-200 rounded-lg p-4 bg-gray-50 shadow-sm"
        >
          <h5 className="text-lg font-medium text-gray-700 mb-4">
            {section.title}
          </h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {section.data.map((field) => {
              const val = sectionData[field.name];
              const displayValue =
                Array.isArray(val) && val.length > 0
                  ? val.join(", ")
                  : !val || val === ""
                  ? "-"
                  : String(val);

              return (
                <div key={field.name} className="flex flex-col">
                  <span className="text-sm text-gray-500">{field.label}</span>
                  <span className="text-base font-medium text-gray-900">
                    {displayValue}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );
    })}

    <div className="flex justify-end gap-4 mt-6">
      <Button
        variant="outline"
        onClick={onEdit}
        disabled={isSubmitting}
        className="text-gray-600"
      >
        Edit
      </Button>
      <Button
        className="bg-blue-600 hover:bg-blue-700"
        onClick={onConfirm}
        disabled={isSubmitting}
      >
        {isSubmitting ? "Submitting..." : "Confirm & Submit"}
      </Button>
    </div>
  </div>
);