// app/api/project/route.ts
import { ProjectController } from "@/controllers/ProjectController";
import { getOffsetLimit } from "@/lib/pagination";
import { ApiResponse } from "@/lib/apiResponse";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { logger } from "@/middlewares/logger";
import { routeWrapper } from "@/lib/routeWrapper";
import { NextRequest } from "next/server";
import { CreateProjectInput } from "@/types/Project";
import { ObjectId } from "mongoose";
// POST: Create a new project (ADMIN only)
export const POST = routeWrapper(async (request: NextRequest, context, reqId: string) => {
  try {
    const data: CreateProjectInput = await request.json();
    // Check authentication and role
    const authResult = await checkAuth(request);
    if (authResult.status === "error" || !checkRoles(authResult.token, [Role.ADMIN]) || !authResult.token?.role) {
      logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
      return ApiResponse.forbidden("Only ADMIN can create projects");
    }
    data.createdBy = authResult.token.id as ObjectId | undefined;
    const project = await ProjectController.createProject(reqId, data, authResult.token.role as Role);

    return ApiResponse.success(project);
  } catch (error) {
    logger.error("Error creating project:", error as Error);
    return ApiResponse.error("Failed to create project");
  }
});

// GET: Get all projects
export const GET = routeWrapper(async (request: NextRequest, context, reqId: string) => {
  try {
    const url = new URL(request.url);
    const { offset, limit } = getOffsetLimit(url.searchParams);
    
    // Check if this is an admin panel request
    const isAdminPanel = url.searchParams.get('isAdmin') === 'true';
    // Get user role if authenticated (optional for public access)
    let userRole = undefined;
      const authResult = await checkAuth(request);
      if (authResult.status === "success") {
        userRole = authResult.token?.role?.toLowerCase();
      }

    const result = await ProjectController.getProjects(reqId, {
      offset,
      limit,
      userRole,
      isAdminPanel,
    });

    return ApiResponse.success(result);
  } catch (error) {
    logger.error("Error fetching projects:", error as Error);
    return ApiResponse.error("Failed to fetch projects");
  }
});
