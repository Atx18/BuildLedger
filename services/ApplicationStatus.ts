
// services/applicationService.ts
import { ApplicationFormKit } from "@/schemas/ApplicationFormKit";

export async function getApplicationById(applicationId: string) {
  return await ApplicationFormKit.findById(applicationId).lean() as { status: string } | null;
}
