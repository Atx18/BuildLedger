// controllers/ProjectController.ts
import { logger } from "@/middlewares/logger";
import { ProjectService } from "@/services/ProjectService";
import { CreateProjectInput, UpdateProjectInput } from "@/types/Project";
import { Role } from "@/types/role";

export class ProjectController {
  static async createProject(
    reqId: string,
    projectData: CreateProjectInput,
    role: Role
  ) {
    if(role !== Role.ADMIN) {
      logger.error(`Unauthorized access attempt by role: ${role} (reqId: ${reqId})`);
      throw new Error("Only Admin can create projects");
    }
    try {
      //TODO: Validation will be added later
      logger.info(`Creating project: ${projectData.projectId} (reqId: ${reqId})`);
      const createdProject = await ProjectService.createProject(projectData);
      logger.info("Project created successfully", createdProject);
      return createdProject;
    } catch (error) {
      logger.error("Error creating project", error as Error, { reqId });
      throw new Error("Error creating project");  
    }
  }

  static async getProjectById(reqId: string, id: string, userRole?: string, isAdminPanel?: boolean) {
    try {
      //TODO: Validation will be added later
      logger.info(`Fetching project with ID: ${id} (reqId: ${reqId})`);
      return await ProjectService.getProjectById(id, userRole, isAdminPanel);
    } catch (error) {
      logger.error(`Error fetching project with ID: ${id}`, error as Error, { reqId });
      throw new Error("Error fetching project");
    }
  }

  static async getProjects(
    reqId: string,
    { offset, limit, userRole, isAdminPanel }: { offset: number; limit: number; userRole?: string; isAdminPanel?: boolean }
  ) {
    try {
      //TODO: Validation will be added later
      logger.info(`Fetching projects (reqId: ${reqId}, offset: ${offset}, limit: ${limit})`);
      return await ProjectService.getProjects({ offset, limit, userRole, isAdminPanel });
    } catch (error) {
      logger.error("Error fetching projects", error as Error, { reqId });
      throw new Error("Error fetching projects");
    }
  }

  static async updateProject(
    reqId: string,
    id: string,
    updateData: UpdateProjectInput
  ) {
    try {
      //TODO: Validation will be added later
      logger.info(`Updating project with ID: ${id} (reqId: ${reqId})`);
      return await ProjectService.updateProject(id, updateData);
    } catch (error) {
      logger.error(`Error updating project with ID: ${id}`, error as Error, { reqId });
      throw new Error("Error updating project");
    }
  }

  static async softDeleteProject(reqId: string, id: string, updatedBy?: string) {
    try {
      //TODO: Validation will be added later
      logger.info(`Soft deleting project with ID: ${id} (reqId: ${reqId})`);
      return await ProjectService.softDeleteProject(id, updatedBy);
    } catch (error) {
      logger.error(`Error soft deleting project with ID: ${id}`, error as Error, { reqId });
      throw new Error("Error soft deleting project");
    }
  }

  static async deleteProject(reqId: string, id: string) {
    try {
      //TODO: Validation will be added later
      logger.info(`Deleting project with ID: ${id} (reqId: ${reqId})`);
      return await ProjectService.deleteProject(id);
    } catch (error) {
      logger.error(`Error deleting project with ID: ${id}`, error as Error, { reqId });
      throw new Error("Error deleting project");
    }
  }
}
