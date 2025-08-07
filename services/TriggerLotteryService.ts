import "@/lib/mongoose";
import { LotteryConfig } from "@/schemas/Lottery";
import { Unit } from "@/schemas/Unit";
import { LotteryResult } from "@/schemas/LotteryResult";
import { logger } from "@/middlewares/logger";
import "@/schemas/config/UnitTypeConfig";
import { ApplicationFormKit } from "@/schemas/ApplicationFormKit";
import "@/schemas/Lottery";

interface UserPreferenceRule {
  formId: string;
  fieldName: string;
  baseWeight: number;
  valueMap: { value: string; weight: number }[];
}

interface LotteryConfigType {
  userPreferenceRules?: UserPreferenceRule[];
  [key: string]: unknown;
}

interface FormSection {
  formId?: string;
  data?: { [key: string]: unknown };
}

interface ApplicationFormKitType {
  _id: string;
  formData?: FormSection[];
  [key: string]: unknown;
}

interface ScoredUser {
  applicationId: string;
  score: number;
}

type UnitMatch = {
  unitId: string;
  score: number;
};

function getValueMapWeight(
  valueMap: { value: string; weight: number }[],
  value: string | number
) {
  const found = valueMap.find((v) => v.value === String(value));
  return found ? found.weight : 0;
}

