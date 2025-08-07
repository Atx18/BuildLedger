import { NextRequest } from "next/server";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { LotteryController } from "@/controllers/LotteryController";
import { LotteryConfigInput } from "@/types/Lottery";
import { routeWrapper } from "@/lib/routeWrapper";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";

export const POST = routeWrapper<Promise<{ id: string; phaseId: string }>>(
  async (req: NextRequest, context, reqId: string) => {
  try {
    const authResult = await checkAuth(req);
      if (authResult.status === "error" || !checkRoles(authResult.token, [Role.ADMIN])) { 
        logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
        return ApiResponse.forbidden("Unauthorized access attempt");
      }
      // Get projectId and phaseId from context.params
      const { id: projectId, phaseId } = await context.params;
    const body = await req.json();
    // Attach projectId and phaseId from params to the input
    const input: LotteryConfigInput = {
      ...body,
      projectId,
      phaseId
    };  
    const lottery = await LotteryController.createLottery(reqId, input, { id: authResult.token?.id as string, role: authResult.token?.role as string });
    return ApiResponse.success(lottery);
  } catch (error) {
      logger.error("Error in POST /lottery", error as Error, { reqId });
      return ApiResponse.error(
        error instanceof Error ? error.message : String(error),
        500
      );
  }
});

export const GET = routeWrapper<Promise<{ id: string; phaseId: string }>>(
  async (req: NextRequest, context, reqId: string) => {
    try {
      const authResult = await checkAuth(req);
      if (authResult.status === "error" || !checkRoles(authResult.token, [Role.ADMIN])) {
        logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
        return ApiResponse.forbidden("Unauthorized access attempt");
      }
      const { id: projectId, phaseId } = await context.params;
      const url = new URL(req.url);
      const configId = url.searchParams.get("configId");
      if (configId) {
        const lotteryConfig = await LotteryController.getLotteryConfigById(reqId, configId);
        return ApiResponse.success(lotteryConfig);
      } else {
        const lotteryConfigs = await LotteryController.getAllLotteryConfigs(reqId, projectId, phaseId);
        return ApiResponse.success(lotteryConfigs);
      }
    } catch (error) {
      logger.error("Error in GET /lottery", error as Error, { reqId });
      return ApiResponse.error(error instanceof Error ? error.message : String(error), 500);
    }
  }
);

export const PUT = routeWrapper(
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
        return ApiResponse.error("Missing configId in request URL", 400);
      }
      const body: Partial<LotteryConfigInput> = await req.json();
      const updated = await LotteryController.updateLotteryConfig(reqId, configId, body, { id: authResult.token?.id as string, role: authResult.token?.role as string });
      return ApiResponse.success(updated);
    } catch (error) {
      logger.error("Error in PUT /lottery", error as Error, { reqId });
      return ApiResponse.error(error instanceof Error ? error.message : String(error), 500);
    }
  }
);