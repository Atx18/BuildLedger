// controllers/UnitTypeConfigController.ts
import { UnitTypeConfigService } from "@/services/UnitTypeConfigService";
import { logger } from "@/middlewares/logger";
import { IUnitTypeConfig } from "@/types/UnitTypeConfig";
export class UnitTypeConfigController {
  static async createUnitType(
    reqId: string,
    data: IUnitTypeConfig
  ): Promise<IUnitTypeConfig> {
    try {
      //TODO: Validation will be added later
      logger.info(`Creating unit type: ${data.unitTypeId} (reqId: ${reqId})`);
      const unitType = await UnitTypeConfigService.createUnitType(data);
      return unitType;
    } catch (error) {
      logger.error("Error creating unit type", error as Error, { reqId });
      throw error;
    }
  }
  static async getUnitTypeById(reqId: string, unitTypeId: string) {
    try {
      logger.info(`Fetching unit type: ${unitTypeId} (reqId: ${reqId})`);
      return await UnitTypeConfigService.getUnitTypeById(unitTypeId);
    } catch (error) {
      logger.error("Error fetching unit type", error as Error, { reqId });
      throw error;
    }
  }
  static async getAllUnitTypes(reqId: string, projectId: string, phaseId: string, isAdminPanel: boolean = false) {
    try {
      logger.info(`Fetching all unit types (reqId: ${reqId})`);
      return await UnitTypeConfigService.getAllUnitTypes(projectId, phaseId, isAdminPanel);
    } catch (error) {
      logger.error("Error fetching all unit types", error as Error, { reqId });
      throw error;
    }
  }

  static async updateUnitType(
    reqId: string,
    unitTypeId: string,
    updateData: Partial<IUnitTypeConfig>
  ): Promise<IUnitTypeConfig> {
    try {
      logger.info(`Updating unit type: ${unitTypeId} (reqId: ${reqId})`);
      return await UnitTypeConfigService.updateUnitType(unitTypeId, updateData);
    } catch (error) {
      logger.error("Error updating unit type", error as Error, { reqId });
      throw error;
    }
  }
  static async softDeleteUnitType(reqId: string, unitTypeId: string, updatedBy?: string) {
    try {
      logger.info(`Soft deleting unit type: ${unitTypeId} (reqId: ${reqId})`);
      return await UnitTypeConfigService.softDeleteUnitType(unitTypeId, updatedBy);
    } catch (error) {
      logger.error("Error soft deleting unit type", error as Error, { reqId });
      throw error;
    }
  }

  static async recoverUnitType(reqId: string, unitTypeId: string, updatedBy?: string) {
    try {
      logger.info(`Recovering unit type: ${unitTypeId} (reqId: ${reqId})`);
      return await UnitTypeConfigService.recoverUnitType(unitTypeId, updatedBy);
    } catch (error) {
      logger.error("Error recovering unit type", error as Error, { reqId });
      throw error;
    }
  }

  static async deleteUnitType(reqId: string, unitTypeId: string) {
    try {
      logger.info(`Deleting unit type: ${unitTypeId} (reqId: ${reqId})`);
      return await UnitTypeConfigService.deleteUnitType(unitTypeId);
    } catch (error) {
      logger.error("Error deleting unit type", error as Error, { reqId });
      throw error;
    }
  }
}
