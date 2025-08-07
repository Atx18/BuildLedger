// services/UnitService.ts
import "@/lib/mongoose";
import { Unit } from "@/schemas/Unit";
import Project from "@/schemas/Project";
import Phase from "@/schemas/Phase";
import { logger } from "@/middlewares/logger";
import "@/schemas/config/UnitTypeConfig";
import "@/schemas/Phase";
import { IUnit } from "@/types/Unit";
import { getOffsetLimit } from "@/lib/pagination";
import { Types } from "mongoose";
import UnitTypeConfig from "@/schemas/config/UnitTypeConfig";
import UnitTagsConfig from "@/schemas/config/UnitTagsConfig";
export class UnitService {
  static async createUnit(data: IUnit): Promise<IUnit> {
    try {
      const { projectId, phaseId, unitId, price, gst } = data;

      // Validate that the project exists
      const project = await Project.findOne({ projectId });
      if (!project) {
        throw new Error(`Project with ID "${projectId}" not found.`);
      }
      // Validate that the phase exists
      const phase = await Phase.findOne({ phaseId });
      if (!phase) {
        throw new Error(`Phase with ID "${phaseId}" not found.`);
      }
      // Validate that the phase belongs to the project
      if (!phase.projectId.equals(project._id)) {
        throw new Error(
          `Phase with ID "${phaseId}" does not belong to project "${projectId}".`
        );
      }
      // Check if unit already exists
      const existing = await Unit.findOne({ unitId });
      if (existing) {
        throw new Error(`Unit with ID "${unitId}" already exists.`);
      }
      // Use provided gst or schema default (1)
      const gstValue = typeof gst === "number" ? gst : 1;
      // Calculate gstPrice as (gstValue% of price)
      const gstPrice =
        Math.round(((price * gstValue) / 100 + Number.EPSILON) * 100) / 100;

      // Map string unitTypeId to ObjectId if provided
      let unitTypeObjectId = undefined;
      if (data.unitTypeId) {
        if (typeof data.unitTypeId === 'string' && data.unitTypeId.match(/^[a-fA-F0-9]{24}$/)) {
          unitTypeObjectId = data.unitTypeId; // already ObjectId string
        } else {
          const unitTypeConfig = await UnitTypeConfig.findOne({ unitTypeId: data.unitTypeId });
          if (!unitTypeConfig) {
            throw new Error(`UnitTypeConfig with unitTypeId '${data.unitTypeId}' not found.`);
          }
          unitTypeObjectId = unitTypeConfig._id;
        }
      }
      // Validate each unitTag name for the project
      if (Array.isArray(data.unitTags) && data.unitTags.length > 0) {
        for (const tagName of data.unitTags) {
          const tagConfig = await UnitTagsConfig.findOne({ projectId: project._id, name: tagName });
          if (!tagConfig) {
            throw new Error(`unitTag with name '${tagName}' not found for this project. Please create the unitTag first.`);
          }
        }
      }

      const newUnit = await Unit.create({
        ...data,
        gst: gstValue,
        gstPrice,
        projectId: project._id,
        phaseId: phase._id,
        unitTypeId: unitTypeObjectId,
      });
      return newUnit;
    } catch (error) {
      logger.error("Error creating unit:", error as Error);
      throw error;
    }
  }

  static async getUnitById(unitId: string) {
    try {
      const unit = await Unit.findOne({ unitId })
        .populate("projectId")
        .populate("phaseId")
        .populate({
          path: "unitTypeId",
          strictPopulate: false, // Avoid strict population errors
        });

      if (!unit) {
        throw new Error(`Unit with ID "${unitId}" not found.`);
      }

      return unit;
    } catch (error) {
      logger.error("Error fetching unit:", error as Error);
      throw error;
    }
  }

