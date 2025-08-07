// services/UnitTypeConfigService.ts
import "@/lib/mongoose";
import UnitTypeConfig from "@/schemas/config/UnitTypeConfig";
import Project from "@/schemas/Project";
import { logger } from "@/middlewares/logger";
import { IUnitTypeConfig } from "@/types/UnitTypeConfig";
import Phase from "@/schemas/Phase"; // <-- Add this import
import { ApiResponse } from "@/lib/apiResponse";
export class UnitTypeConfigService {
  static async createUnitType(data: IUnitTypeConfig): Promise<IUnitTypeConfig> {
    try {
      const { projectId, phaseId, unitTypeId, ...rest } = data;
      const existing = await UnitTypeConfig.findOne({ unitTypeId });
      if (existing) {
        throw new Error(`UnitType with ID "${unitTypeId}" already exists.`);
      }

      // Find referenced documents by their string IDs
      const projectDoc = await Project.findOne({ projectId });
      if (!projectDoc)
        throw new Error(`Project with ID "${projectId}" not found.`);

      const phaseDoc = await Phase.findOne({ phaseId });
      if (!phaseDoc) throw new Error(`Phase with ID "${phaseId}" not found.`);

      // Validation: phaseDoc should belong to projectDoc
      if (!phaseDoc.projectId.equals(projectDoc._id)) {
        throw new Error(
          `Phase with ID "${phaseId}" does not belong to Project with ID "${projectId}".`
        );
      }

      const newUnitType = await UnitTypeConfig.create({
        unitTypeId,
        projectId: projectDoc._id, // Store ObjectId for population
        phaseId: phaseDoc._id, // Store ObjectId for population
        ...rest,
      });

      return newUnitType;
    } catch (error) {
      logger.error("Error creating unit type:", error as Error);
      throw error;
    }
  }

  static async getUnitTypeById(unitTypeId: string) {
    try {
      const unitType = await UnitTypeConfig.findOne({ unitTypeId })
        .populate("projectId")
        .populate("phaseId");

      if (!unitType) {
        throw new Error(`UnitType with ID "${unitTypeId}" not found.`);
      }
      return unitType;
    } catch (error) {
      logger.error("Error fetching unit type:", error as Error);
      throw error;
    }
  }

  static async getAllUnitTypes(projectId: string, phaseId: string, isAdminPanel: boolean = false) {
    try {
      // 1. Find the Project and Phase documents by their codes
      const projectDoc = await Project.findOne({ projectId });
      if (!projectDoc) {
        return ApiResponse.error(
          `Project with ID "${projectId}" not found.`,
          404
        );
      }
      const phaseDoc = await Phase.findOne({ phaseId });
      if (!phaseDoc) {
        return ApiResponse.error(`Phase with ID "${phaseId}" not found.`, 404);
      }
      // 2. Query UnitTypeConfig using the ObjectIds
      const query: any = {
        projectId: projectDoc._id,
        phaseId: phaseDoc._id,
      };

      // Hide soft deleted items from public sections but show in admin panel
      if (!isAdminPanel) {
        query.isVisible = { $ne: false };
      }

      const unitTypes = await UnitTypeConfig.find(query);
      return unitTypes;
    } catch (error) {
      logger.error("Error fetching all unit types:", error as Error);
      throw error;
    }
  }

  static async updateUnitType(
    unitTypeId: string,
    updateData: Partial<IUnitTypeConfig>
  ): Promise<IUnitTypeConfig> {
    try {
      //TODO: Validation will be added later
      const unitType = await UnitTypeConfig.findOneAndUpdate(
        { unitTypeId },
        updateData,
        { new: true }
      );

      if (!unitType) {
        throw new Error(`UnitType with ID "${unitTypeId}" not found.`);
      }

      return unitType;
    } catch (error) {
      logger.error("Error updating unit type:", error as Error);
      throw error;
    }
  }

  static async softDeleteUnitType(unitTypeId: string, updatedBy?: string) {
    try {
      const unitType = await UnitTypeConfig.findOneAndUpdate(
        { unitTypeId }, 
        { 
          isVisible: false,
          updatedBy: updatedBy,
          updatedAt: new Date()
        }, 
        { new: true }
      );

      if (!unitType) {
        throw new Error(`UnitType with ID "${unitTypeId}" not found.`);
      }

      return unitType;
    } catch (error) {
      logger.error("Error soft deleting unit type:", error as Error);
      throw error;
    }
  }

  static async recoverUnitType(unitTypeId: string, updatedBy?: string) {
    try {
      const unitType = await UnitTypeConfig.findOneAndUpdate(
        { unitTypeId }, 
        { 
          isVisible: true,
          updatedBy: updatedBy,
          updatedAt: new Date()
        }, 
        { new: true }
      );

      if (!unitType) {
        throw new Error(`UnitType with ID "${unitTypeId}" not found.`);
      }

      return unitType;
    } catch (error) {
      logger.error("Error recovering unit type:", error as Error);
      throw error;
    }
  }

  static async deleteUnitType(unitTypeId: string) {
    try {
      const result = await UnitTypeConfig.findOneAndDelete({ unitTypeId });

      if (!result) {
        throw new Error(`UnitType with ID "${unitTypeId}" not found.`);
      }

      return { success: true };
    } catch (error) {
      logger.error("Error deleting unit type:", error as Error);
      throw error;
    }
  }
}
