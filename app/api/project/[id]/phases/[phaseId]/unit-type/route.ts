// app/api/unit-type/route.ts
import { NextRequest } from "next/server";
import { UnitTypeConfigController } from "@/controllers/UnitTypeConfigController";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { routeWrapper } from "@/lib/routeWrapper";
import { IUnitTypeConfig } from "@/types/UnitTypeConfig";
// POST: Create a new unit type (ADMIN only)
export const POST = routeWrapper<Promise<{ id: string; phaseId: string }>>(
  async (req: NextRequest, context, reqId: string) => {
    try {
      const data: IUnitTypeConfig = await req.json();
      const authResult = await checkAuth(req);
      if (authResult.status === "error" || !checkRoles(authResult.token, [Role.ADMIN])) {
        return ApiResponse.forbidden("Only ADMIN can create unit types");
      }
      // Get projectId and phaseId from context.params
      const { id: projectId, phaseId } = await context.params;
      data.projectId = projectId;
      data.phaseId = phaseId;
      const unitType = await UnitTypeConfigController.createUnitType(reqId, data);
      return ApiResponse.success(unitType);
    } catch (error) {
      logger.error("Error creating unit type:", error as Error, { reqId });
      return ApiResponse.error((error as Error).message || "Failed to create unit type", 500);
    }
  }
);
// GET: Get all unit types by projectId and phaseId
export const GET = routeWrapper<Promise<{ id: string; phaseId: string }>>(
  async (req: NextRequest, context, reqId: string) => {
    try {
      const { id: projectId, phaseId } = await context.params;
      
      // Check if this is an admin panel request
      const url = new URL(req.url);
      const isAdminPanel = url.searchParams.get("isAdmin") === "true";
      
      const unitTypes = await UnitTypeConfigController.getAllUnitTypes(reqId, projectId, phaseId, isAdminPanel);
      return ApiResponse.success(unitTypes);
    } catch (error) {
      logger.error("Error fetching unit types:", error as Error, { reqId });
      return ApiResponse.error((error as Error).message || "Failed to fetch unit types", 500);
    }
  }
);
