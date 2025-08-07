// app/api/unit/route.ts
import { NextRequest } from "next/server";
import { UnitController } from "@/controllers/UnitController";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { routeWrapper } from "@/lib/routeWrapper";
import { IUnit } from "@/types/Unit";
import mongoose from "mongoose";
// POST: Create a new unit (ADMIN only)
export const POST = routeWrapper<Promise<{ id: string; phaseId: string }>>(
  async (req: NextRequest, context, reqId: string) => {
    try {
      // Check authentication and role
      const authResult = await checkAuth(req);
      if (authResult.status === "error" || !checkRoles(authResult.token, [Role.ADMIN])) {
        logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
        return ApiResponse.forbidden("Only ADMIN can create units");
      }
      // Get projectId and phaseId from context.params
      const { id: projectId, phaseId } = await context.params;
      const unitData: IUnit = await req.json();
      unitData.projectId = projectId;
      unitData.phaseId = phaseId;
      unitData.createdBy = authResult.token?.id as mongoose.Schema.Types.ObjectId | undefined;
      logger.info(
        `Creating unit for project ${projectId} and phase ${phaseId}`,
        {
          reqId,
        }
      );
      const unit = await UnitController.createUnit(reqId, unitData);

      return ApiResponse.success(unit);
    } catch (error) {
      logger.error("Error creating unit:", error as Error, { reqId });
      return ApiResponse.error((error as Error).message || "Failed to create unit");
    }
  }
);

// GET: Fetch units with filtering support
export const GET = routeWrapper<Promise<{ id: string; phaseId: string }>>(
  async (req: NextRequest, context, reqId: string) => {
    try {
      // Check authentication
      const authResult = await checkAuth(req);
      if (authResult.status === "error") {
        logger.info("Unauthorized access attempt");
        return ApiResponse.unauthorized("Authentication required");
      }

      // Get projectId and phaseId from context.params
      const { id: projectId, phaseId } = await context.params;
      
      // Parse query parameters
      const { searchParams } = new URL(req.url);
      const page = searchParams.get('page') ? parseInt(searchParams.get('page')!) : 1;
      const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 20;
      const sortBy = searchParams.get('sortBy') || 'unitId';
      const order = searchParams.get('order') || 'asc';
      const allocationState = searchParams.get('allocationState');
      
      // Check if this is an admin panel request
      const isAdminPanel = searchParams.get('isAdmin') === 'true';
      console.log(`isAdminPanel: ${isAdminPanel}`);
      // Build filters
      const filters: Record<string, unknown> = {
        projectId,
        phaseId,
      };
      
      if (allocationState) {
        filters.allocationState = allocationState;
      }

      logger.info(
        `Fetching units for project ${projectId} and phase ${phaseId} with filters`,
        {
          reqId,
          filters,
        }
      );

      const units = await UnitController.getUnitsByProjectPhaseAndType(
        reqId,
        projectId,
        phaseId,
        isAdminPanel,
        undefined, // unitTypeId
        page,
        limit,
        sortBy,
        order,
        filters,
      );

      return ApiResponse.success(units);
    } catch (error) {
      logger.error("Error fetching units:", error as Error, { reqId });
      return ApiResponse.error((error as Error).message || "Failed to fetch units");
    }
  }
);
