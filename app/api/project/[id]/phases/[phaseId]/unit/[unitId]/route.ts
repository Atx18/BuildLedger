// app/api/unit/[id]/route.ts
import { NextRequest } from "next/server";
import { UnitController } from "@/controllers/UnitController";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { routeWrapper } from "@/lib/routeWrapper";
import UnitTypeConfig from "@/schemas/config/UnitTypeConfig";
import mongoose from "mongoose";

// GET unit by ID
export const GET = routeWrapper<Promise<{ unitId: string }>>(async (req: NextRequest, context, reqId: string) => {
  const { unitId } = await context.params;
  try {
    const unit = await UnitController.getUnitById(reqId, unitId);
    return ApiResponse.success(unit);
  } catch (error) {
    logger.error("Error fetching unit:", error as Error, { reqId });
    return ApiResponse.error((error as Error).message || "Failed to fetch unit");
  }
});

// PUT update unit by ID (ADMIN only)
export const PUT = routeWrapper<Promise<{ unitId: string }>>(async (req: NextRequest, context, reqId: string) => {
  const { unitId } = await context.params;
  try {
    // Check authentication and role
    const authResult = await checkAuth(req);
    if (authResult.status === "error" || !checkRoles(authResult.token, [Role.ADMIN])) {
      logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
      return ApiResponse.forbidden("Only ADMIN can update units");
    }
    const updateData = await req.json();
    // Before updating the unit, if you receive unitTypeId (custom string):
    if (updateData.unitTypeId) {
      const unitTypeConfig = await UnitTypeConfig.findOne({
        unitTypeId: updateData.unitTypeId,
      });
      if (!unitTypeConfig) {
        ApiResponse.error(`Unit type with ID ${updateData.unitTypeId} not found`);
      }

      // Set the ObjectId reference
      updateData.unitTypeIdKey = unitTypeConfig._id;
    }
    // Optionally set updatedBy and updatedAt fields
    updateData.updatedBy = authResult.token?.id as mongoose.Schema.Types.ObjectId | undefined;
    const unit = await UnitController.updateUnit(reqId, unitId, updateData);
    return ApiResponse.success(unit);
  } catch (error) {
    logger.error("Error updating unit:", error as Error, { reqId });
    return ApiResponse.error((error as Error).message || "Failed to update unit");
  }
});

// DELETE unit by ID (ADMIN only)
export const DELETE = routeWrapper<Promise<{ unitId: string }>>(async (req: NextRequest, context, reqId: string) => {
  const { unitId } = await context.params;
  try {
    // Check authentication and role
    const authResult = await checkAuth(req);
    if (authResult.status === "error" || !checkRoles(authResult.token, [Role.ADMIN])) {
      logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
      return ApiResponse.forbidden("Only ADMIN can delete units");
    }
    const result = await UnitController.deleteUnit(reqId, unitId);
    return ApiResponse.success({
      message: "Unit deleted successfully",
      result,
    });
  } catch (error) {
    logger.error("Error deleting unit:", error as Error, { reqId });
    return ApiResponse.error((error as Error).message || "Failed to delete unit");
  }
});
