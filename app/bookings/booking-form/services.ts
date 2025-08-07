import { ApplicationPayload } from "@/types/ApplicationKit";
import { 
  FormDefinitionResponse, 
  FormKitResponse, 
  ProjectPhaseResponse, 
  ApplicationSubmissionResponse,
  ProjectInfo 
} from "./types";

// API Service Class
export class FormService {
  static async fetchFormDefinitions(formId: string): Promise<FormDefinitionResponse["data"]> {
    const res = await fetch(`/api/form-definitions?id=${formId}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch form definitions: ${res.statusText}`);
    }
    const { data }: FormDefinitionResponse = await res.json();
    return data;
  }

  static async fetchFormKit(formId: string): Promise<FormKitResponse["data"]> {
    const res = await fetch(`/api/application-form?id=${formId}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch form kit: ${res.statusText}`);
    }
    const { data, success }: FormKitResponse = await res.json();

    if (!success || !data) {
      throw new Error("Failed to fetch main form");
    }

    return data;
  }

  static async submitApplication(payload: ApplicationPayload): Promise<ApplicationSubmissionResponse> {
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const result: ApplicationSubmissionResponse = await res.json();

    if (!result.success) {
      throw new Error(result.message || result.error || "Submission failed");
    }

    return result;
  }

  static async fetchProjectPhase(projectId: string, phaseId: string): Promise<ProjectInfo> {
    const res = await fetch(
      `/api/project/${projectId}/phases?phaseId=${phaseId}`
    );

    if (!res.ok) {
      throw new Error("Failed to fetch project data");
    }

    const result: ProjectPhaseResponse = await res.json();

    if (!result.success || !result.data) {
      throw new Error("Invalid response from project API");
    }

    return {
      projectName: result.data.projectId.name,
      microLocation: result.data.projectId.microLocation,
      location: result.data.projectId.location,
      projectId: result.data.projectId._id,
      phaseId: result.data._id,
    };
  }
}