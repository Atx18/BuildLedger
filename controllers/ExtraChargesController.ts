// controllers/ExtraChargesController.ts
import { ExtraChargesService } from "@/services/ExtraChargesService";
import { logger } from "@/middlewares/logger";
import { ExtraChargeInput } from "@/types/ExtraCharge";

export class ExtraChargesController {
  static async createExtraCharge(reqId: string, data: ExtraChargeInput) {
    try {
      logger.info(`Creating extra charge: ${data.extraChargeId}`, { reqId });
      const extraCharge = await ExtraChargesService.createExtraCharge(data);
      return extraCharge;
    } catch (error) {
      logger.error("Error creating extra charge", error as Error, { reqId });
      throw error;
    }
  }

  static async getExtraChargeById(reqId: string, extraChargeId: string) {
    try {
      logger.info(`Fetching extra charge: ${extraChargeId}`, { reqId });
      return await ExtraChargesService.getExtraChargeById(extraChargeId);
    } catch (error) {
      logger.error("Error fetching extra charge", error as Error, { reqId });
      throw error;
    }
  }

  static async getAllExtraCharges(reqId: string) {
    try {
      logger.info("Fetching all extra charges", { reqId });
      return await ExtraChargesService.getAllExtraCharges();
    } catch (error) {
      logger.error("Error fetching all extra charges", error as Error, {
        reqId,
      });
      throw error;
    }
  }

  static async updateExtraCharge(
    reqId: string,
    extraChargeId: string,
    updateData: Partial<ExtraChargeInput>
  ) {
    try {
      logger.info(`Updating extra charge: ${extraChargeId}`, { reqId });
      return await ExtraChargesService.updateExtraCharge(
        extraChargeId,
        updateData
      );
    } catch (error) {
      logger.error("Error updating extra charge", error as Error, { reqId });
      throw error;
    }
  }

  static async deleteExtraCharge(reqId: string, extraChargeId: string) {
    try {
      logger.info(`Deleting extra charge: ${extraChargeId}`, { reqId });
      return await ExtraChargesService.deleteExtraCharge(extraChargeId);
    } catch (error) {
      logger.error("Error deleting extra charge", error as Error, { reqId });
      throw error;
    }
  }
}
