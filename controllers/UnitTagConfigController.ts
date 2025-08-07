import { logger } from "@/middlewares/logger";
import { UnitTagService } from "@/services/UnitTagConfigService";
import { IUnitTagConfig } from "@/types/UnitTagConfig";

export class UnitTagController {
  static async createUnitTag(reqId: string, projectId: string, data: IUnitTagConfig) {
    try {
      logger.info(`Creating unit tag for project: ${projectId} (reqId: ${reqId})`);
      const createdTag = await UnitTagService.createUnitTag(projectId, data);
      return createdTag;
    } catch (error) {
      logger.error("Error creating unit tag", error as Error, { reqId });
      throw error;
    }
  }

  static async getUnitTagsByProjectId(reqId: string, projectId: string) {
    try {
      logger.info(`Fetching unit tags for project: ${projectId} (reqId: ${reqId})`);
      return await UnitTagService.getUnitTagsByProjectId(projectId);
    } catch (error) {
      logger.error("Error fetching unit tags", error as Error, { reqId });
      throw error;
    }
  }

  static async deleteUnitTagByName(reqId: string, projectId: string, unitTagName: string) {
    try {
      return await UnitTagService.deleteUnitTagByName(projectId, unitTagName);
    } catch (error) {
      logger.error("Error deleting unit tag", error as Error, { reqId });
      throw error;
    }
  }
}
