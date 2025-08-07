// controllers/UnitController.ts
import { UnitService } from "@/services/UnitService";
import { logger } from "@/middlewares/logger";
import { IUnit } from "@/types/Unit";
export class UnitController {
  static async createUnit(reqId: string, data: IUnit): Promise<IUnit> {
    try {
      const unit = await UnitService.createUnit(data);
      logger.info(`Created unit: ${unit.unitId} (reqId: ${reqId})`);
      return unit;
    } catch (error) {
      logger.error("Error creating unit", error as Error, { reqId });
      throw error;
    }
  }
  static async getUnitById(reqId: string, unitId: string) {
    try {
      logger.info(`Fetching unit: ${unitId} (reqId: ${reqId})`);
      return await UnitService.getUnitById(unitId);
    } catch (error) {
      logger.error("Error fetching unit", error as Error, { reqId });
      throw error;
    }
  }
  static async getUnitsByProjectPhaseAndType(
    reqId: string,
    projectId: string,
    phaseId?: string,
    isAdminPanel?: boolean,
    unitTypeId?: string,
    page: number = 1,
    limit: number = 20,
    sortBy: string = "unitId",
    order: string = "asc",
    filters: Record<string, unknown> = {}
  ) {
    try {
      logger.info(`Fetching units by project, phase, and type (reqId: ${reqId})`);

      if (Object.keys(filters).length > 0) {
        // Apply custom filters
        // Construct a dummy URLSearchParams or adapt as needed
        const searchParams = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          sortBy,
          order,
        });
        return await UnitService.getAllUnitsByFilters(
          filters,
          searchParams,
          page,
          limit,
          order as "asc" | "desc",
          "UnitID"
        );
      }

      return await UnitService.getUnitsByProjectPhaseAndType(projectId, phaseId, unitTypeId, page, limit, isAdminPanel);
    } catch (error) {
      logger.error("Error fetching units", error as Error, { reqId });
      throw error;
    }
  }

  static async updateUnit(reqId: string, unitId: string, updateData: Partial<IUnit>): Promise<IUnit> {
    try {
      logger.info(`Updating unit: ${unitId} (reqId: ${reqId})`);
      return await UnitService.updateUnit(unitId, updateData);
    } catch (error) {
      logger.error("Error updating unit", error as Error, { reqId });
      throw error;
    }
  }
  static async softDeleteUnit(reqId: string, unitId: string, updatedBy?: string) {
    try {
      logger.info(`Soft deleting unit: ${unitId} (reqId: ${reqId})`);
      return await UnitService.softDeleteUnit(unitId, updatedBy);
    } catch (error) {
      logger.error("Error soft deleting unit", error as Error, { reqId });
      throw error;
    }
  }

  static async recoverUnit(reqId: string, unitId: string, updatedBy?: string) {
    try {
      logger.info(`Recovering unit: ${unitId} (reqId: ${reqId})`);
      return await UnitService.recoverUnit(unitId, updatedBy);
    } catch (error) {
      logger.error("Error recovering unit", error as Error, { reqId });
      throw error;
    }
  }

  static async deleteUnit(reqId: string, unitId: string) {
    try {
      logger.info(`Deleting unit: ${unitId} (reqId: ${reqId})`);
      return await UnitService.deleteUnit(unitId);
    } catch (error) {
      logger.error("Error deleting unit", error as Error, { reqId });
      throw error;
    }
  }
}
