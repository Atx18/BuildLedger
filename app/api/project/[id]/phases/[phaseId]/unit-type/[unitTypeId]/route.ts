// app/api/unit-type/[id]/route.ts
import { NextRequest } from "next/server";
import { UnitTypeConfigController } from "@/controllers/UnitTypeConfigController";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { routeWrapper } from "@/lib/routeWrapper";
import { IUnitTypeConfig } from "@/types/UnitTypeConfig";
import mongoose from "@/lib/mongoose";
//TODO: Add authorisation middleware to protect these routes
export const GET = routeWrapper<Promise<{ unitTypeId: string }>>(
  async (request: NextRequest, context, reqId: string) => {
    const { unitTypeId } = await context.params;
    try {
      const unitType = await UnitTypeConfigController.getUnitTypeById(reqId, unitTypeId);
      return ApiResponse.success(unitType);
    } catch (error) {
      logger.error("Error fetching unit type:", error as Error, { reqId });
      return ApiResponse.error((error as Error).message || "Failed to fetch unit type", 500);
    }
  }
);
export const PUT = routeWrapper<Promise<{ unitTypeId: string }>>(
  async (request: NextRequest, context, reqId: string) => {
    const { unitTypeId } = await context.params;
    try {
      // Check authentication and role
      const authResult = await checkAuth(request);
      if (!checkRoles(authResult.token, [Role.ADMIN])) {
        logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
        return ApiResponse.forbidden("Only ADMIN can update unit types");
      }
      const updateData: Partial<IUnitTypeConfig> = await request.json();
      updateData.updatedBy = authResult.token?.id as mongoose.Schema.Types.ObjectId | undefined;
      const unitType = await UnitTypeConfigController.updateUnitType(reqId, unitTypeId, updateData);
      return ApiResponse.success(unitType);
    } catch (error) {
      logger.error("Error updating unit type:", error as Error, { reqId });
      return ApiResponse.error((error as Error).message || "Failed to update unit type");
    }
  }
);
export const DELETE = routeWrapper<Promise<{ unitTypeId: string }>>(
  async (request: NextRequest, context, reqId: string) => {
    const { unitTypeId } = await context.params;

    try {
      // Check authentication and role
      const authResult = await checkAuth(request);
      if (!checkRoles(authResult.token, [Role.ADMIN])) {
        logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
        return ApiResponse.forbidden("Only ADMIN can delete unit types");
      }
      const result = await UnitTypeConfigController.deleteUnitType(reqId, unitTypeId);
      return ApiResponse.success({
        message: "Unit type deleted successfully",
        result,
      });
    } catch (error) {
      logger.error("Error deleting unit type:", error as Error, { reqId });
      return ApiResponse.error((error as Error).message || "Failed to delete unit type");
    }
  }
);
