// app/api/project/[id]/route.ts
import { ProjectController } from "@/controllers/ProjectController";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { UpdateProjectInput } from "@/types/Project";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { routeWrapper } from "@/lib/routeWrapper";
import { NextRequest } from "next/server";
import { ObjectId } from "mongoose";

// GET project by ID
export const GET = routeWrapper<Promise<{ id: string }>>(async (request: NextRequest, context, reqId: string) => {
  try {
    const { id: projectId } = await context.params;
    
    // Check if this is an admin panel request
    const url = new URL(request.url);
    const isAdminPanel = url.searchParams.get("isAdmin") === "true";
    // Get user role if authenticated (optional for public access)
    let userRole = undefined;
      const authResult = await checkAuth(request);
      if (authResult.status === "success") {
        userRole = authResult.token?.role?.toLowerCase();
      }
    
    const project = await ProjectController.getProjectById(reqId, projectId, userRole, isAdminPanel);

    if (!project) {
      return ApiResponse.notFound("Project not found");
    }

    return ApiResponse.success(project);
  } catch (error) {
    logger.error("Error fetching project:", error as Error);
    return ApiResponse.error("Failed to fetch project");
  }
});

// PUT update project by ID (ADMIN only)
export const PUT = routeWrapper<Promise<{ id: string }>>(async (request: NextRequest, context, reqId: string) => {
  try {
    // Check authentication and role
    const authResult = await checkAuth(request);
    if (!checkRoles(authResult.token, [Role.ADMIN])) {
      logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
      return ApiResponse.forbidden("Only ADMIN can update projects");
    }
    const { id: projectId } = await context.params;
    const data: UpdateProjectInput = await request.json();
    data.updatedBy = authResult.token?.id as ObjectId | undefined; // Set the user ID of the updater
    const project = await ProjectController.updateProject(reqId, projectId, data);

    if (!project) {
      return ApiResponse.notFound("Project not found");
    }

    return ApiResponse.success(project);
  } catch (error) {
    logger.error("Error updating project:", error as Error);
    return ApiResponse.error("Failed to update project");
  }
});

// DELETE project by ID (ADMIN only)
export const DELETE = routeWrapper<Promise<{ id: string }>>(async (request: NextRequest, context, reqId: string) => {
  try {
    // Check authentication and role
    const authResult = await checkAuth(request);
    if (authResult.status === "error" || !checkRoles(authResult.token, [Role.ADMIN])) {
      logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
      return ApiResponse.forbidden("Only ADMIN can delete projects");
    }
    const { id: projectId } = await context.params;

    const project = await ProjectController.deleteProject(reqId, projectId);

    if (!project) {
      return ApiResponse.notFound("Project not found");
    }

    return ApiResponse.success({ message: "Project deleted successfully" });
  } catch (error) {
    logger.error("Error deleting project:", error as Error);
    return ApiResponse.error("Failed to delete project");
  }
});
