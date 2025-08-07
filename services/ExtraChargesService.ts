// services/ExtraChargesService.ts
import "@/lib/mongoose";
import ExtraChargeConfig from "@/schemas/ExtraChargeConfig";
import { logger } from "@/middlewares/logger";
import { ExtraChargeInput } from "@/types/ExtraCharge";
export class ExtraChargesService {
  static async createExtraCharge(data: ExtraChargeInput) {
    try {
      // Check if extra charge already exists
      const existing = await ExtraChargeConfig.findOne({ extraChargeId: data.extraChargeId });
      if (existing) {
        throw new Error(
          `Extra charge with ID "${data.extraChargeId}" already exists.`
        );
      }

      // Use provided gst or schema default (18)
      const gstValue = typeof data.gst === "number" ? data.gst : 18;

      // Calculate GST as 18% of the price
      const extraChargeGst =
        Math.round(
          ((data.extraChargePrice * gstValue) / 100 + Number.EPSILON) * 100
        ) / 100;

      // Create new extra charge
      const newExtraCharge = await ExtraChargeConfig.create({
        ...data,
        extraChargeGst,
        gst: gstValue,
      });

      return newExtraCharge;
    } catch (error) {
      logger.error("Error creating extra charge:", error as Error);
      throw error;
    }
  }

  static async getExtraChargeById(extraChargeId: string) {
    try {
      const extraCharge = await ExtraChargeConfig.findOne({ extraChargeId });

      if (!extraCharge) {
        throw new Error(`Extra charge with ID "${extraChargeId}" not found.`);
      }

      return extraCharge;
    } catch (error) {
      logger.error("Error fetching extra charge:", error as Error);
      throw error;
    }
  }

  static async getAllExtraCharges() {
    try {
      return await ExtraChargeConfig.find({});
    } catch (error) {
      logger.error("Error fetching all extra charges:", error as Error);
      throw error;
    }
  }

  static async updateExtraCharge(
    extraChargeId: string,
    updateData: Partial<ExtraChargeInput>
  ) {
    try {
      const extraCharge = await ExtraChargeConfig.findOneAndUpdate(
        { extraChargeId },
        updateData,
        { new: true }
      );

      if (!extraCharge) {
        throw new Error(`Extra charge with ID "${extraChargeId}" not found.`);
      }

      return extraCharge;
    } catch (error) {
      logger.error("Error updating extra charge:", error as Error);
      throw error;
    }
  }

  static async deleteExtraCharge(extraChargeId: string) {
    try {
      const result = await ExtraChargeConfig.findOneAndDelete({
        extraChargeId,
      });

      if (!result) {
        throw new Error(`Extra charge with ID "${extraChargeId}" not found.`);
      }

      return { success: true };
    } catch (error) {
      logger.error("Error deleting extra charge:", error as Error);
      throw error;
    }
  }
}
