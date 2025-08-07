import { Button } from "@/components/ui/button";
import { ActionButtonsProps } from "../types";

export const ActionButtons = ({
  onSaveDraft,
  onSubmit,
  submitLoading,
  onBack,
}: ActionButtonsProps) => (
  <div className="mt-8 flex justify-between items-center">
    <Button type="button" variant="outline" onClick={onBack}>
      Back
    </Button>

    <div className="flex gap-4">
      <Button
        type="button"
        variant="outline"
        onClick={onSaveDraft}
        disabled={submitLoading}
        className="border-yellow-500 text-yellow-600 hover:bg-yellow-50"
      >
        {submitLoading ? "Saving..." : "Save Draft"}
      </Button>

      <Button
        className="bg-blue-600 hover:bg-blue-700"
        type="button"
        disabled={submitLoading}
        onClick={onSubmit}
      >
        {submitLoading ? "Submitting..." : "Next"}
      </Button>
    </div>
  </div>
);