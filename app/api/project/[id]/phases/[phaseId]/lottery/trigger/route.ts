import { NextRequest } from "next/server";
import { TriggerLotteryController } from "@/controllers/TriggerLotteryController";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { routeWrapper } from "@/lib/routeWrapper";

export const POST = routeWrapper(async (req: NextRequest, context, reqId: string) => {
  try {
    const body = await req.json();
    const { lotteryConfigId } = body;
    if (!lotteryConfigId) {
      return ApiResponse.error("Missing lotteryConfigId", 400);
    }
    const result = await TriggerLotteryController.runLottery(reqId, lotteryConfigId);
    return ApiResponse.success(result);
  } catch (error) {
    logger.error("Error running lottery trigger route", error as Error, { reqId });
    return ApiResponse.error((error as Error).message || "Failed to run lottery", 500);
  }
});
