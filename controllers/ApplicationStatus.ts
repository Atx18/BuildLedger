// controllers/applicationController.ts (or inside an API route)
import { getApplicationById } from "@/services/ApplicationStatus";
import { getApplicationStatusProgress } from "@/lib/getApplicationStatusProgress";
import { ApplicationState } from "@/schemas/config/enums";

export async function fetchApplicationProgress(applicationId: string) {
  const application = await getApplicationById(applicationId);
  if (!application) throw new Error("Application not found");

  const progress = getApplicationStatusProgress(application.status as ApplicationState);

  return {
    applicationId,
    currentStatus: application.status,
    progress,
  };
}
