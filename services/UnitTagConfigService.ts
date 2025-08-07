import "@/lib/mongoose";
import UnitTagConfig from "@/schemas/config/UnitTagsConfig";
import Project from "@/schemas/Project";
import { logger } from "@/middlewares/logger";
import { IUnitTagConfig } from "@/types/UnitTagConfig";
export class UnitTagService {
  static async createUnitTag(projectId: string, data: IUnitTagConfig) {
    try {
      // 1. Find the project by projectId (code)
      const project = await Project.findOne({ projectId });
      if (!project) {
        throw new Error(`Project with ID "${projectId}" does not exist.`);
      }
      // 2. Check if a unit tag with the same name exists for this project
      const existingTag = await UnitTagConfig.findOne({
        projectId: project._id,
        name: data.name,
      });
      if (existingTag) {
        logger.error(`Unit tag with name "${data.name}" already exists in this project.`);
        throw new Error(`Unit tag with name "${data.name}" already exists in this project.`);
      }
      // 3. Create the unit tag with the correct project ObjectId
      const tag = await UnitTagConfig.create({
        ...data,
        projectId: project._id,
      });
      return tag;
    } catch (error) {
      logger.error("Error creating unit tag:", error as Error);
      throw error;
    }
  }

  static async getUnitTagsByProjectId(projectId: string) {
    try {
      // Find the project by code and use its _id for lookup
      const project = await Project.findOne({ projectId });
      if (!project) {
        throw new Error(`Project with ID "${projectId}" does not exist.`);
      }
      return await UnitTagConfig.find({ projectId: project._id });
    } catch (error) {
      logger.error("Error fetching unit tags:", error as Error);
      throw error;
    }
  }

  static async deleteUnitTagByName(projectId: string, unitTagName: string) {
    try {
      // Find the project by code and use its _id for lookup
      const project = await Project.findOne({ projectId });
      if (!project) {
        throw new Error(`Project with ID "${projectId}" does not exist.`);
      }
      // Delete the unit tag by project _id and name
      return await UnitTagConfig.deleteOne({
        projectId: project._id,
        name: unitTagName,
      });
    } catch (error) {
      logger.error("Error deleting unit tag:", error as Error);
      throw error;
    }
  }
}
