// services/projectService.ts
import "@/lib/mongoose";
import "@/schemas/Unit"; // <-- This ensures the Unit model is registered
import "@/schemas/config/UnitTypeConfig"; // <-- This ensures the UnitTypeConfig model is registered
import { logger } from "@/middlewares/logger";
import Project from "@/schemas/Project";
import { CreateProjectInput, UpdateProjectInput } from "@/types/Project";
import { ApiResponse } from "@/lib/apiResponse";
import { Unit } from "@/schemas/Unit";

export class ProjectService {
  static async createProject(projectData: CreateProjectInput) {
    try {
      const existing = await Project.findOne({
        projectId: projectData.projectId,
      });
      if (existing) {
        throw new Error(
          `Project with ID "${projectData.projectId}" already exists.`
        );
      }
      const newProject = await Project.create(projectData);
      return newProject;
    } catch (error) {
      logger.error("Error creating project:", error as Error);
      throw error; // Throw the original error to get more details
    }
  }

  static async getProjectById(id: string, userRole?: string, isAdminPanel?: boolean) {
    try {
      // Build query based on context
      const query: { projectId: string; isVisible?: { $ne: boolean } } = { projectId: id };
      // Hide soft deleted items from public sections (for all roles) but show in admin panel
      if (!isAdminPanel) {
        query.isVisible = { $ne: false };
      }

      // Fetch the project first (lean for performance)
      const project = (await Project.findOne(query).lean()) as {
        _id: string;
        projectId: string;
      };

      if (!project) {
        throw new Error(`Project with ID "${id}" not found.`);
      }

      // Find the lowest price unit for this project
      const lowestPriceUnit = await Unit.find({ projectId: project._id })
        .sort({ price: 1 })
        .limit(1)
        .lean();

      // Add startingPrice field
      const startingPrice =
        lowestPriceUnit.length > 0 ? lowestPriceUnit[0].price : null;

      // Re-fetch with population if needed
      const populatedProject = await Project.findOne(query);

      if (!populatedProject) {
        throw new Error(`Project with ID "${id}" not found.`);
      }

      // Attach startingPrice to the returned object
      const projectObj = populatedProject.toObject
        ? populatedProject.toObject()
        : populatedProject;
      projectObj.startingPrice = startingPrice;

      return projectObj;
    } catch (error) {
      logger.error("Error fetching project:", error as Error);
      throw new Error("Failed to fetch project");
    }
  }

  static async getProjects({
    offset = 0,
    limit = 10,
    isAdminPanel = false
  }: { offset?: number; limit?: number; userRole?: string; isAdminPanel?: boolean } = {}) {
    try {
      // Build query based on context
      const query: { isVisible?: { $ne: boolean } } = {};
      // Hide soft deleted items from public sections (for all roles) but show in admin panel
      if (!isAdminPanel) {
        query.isVisible = { $ne: false };
      }

      const projects = await Project.find(query).skip(offset).limit(limit).lean();
      const total = await Project.countDocuments(query);

      // For each project, find the lowest price unit
      const projectsWithPrice = await Promise.all(
        projects.map(async (project) => {
          const lowestPriceUnit = await Unit.find({ projectId: project._id })
            .sort({ price: 1 })
            .limit(1)
            .lean();
          return {
            ...project,
            startingPrice:
              lowestPriceUnit.length > 0 ? lowestPriceUnit[0].price : null,
          };
        })
      );

      return {
        projects: projectsWithPrice,
        total,
        offset,
        limit,
      };
    } catch (error) {
      logger.error("Error fetching projects:", error as Error);
      throw new Error("Failed to fetch projects");
    }
  }

  static async updateProject(
    id: string, // This is projectId
    updateData: UpdateProjectInput
  ) {
    try {
      const project = await Project.findOne({ projectId: id }); // or { projectKey: id }
      if (!project) {
        throw new Error(`Project with ID "${id}" does not exist.`);
      }
      return await Project.findOneAndUpdate(
        { projectId: id },
        { ...updateData },
        { new: true }
      );
    } catch (error) {
      logger.error("Error updating project:", error as Error);
      ApiResponse.error("Failed to update project", 500);
      throw new Error("Failed to update project");
    }
  }

  static async softDeleteProject(id: string, updatedBy?: string) {
    try {
      const project = await Project.findOne({ projectId: id });
      if (!project) {
        throw new Error(`Project with ID "${id}" does not exist.`);
      }
      return await Project.findOneAndUpdate(
        { projectId: id },
        { 
          isVisible: false,
          updatedBy: updatedBy,
          updatedAt: new Date()
        },
        { new: true }
      );
    } catch (error) {
      logger.error("Error soft deleting project:", error as Error);
      throw new Error("Failed to soft delete project");
    }
  }
  static async deleteProject(id: string) {
    try {
      const project = await Project.findOneAndDelete({ projectId: id });
      if (!project) {
        throw new Error(`Project with ID "${id}" does not exist.`);
      }
      return project;
    } catch (error) {
      logger.error("Error deleting project:", error as Error);
      throw new Error("Failed to delete project");
    }
  }
}