function userPreferenceRulesParser(
  lotteryConfig: LotteryConfigType,
  applicationFormKits: ApplicationFormKitType[]
): ScoredUser[] {
  if (!lotteryConfig || !Array.isArray(applicationFormKits)) {
    throw new Error("Invalid input parameters");
  }

  const { userPreferenceRules = [] } = lotteryConfig;

  if (userPreferenceRules.length === 0) {
    logger.warn("No user preference rules defined for lottery");
    return applicationFormKits.map((app) => ({
      applicationId: app._id,
      score: 0,
    }));
  }

  return applicationFormKits.map((application) => {
    let totalScore = 0;

    userPreferenceRules.forEach((rule) => {
      const { formId, fieldName, baseWeight, valueMap } = rule;
      const formSection = application.formData?.find(
        (section) => section.formId?.toString() === formId.toString()
      );
      if (!formSection) {
        logger.warn(
          `No form section found for formId ${formId} in application ${application._id}`
        );
        return;
      }
      if (!formSection.data || !(fieldName in formSection.data)) {
        logger.warn(
          `Field ${fieldName} not found in formData for application ${application._id}`
        );
        return;
      }
      const fieldValue = formSection.data[fieldName];
      const mapping = valueMap?.find(
        (map) =>
          map.value === fieldValue ||
          (Array.isArray(fieldValue) && fieldValue.includes(map.value))
      );
      if (!mapping) {
        logger.warn(
          `No mapping found for value ${fieldValue} in rule valueMap for application ${application._id}`
        );
        return;
      }
      totalScore += baseWeight * mapping.weight;
    });

    return {
      applicationId: application._id,
      score: Math.round(totalScore * 100) / 100,
    };
  });
}
export class TriggerLotteryService {
  static async runLottery(lotteryConfigId: string) {
    try {
      // 1. Fetch and increment triggerCount atomically
      const config = await LotteryConfig.findByIdAndUpdate(
        lotteryConfigId,
        { $inc: { triggerCount: 1 } },
        { new: true }
      );
      if (!config) throw new Error("LotteryConfig not found");

      // 2. Fetch valid applications (status = "lottery_pool")
      const validApplications = await ApplicationFormKit.find({
        projectId: config.projectId,
        phaseId: config.phaseId,
        status: "lottery_pool",
      });
      if (validApplications.length === 0) {
        logger.warn(
          "No applications in lottery_pool state for this project and phase."
        );
        throw new Error(
          "No applications in lottery_pool state for this project and phase."
        );
      }

      // 3. Score users using the parser
      const scoredUsers = userPreferenceRulesParser(config, validApplications);

      // Sort scoredUsers by score descending
      const sortedUsers = scoredUsers.sort((a, b) => b.score - a.score);

      // 4. Fetch available units
      const availableUnits = await Unit.find({
        projectId: config.projectId,
        phaseId: config.phaseId,
        allocationState: "available",
      }).populate("unitTypeId");

      const availableUnitsCount = availableUnits.length;

      // Find the score at the cutoff
      if (sortedUsers.length === 0) {
        throw new Error("No users available for lottery");
      }
      const cutoffScore =
        availableUnitsCount > 0 && sortedUsers.length >= availableUnitsCount
          ? sortedUsers[availableUnitsCount - 1]?.score
          : null;

      // Find all users with the cutoff score
      const cutoffUsers = sortedUsers.filter((u) => u.score === cutoffScore);

      // If there are more users with the cutoff score than available winner slots, randomize
      let winners: ScoredUser[];
      if (cutoffScore !== null) {
        const aboveCutoff = sortedUsers.filter((u) => u.score > cutoffScore);
        const slotsLeft = availableUnitsCount - aboveCutoff.length;
        const shuffledCutoff = cutoffUsers.sort(() => Math.random() - 0.5);
        winners = [...aboveCutoff, ...shuffledCutoff.slice(0, slotsLeft)];
      } else {
        winners = sortedUsers.slice(0, availableUnitsCount);
      }

      const usedUnitIds = new Set<string>();
      const resultsToSave = [];
      let rank = 1;

      // 5. Run your lottery logic (matching, ranking, etc.)
      for (const user of winners) {
        const isWinner = rank <= availableUnitsCount;

        let assignedUnitId: string | undefined = undefined;

        if (isWinner) {
          let bestUnit: UnitMatch | null = null;

          for (const unit of availableUnits) {
            if (usedUnitIds.has(unit._id.toString())) continue;

            let unitScore = 0;

            for (const rule of config.unitPreference.rules) {
              let fieldValue;

              // Priority: check in Unit directly
              if (unit[rule.fieldName] !== undefined) {
                fieldValue = unit[rule.fieldName];
              }
              // Otherwise, try inside populated unitTypeId
              else if (
                unit.unitTypeId &&
                unit.unitTypeId[rule.fieldName] !== undefined
              ) {
                fieldValue = unit.unitTypeId[rule.fieldName];
              }

              if (fieldValue !== undefined) {
                unitScore += rule.baseWeight || 0;
                unitScore += getValueMapWeight(rule.valueMap, fieldValue);
              }
            }

            if (!bestUnit || unitScore > bestUnit.score) {
              bestUnit = { unitId: unit._id.toString(), score: unitScore };
            }
          }

          if (bestUnit) {
            assignedUnitId = bestUnit.unitId;
            usedUnitIds.add(assignedUnitId);
          }
        }

        const result = {
          applicationId: user.applicationId,
          lotteryConfigId: config._id.toString(),
          state: isWinner ? "Win" : "Loss",
          lotteryRank: rank,
          unitId: assignedUnitId,
          allocationState: "accept", // default state
          score: user.score,
          triggerNumber: config.triggerCount,
        };
        resultsToSave.push(result);
        rank++;
      }
      const winnerIds = new Set(winners.map((w) => w.applicationId));
      const losers = sortedUsers.filter(
        (user) => !winnerIds.has(user.applicationId)
      );

      for (const user of losers) {
        const result = {
          applicationId: user.applicationId,
          lotteryConfigId: config._id.toString(),
          state: "Loss",
          lotteryRank: rank,
          unitId: undefined,
          allocationState: "waitlist",
          score: user.score,
          triggerNumber: config.triggerCount,
        };
        resultsToSave.push(result);
        rank++;
      }

      // 6. Save results with triggerNumber = config.triggerCount
      const lotteryResultsToInsert = resultsToSave.map((result) => ({
        ...result,
        lotteryConfigId: config._id,
        triggerNumber: config.triggerCount,
      }));

      // Separate winners for bulk updates
      const lotteryWinners = resultsToSave.filter(
        (result) => result.state === "Win"
      );
      const applicationUpdates = lotteryWinners.map((result) => ({
        updateOne: {
          filter: { _id: result.applicationId },
          update: { $set: { status: "lottery_selected" } },
        },
      }));

      const unitUpdates = lotteryWinners
        .filter((result) => result.unitId)
        .map((result) => ({
          updateOne: {
            filter: { _id: result.unitId },
            update: { $set: { allocationState: "allotted" } },
          },
        }));

      // Perform bulk insert and updates
      // Insert lottery results
      await LotteryResult.insertMany(lotteryResultsToInsert);

      // Update applications in bulk
      if (applicationUpdates.length > 0) {
        await ApplicationFormKit.bulkWrite(applicationUpdates);
      }

      // Update units in bulk
      if (unitUpdates.length > 0) {
        await Unit.bulkWrite(unitUpdates);
      }

      // Filter to avoid duplicates in response
      const uniqueWinners = resultsToSave.filter((r) => r.state === "Win");
      const uniqueLosers = resultsToSave.filter((r) => r.state === "Loss");

      const finalResult = {
        totalApplicants: scoredUsers.length,
        availableUnitsCount,
        winners: uniqueWinners,
        waitlist: uniqueLosers,
      };
      return finalResult;
    } catch (error) {
      logger.error("Error running lottery:", error as Error);
      throw error;
    }
  }
}