  static async getAllUnitsByFilters(
    filters: {
      projectId?: string | Types.ObjectId;
      phaseId?: string | Types.ObjectId;
      unitTypeId?: string | Types.ObjectId;
    } = {},
    searchParams: URLSearchParams,
    offset = getOffsetLimit(searchParams).offset,
    limit = getOffsetLimit(searchParams).limit,
    order: "asc" | "desc" = "asc",
    sortBy: "UnitID",
    isAdminPanel: boolean = false
  ) {
    try {
      const project = await Project.findOne({ projectId: filters.projectId });
      if (!project)
        throw new Error(`Project with ID "${filters.projectId}" not found.`);
      filters.projectId = project._id;

      const phase = await Phase.findOne({ phaseId: filters.phaseId });
      if (!phase)
        throw new Error(`Phase with ID "${filters.phaseId}" not found.`);
      filters.phaseId = phase._id;

      // Only filter by unitTypeId if provided
      if (filters.unitTypeId) {
        const unitType = await UnitTypeConfig.findOne({ unitTypeId: filters.unitTypeId });
        if (!unitType)
          throw new Error(`UnitType with ID "${filters.unitTypeId}" not found.`);
        filters.unitTypeId = unitType._id;
      }
      // Hide soft deleted items from public sections but show in admin panel
      if (!isAdminPanel) {
        (filters as { isVisible?: { $ne: boolean } }).isVisible = { $ne: false };
      }

      // Ensure skip is never negative
      const skip = Math.max(0, offset);
      const sortDirection = order === "desc" ? -1 : 1;
      const units = await Unit.find(filters)
        .sort({ [sortBy]: sortDirection })
        .skip(skip)
        .limit(limit)
        .populate({
          path: "unitTypeId",
          strictPopulate: false,
          match: isAdminPanel ? {} : { isVisible: { $ne: false } }, // Only populate visible unit types in public sections
        });

      const totalCount = await Unit.countDocuments(filters);
      // Calculate page number from offset and limit
      const page = limit > 0 ? Math.floor(skip / limit) + 1 : 1;

      return {
        page,
        limit,
        totalCount,
        units,
      };
    } catch (error) {
      logger.error("Error fetching units:", error as Error);
      throw error;
    }
  }

  static async getUnitsByProjectPhaseAndType(
    projectId: string,
    phaseId?: string,
    unitTypeId?: string,
    page = 1,
    limit = 20,
    isAdminPanel: boolean = false
  ) {
    try {
      const filters: {
        projectId: string;
        phaseId?: string;
        unitTypeId?: string;
        isVisible?: { $ne: boolean };
      } = { projectId };
      if (phaseId) filters.phaseId = phaseId;
      if (unitTypeId) filters.unitTypeId = unitTypeId;
       // Hide soft deleted items from public sections but show in admin panel
      if (!isAdminPanel) {
        filters.isVisible = { $ne: false };
      }
      // Construct dummy URLSearchParams since page/limit are provided directly
      const searchParams = new URLSearchParams();
      const offset = (page - 1) * limit;
      const order: "asc" | "desc" = "asc";
      const sortBy = "UnitID";
      return this.getAllUnitsByFilters(
        filters,
        searchParams,
        offset,
        limit,
        order,
        sortBy,
        isAdminPanel
      );
    } catch (error) {
      logger.error(
        "Error fetching units by project, phase, and type:",
        error as Error
      );
      throw error;
    }
  }

  static async updateUnit(
    unitId: string,
    updateData: Partial<IUnit>
  ): Promise<IUnit> {
    try {
      const unit = await Unit.findOneAndUpdate({ unitId }, updateData, {
        new: true,
      });
      if (!unit) {
        throw new Error(`Unit with ID "${unitId}" not found.`);
      }
      return unit;
    } catch (error) {
      logger.error("Error updating unit:", error as Error);
      throw error;
    }
  }

  static async softDeleteUnit(unitId: string, updatedBy?: string) {
    try {
      const unit = await Unit.findOneAndUpdate(
        { unitId }, 
        { 
          isVisible: false,
          updatedBy: updatedBy,
          updatedAt: new Date()
        }, 
        { new: true }
      );

      if (!unit) {
        throw new Error(`Unit with ID "${unitId}" not found.`);
      }

      return unit;
    } catch (error) {
      logger.error("Error soft deleting unit:", error as Error);
      throw error;
    }
  }

  static async recoverUnit(unitId: string, updatedBy?: string) {
    try {
      const unit = await Unit.findOneAndUpdate(
        { unitId }, 
        { 
          isVisible: true,
          updatedBy: updatedBy,
          updatedAt: new Date()
        }, 
        { new: true }
      );

      if (!unit) {
        throw new Error(`Unit with ID "${unitId}" not found.`);
      }

      return unit;
    } catch (error) {
      logger.error("Error recovering unit:", error as Error);
      throw error;
    }
  }

  static async deleteUnit(unitId: string): Promise<{ success: boolean }> {
    try {
      interface IUnit {
        unitId: string;
        projectId: string;
      }

      const unit: IUnit | null = (await Unit.findOne({
        unitId,
      })) as IUnit | null;
      if (!unit) {
        throw new Error(`Unit with ID "${unitId}" not found.`);
      }

      await Unit.deleteOne({ unitId });

      return { success: true };
    } catch (error) {
      logger.error("Error deleting unit:", error as Error);
      throw error;
    }
  }
}