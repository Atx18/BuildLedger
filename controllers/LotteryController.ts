import { logger } from "@/middlewares/logger";
import { LotteryService } from "@/services/LotteryService";
import { LotteryConfigInput } from "@/types/Lottery";

export class LotteryController {
  static async createLottery(reqId: string, input: LotteryConfigInput, user: { id: string; role: string }) {
    try {
      logger.info(`Creating lottery (reqId: ${reqId})`, { user, input });
      // Optionally, check user role/permissions here
      const lottery = await LotteryService.createLottery(input, user);
      logger.info("Lottery created successfully", { id: lottery._id, reqId });
      return lottery;
    } catch (error) {
      logger.error("Error creating lottery", error as Error, { reqId });
      throw error;
    }
  }

  static async getAllLotteryConfigs(reqId: string, projectId: string, phaseId: string) {
    // Optionally add role check here
    try {
      logger.info(`Fetching all lottery configs for project ${projectId}, phase ${phaseId} (reqId: ${reqId})`);
      return await LotteryService.getAllLotteryConfigs(projectId, phaseId);
    } catch (error) {
      logger.error("Error fetching all lottery configs", error as Error, { reqId });
      throw error;
    }
  }

  static async getLotteryConfigById(reqId: string, _id: string) {
    try {
      logger.info(`Fetching lottery config by _id: ${_id} (reqId: ${reqId})`);
      return await LotteryService.getLotteryConfigById(_id);
    } catch (error) {
      logger.error("Error fetching lottery config by id", error as Error, { reqId });
      throw error;
    }
  }

  static async updateLotteryConfig(reqId: string, configId: string, updateData: Partial<LotteryConfigInput>, user?: { id: string; role: string }) {
    try {
      logger.info(`Updating lottery config _id: ${configId} (reqId: ${reqId})`);
      return await LotteryService.updateLotteryConfig(configId, updateData, user);
    } catch (error) {
      logger.error("Error updating lottery config", error as Error, { reqId });
      throw error;
    }
  }

  static async getLotteryResultsByConfigId(reqId: string, configId: string) {
    try {
      logger.info(`Fetching lottery results for configId: ${configId} (reqId: ${reqId})`);
      return await LotteryService.getLotteryResultsByConfigId(configId);
    } catch (error) {
      logger.error("Error fetching lottery results by configId", error as Error, { reqId });
      throw error;
    }
  }
} 