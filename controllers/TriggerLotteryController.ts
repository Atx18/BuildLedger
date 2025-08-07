import { TriggerLotteryService } from "@/services/TriggerLotteryService";
import { logger } from "@/middlewares/logger";

export class TriggerLotteryController {
  static async runLottery(reqId: string, lotteryConfigId: string) {
    try {
      logger.info(`Running lottery for config: ${lotteryConfigId}`, { reqId });
      const result = await TriggerLotteryService.runLottery(lotteryConfigId);
      return result;
    } catch (error) {
      logger.error("Error running lottery", error as Error, { reqId });
      throw error;
    }
  }
}
