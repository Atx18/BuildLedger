// app/api/extra-charges/route.ts
import { NextRequest } from "next/server";
import { ExtraChargesController } from "@/controllers/ExtraChargesController";
import { routeWrapper } from "@/lib/routeWrapper";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { ExtraChargeInput } from "@/types/ExtraCharge";
// GET all extra charges
export const GET = routeWrapper(
  async (request: NextRequest, context, reqId: string) => {
    try {
      const extraCharges = await ExtraChargesController.getAllExtraCharges(
        reqId
      );
      return ApiResponse.success(extraCharges);
    } catch (error) {
      logger.error("Error fetching extra charges:", error as Error, { reqId });
      return ApiResponse.serverError("Failed to fetch extra charges");
    }
  }
);

// POST create extra charge (ADMIN only)
export const POST = routeWrapper(
  async (request: NextRequest, context, reqId: string) => {
    try {
      // Check authentication and role
      const authResult = await checkAuth(request);
      if (
        authResult.status === "error" ||
        !checkRoles(authResult.token, [Role.ADMIN])
      ) {
        logger.info(
          `Unauthorized access attempt by user with role: ${authResult.token?.role}`
        );
        return ApiResponse.forbidden("Only ADMIN can create extra charges");
      }
      const data: ExtraChargeInput = await request.json();

      const extraCharge = await ExtraChargesController.createExtraCharge(
        reqId,
        data
      );

      return ApiResponse.success(extraCharge);
    } catch (error) {
      logger.error("Error creating extra charge:", error as Error, { reqId });
      return ApiResponse.serverError("Failed to create extra charge");
    }
  }
);
