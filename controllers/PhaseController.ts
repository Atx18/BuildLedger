// controllers/PhaseController.ts
import { PhaseService } from "@/services/PhaseService";
import { logger } from "@/middlewares/logger";
import { CreatePhase } from "@/types/Phase";
export class PhaseController {
  static async createPhase(
    reqId: string,
    {
      phaseId,
      projectId,
      data,
    }: {
      phaseId: string;
      projectId: string;
      data: CreatePhase;
    }
  ) {
    try {
      logger.info(`Creating phase: ${phaseId} (reqId: ${reqId})`);
      const phase = await PhaseService.createPhase({
        phaseId,
        projectId,
        data,
      });
      return phase;
    } catch (error) {
      logger.error("Error creating phase", error as Error, { reqId });
      throw error;
    }
  }

  static async getPhaseById(reqId: string, phaseId: string) {
    try {
      logger.info(`Fetching phase: ${phaseId} (reqId: ${reqId})`);
      return await PhaseService.getPhaseById(phaseId);
    } catch (error) {
      logger.error("Error fetching phase", error as Error, { reqId });
      throw error;
    }
  }

  static async getPhasesByProjectId(reqId: string, projectId: string, isAdminPanel?: boolean) {
    try {
      logger.info(`Fetching phases by project ID: ${projectId} (reqId: ${reqId})`);
      return await PhaseService.getPhasesByProjectId(projectId, isAdminPanel);
    } catch (error) {
      logger.error("Error fetching phases by project ID", error as Error, {
        reqId,
      });
      throw error;
    }
  }

  static async updatePhase(
    reqId: string,
    phaseId: string,
    updateData: Partial<CreatePhase>
  ) {
    try {
      logger.info(`Updating phase: ${phaseId} (reqId: ${reqId})`);
      return await PhaseService.updatePhase(phaseId, updateData);
    } catch (error) {
      logger.error("Error updating phase", error as Error, { reqId });
      throw error;
    }
  }

  static async softDeletePhase(reqId: string, phaseId: string, updatedBy?: string) {
    try {
      logger.info(`Soft deleting phase: ${phaseId} (reqId: ${reqId})`);
      return await PhaseService.softDeletePhase(phaseId, updatedBy);
    } catch (error) {
      logger.error("Error soft deleting phase", error as Error, { reqId });
      throw error;
    }
  }

  static async recoverPhase(reqId: string, phaseId: string, updatedBy?: string) {
    try {
      logger.info(`Recovering phase: ${phaseId} (reqId: ${reqId})`);
      return await PhaseService.recoverPhase(phaseId, updatedBy);
    } catch (error) {
      logger.error("Error recovering phase", error as Error, { reqId });
      throw error;
    }
  }

  static async deletePhase(reqId: string, phaseId: string) {
    try {
      logger.info(`Deleting phase: ${phaseId} (reqId: ${reqId})`);
      return await PhaseService.deletePhase(phaseId);
    } catch (error) {
      logger.error("Error deleting phase", error as Error, { reqId });
      throw error;
    }
  }

  static async getPhases(projectId: string) {
    try {
      if (!projectId) {
        throw new Error("Project ID is required");
      }

      const rawPhases = await PhaseService.getPhasesByProjectId(projectId);

      // Business logic: format dates
      const formatDate = (date?: Date | string) => {
        if (!date) return undefined;
        const d = new Date(date);
        return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(
          2,
          "0"
        )}/${d.getFullYear()}`;
      };

      return rawPhases.map((phase) => ({
        phaseId: phase.phaseId,
        phaseLabel: phase.name,
        startDate: formatDate(phase.startDate),
        endDate: formatDate(phase.endDate),
      }));
    } catch (error) {
      logger.error("Failed to get phases", error as Error);
      throw new Error("Failed to get phases");
    }
  }
}
