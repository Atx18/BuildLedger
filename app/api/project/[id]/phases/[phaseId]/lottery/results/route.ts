import { NextRequest } from "next/server";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { LotteryController } from "@/controllers/LotteryController";
import { routeWrapper } from "@/lib/routeWrapper";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";

export const GET = routeWrapper<Promise<{ id: string; phaseId: string }>>(
  async (req: NextRequest, context, reqId: string) => {
    try {
      const authResult = await checkAuth(req);
      if (authResult.status === "error" || !checkRoles(authResult.token, [Role.ADMIN])) {
        logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
        return ApiResponse.forbidden("Unauthorized access attempt");
      }
      
      const url = new URL(req.url);
      const configId = url.searchParams.get("configId");
      
      if (!configId) {
        return ApiResponse.error("Missing configId parameter", 400);
      }
      
      const lotteryResults = await LotteryController.getLotteryResultsByConfigId(reqId, configId);
      return ApiResponse.success(lotteryResults);
    } catch (error) {
      logger.error("Error in GET /lottery/results", error as Error, { reqId });
      return ApiResponse.error(error instanceof Error ? error.message : String(error), 500);
    }
  }
);