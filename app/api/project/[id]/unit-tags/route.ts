import { NextRequest } from "next/server";
import { ApiResponse } from "@/lib/apiResponse";
import { routeWrapper } from "@/lib/routeWrapper";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { logger } from "@/middlewares/logger";
import { UnitTagController } from "@/controllers/UnitTagConfigController";
import { IUnitTagConfig } from "@/types/UnitTagConfig";
// POST: Create a new unit tag (ADMIN only)
export const POST = routeWrapper<Promise<{ id: string }>>(async (request: NextRequest, context, reqId: string) => {
  try {
    const { id: projectId } = await context.params;
    const data: IUnitTagConfig = await request.json();
    // Auth check
    const authResult = await checkAuth(request);
    if (!checkRoles(authResult.token, [Role.ADMIN])) {
      logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
      return ApiResponse.forbidden("Only ADMIN can create unit tags");
    }
    // Create the unit tag
    const unitTag = await UnitTagController.createUnitTag(reqId, projectId, data);
    return ApiResponse.success(unitTag);
  } catch (error) {
    logger.error("Error creating unit tag:", error as Error);
    return ApiResponse.error((error as Error).message || "Failed to create unit tag");
  }
});

// GET: Get all unit tags for a project
export const GET = routeWrapper<Promise<{ id: string }>>(async (request: NextRequest, context, reqId: string) => {
  try {
    const { id: projectId } = await context.params;
    const tags = await UnitTagController.getUnitTagsByProjectId(reqId, projectId);
    return ApiResponse.success(tags);
  } catch (error) {
    logger.error("Error fetching unit tags:", error as Error);
    return ApiResponse.error((error as Error).message || "Failed to fetch unit tags");
  }
});
// DELETE: Delete a unit tag by name for a project
export const DELETE = routeWrapper<Promise<{ id: string }>>(async (request: NextRequest, context, reqId: string) => {
  try {
    const { id: projectId } = await context.params;
    const unitTag = request.nextUrl.searchParams.get("unitTag");
    if (!unitTag) {
      return ApiResponse.error("Missing unitTag", 400);
    }
    const result = await UnitTagController.deleteUnitTagByName(reqId, projectId, unitTag);
    if (result.deletedCount === 0) {
      return ApiResponse.error("Unit tag not found", 404);
    }
    return ApiResponse.success({ deleted: true });
  } catch (error) {
    logger.error("Error deleting unit tag:", error as Error);
    return ApiResponse.error((error as Error).message || "Failed to delete unit tag");
  }
});
