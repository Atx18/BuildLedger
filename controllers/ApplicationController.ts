import { logger } from "@/middlewares/logger";
import {
  CreateApplicationInput,
  UpdateApplicationInput,
} from "@/types/ApplicationKit";
import { ApplicationPaginationParams } from "@/types/Pagination";
import { ApplicationService } from "@/services/ApplicationService";
import { Role } from "@/types/role";

export const ApplicationController = {
  async createApplication(reqId: string, payload: CreateApplicationInput) {
    try {
      logger.info(`Creating new application`, { reqId, payload });
      const created = await ApplicationService.createApplication(payload);
      return created;
    } catch (err) {
      logger.error(
        "Error in ApplicationController.createApplication",
        err as Error,
        { reqId }
      );
      throw err;
    }
  },

  async getByApplicationId(reqId: string, applicationId: string) {
    try {
      logger.info(`Fetch application by ID: ${applicationId}`, { reqId });
      const app = await ApplicationService.getByApplicationId(applicationId);
      return app;
    } catch (err) {
      logger.error(
        "Error in ApplicationController.getByApplicationId",
        err as Error,
        { reqId }
      );
      throw err;
    }
  },

  async getFormById(reqId: string, id: string) {
    try {
      logger.info(`Fetching form with ID: ${id}`, { reqId });
      const form = await ApplicationService.getFormById(id);
      return form;
    } catch (err) {
      logger.error("Error in ApplicationController.getFormById", err as Error, {
        reqId,
      });
      throw err;
    }
  },

  async updateApplication(
    reqId: string,
    applicationId: string,
    payload: UpdateApplicationInput,
    userId: string,
    role: Role
  ) {
    try {
      logger.info(`Updating application ${applicationId}`, { reqId, payload });
      const updated = await ApplicationService.updateApplication(
        applicationId,
        payload,
        { userId: userId, role }
      );
      return updated;
    } catch (err) {
      logger.error(
        "Error in ApplicationController.updateApplication",
        err as Error,
        { reqId }
      );
      throw err;
    }
  },

  async submitApplication(
    reqId: string,
    applicationId: string,
    userId: string
  ) {
    try {
      logger.info(`Submitting application ${applicationId}`, { reqId });
      const submitted = await ApplicationService.submitApplication(
        applicationId,
        userId
      );
      return submitted;
    } catch (err) {
      logger.error(
        "Error in ApplicationController.submitApplication",
        err as Error,
        { reqId }
      );
      throw err;
    }
  },

  async getApplicationsByUser(
    reqId: string,
    userId: string,
    params: ApplicationPaginationParams = {}
  ) {
    try {
      logger.info(`Fetching applications for user: ${userId}`, {
        reqId,
        params,
      });
      const applications = await ApplicationService.getApplicationsByUser(
        userId,
        params
      );
      return applications;
    } catch (err) {
      logger.error(
        "Error in ApplicationController.getApplicationsByUser",
        err as Error,
        { reqId }
      );
      throw err;
    }
  },

  async listApplications(
    reqId: string,
    params: ApplicationPaginationParams = {},
    isAdminPanel: boolean = false
  ) {
    try {
      logger.info("Admin fetching applications", { reqId, params });
      const applications = await ApplicationService.listApplications(params, isAdminPanel);
      return applications;
    } catch (err) {
      logger.error(
        "Error in ApplicationController.listApplications",
        err as Error,
        { reqId }
      );
      throw err;
    }
  },

  async generateOfflineApplications(
    reqId: string,
    {
      projectId,
      phaseId,
      count,
      brokerDetails = {},
      createdBy,
    }: {
      projectId: string;
      phaseId: string;
      count: number;
      brokerDetails?: Record<string, unknown>;
      createdBy: string;
    }
  ) {
    try {
      logger.info(`Generating ${count} offline kits`, {
        reqId,
        projectId,
        phaseId,
        count,
      });
      const result = await ApplicationService.generateOfflineApplications({
        projectId,
        phaseId,
        count,
        brokerDetails,
        createdBy,
      });

      // Check if the service returned an error
      if (result.error) {
        logger.warn(
          `generateOfflineApplications returned error: ${result.error}`,
          { reqId, projectId, phaseId, count }
        );
        throw new Error(result.error);
      }

      return result;
    } catch (err) {
      logger.error(
        "Error in ApplicationController.generateOfflineApplications",
        err as Error,
        { reqId }
      );
      throw err;
    }
  },

  async getGeneratedOfflineApplications(
    reqId: string,
    {
      projectId,
      phaseId,
      generationBatchId,
    }: {
      projectId: string;
      phaseId: string;
      generationBatchId: string;
    }
  ) {
    try {
      logger.info(
        `Fetching generated offline application batches for project: ${projectId} and phase: ${phaseId}`,
        { reqId }
      );
      const result = await ApplicationService.getGeneratedOfflineApplications({
        projectId,
        phaseId,
        generationBatchId,
      });
      // Check if the service returned an error
      if (result.error) {
        logger.warn(
          `getGeneratedOfflineApplications returned error: ${result.error}`,
          {
            reqId,
            projectId,
            phaseId,
          }
        );
        throw new Error(result.error);
      }

      return result;
    } catch (err) {
      logger.error(
        "Error in ApplicationController.getGeneratedOfflineApplications",
        err as Error,
        { reqId }
      );
      throw err;
    }
  },

  async listAllUniquegenerationBatchIds(reqId: string) {
    try {
      const generationBatchIds =
        await ApplicationService.getAllUniquegenerationBatchIds();
      return generationBatchIds;
    } catch (err) {
      logger.error(
        "Error in ApplicationController.listAllUniquegenerationBatchIds",
        err as Error,
        { reqId }
      );
      throw err;
    }
  },

  async listUniquegenerationBatchIdsByProjectAndPhase(
    projectId: string,
    phaseId: string,
    reqId: string
  ) {
    try {
      const generationBatchIds =
        await ApplicationService.getUniquegenerationBatchIdsByProjectAndPhase(
          projectId,
          phaseId
        );
      return generationBatchIds;
    } catch (err) {
      logger.error(
        "Error in ApplicationController.listUniquegenerationBatchIdsByProjectAndPhase",
        err as Error,
        { reqId }
      );
      throw err;
    }
  },

  async softDeleteApplication(reqId: string, applicationId: string, updatedBy?: string) {
    try {
      logger.info(`Soft deleting application: ${applicationId}`, { reqId });
      return await ApplicationService.softDeleteApplication(applicationId, updatedBy);
    } catch (error) {
      logger.error("Error soft deleting application", error as Error, { reqId });
      throw error;
    }
  },

  async recoverApplication(reqId: string, applicationId: string, updatedBy?: string) {
    try {
      logger.info(`Recovering application: ${applicationId}`, { reqId });
      return await ApplicationService.recoverApplication(applicationId, updatedBy);
    } catch (error) {
      logger.error("Error recovering application", error as Error, { reqId });
      throw error;
    }
  },

  async deleteApplication(reqId: string, applicationId: string) {
    try {
      logger.info(`Deleting application: ${applicationId}`, { reqId });
      return await ApplicationService.deleteApplication(applicationId);
    } catch (error) {
      logger.error("Error deleting application", error as Error, { reqId });
      throw error;
    }
  },
};
