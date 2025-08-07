// app/api/extra-charges/[id]/route.ts
import { NextRequest } from "next/server";
import { ExtraChargesController } from "@/controllers/ExtraChargesController";
import { routeWrapper } from "@/lib/routeWrapper";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
//TODO: Add authorisation middleware to protect these routes
export const GET = routeWrapper<Promise<{ id: string }>>(
  async (
    request: NextRequest,
    context,
    reqId: string
  ) => {
    try {
      const { id: extraChargeId } = await context.params;

      const extraCharge = await ExtraChargesController.getExtraChargeById(
        reqId,
        extraChargeId
      );

      if (!extraCharge) {
        return ApiResponse.notFound("Extra charge not found");
      }

      return ApiResponse.success(extraCharge);
    } catch (error) {
      logger.error("Error fetching extra charge:", error as Error, { reqId });
      return ApiResponse.serverError("Failed to fetch extra charge");
    }
  }
);

export const PUT = routeWrapper<Promise<{ id: string }>>(
  async (
    request: NextRequest,
    context,
    reqId: string
  ) => {
    try {
      const {id: extraChargeId } = await context.params;
      const data = await request.json();

      const extraCharge = await ExtraChargesController.updateExtraCharge(
        reqId,
        extraChargeId,
        data
      );

      if (!extraCharge) {
        return ApiResponse.notFound("Extra charge not found");
      }

      return ApiResponse.success(extraCharge);
    } catch (error) {
      logger.error("Error updating extra charge:", error as Error, { reqId });
      return ApiResponse.serverError("Failed to update extra charge");
    }
  }
);

export const DELETE = routeWrapper<Promise<{ id: string }>>(
  async (
    request: NextRequest,
    context,
    reqId: string
  ) => {
    try {
      const {id: extraChargeId } = await context.params;

      const result = await ExtraChargesController.deleteExtraCharge(
        reqId,
        extraChargeId
      );

      if (!result) {
        return ApiResponse.notFound("Extra charge not found");
      }

      return ApiResponse.success({
        message: "Extra charge deleted successfully",
      });
    } catch (error) {
      logger.error("Error deleting extra charge:", error as Error, { reqId });
      return ApiResponse.serverError("Failed to delete extra charge");
    }
  }
);
