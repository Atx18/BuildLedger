import { logger } from "@/middlewares/logger";
import { LotteryConfig } from "@/schemas/Lottery";
import { LotteryResult } from "@/schemas/LotteryResult";
import { LotteryConfigInput } from "@/types/Lottery";
import { ProjectService } from "@/services/ProjectService";
import { PhaseService } from "@/services/PhaseService";
import { ApplicationService } from "./ApplicationService";
import Project from "@/schemas/Project";
import Phase from "@/schemas/Phase";
export class LotteryService {
  static async createLottery(input: LotteryConfigInput, user?: { id: string; role: string }) {
    try {
      // Check project exists
      const project = await ProjectService.getProjectById(input.projectId);
      if (!project) throw new Error("Project not found");
      // Check phase exists
      const phase = await PhaseService.getPhaseById(input.phaseId);
      if (!phase) throw new Error("Phase not found");
      // Check all formIds exist (unitPreference, userPreferenceRules)
      const formIds = new Set([
        input.unitPreference?.formId?.toString(),
        ...(input.userPreferenceRules || []).map(r => r.formId?.toString()),
      ].filter(Boolean));
      const formIdList = Array.from(formIds);
      const forms = await ApplicationService.getFormsByIds(formIdList);
      if (forms.length !== formIdList.length) {
        const foundIds = new Set(forms.map(f => f._id.toString()));
        const missing = formIdList.filter(id => !foundIds.has(id));
        throw new Error(`Form(s) not found: ${missing.join(", ")}`);
      }
      // Optionally, check units if needed (not in schema, but can be added)
      
      // Prepare audit trail entry
      const auditTrailEntry = {
        status: "created",
        timestamp: new Date(),
        actor: user ? {
          userId: user.id,
          role: user.role
        } : 'system',
        notes: input.auditTrail?.[0]?.notes || "Lottery configuration created"
      };

      // Create the lottery config with audit trail
      const lottery = await LotteryConfig.create({
        ...input,
        projectId: project._id,
        phaseId: phase._id,
        auditTrail: [auditTrailEntry]
      });
      return lottery;
    } catch (error) {
      logger.error("Error creating lottery:", error as Error);
      throw error;
    }
  }

  static async getAllLotteryConfigs(projectId: string, phaseId: string) {
    try {
      // Convert projectId and phaseId to ObjectId if needed
      let projectObjectId = projectId;
      let phaseObjectId = phaseId;
      if (!/^[a-fA-F0-9]{24}$/.test(projectId)) {
        const projectDoc = await Project.findOne({ projectId });
        if (!projectDoc) throw new Error(`Project with ID '${projectId}' not found`);
        projectObjectId = projectDoc._id;
      }
      if (!/^[a-fA-F0-9]{24}$/.test(phaseId)) {
        const phaseDoc = await Phase.findOne({ phaseId });
        if (!phaseDoc) throw new Error(`Phase with ID '${phaseId}' not found`);
        phaseObjectId = phaseDoc._id;
      }
      const configs = await LotteryConfig.find({ projectId: projectObjectId, phaseId: phaseObjectId })
        .select('_id auditTrail createdAt updatedAt');
      return configs;
    } catch (error) {
      logger.error("Error fetching all lottery configs:", error as Error);
      throw error;
    }
  }

  static async getLotteryConfigById(_id: string) {
    try {
      const config = await LotteryConfig.findById(_id);
      if (!config) throw new Error("LotteryConfig not found");
      return config;
    } catch (error) {
      logger.error("Error fetching lottery config by id:", error as Error);
      throw error;
    }
  }

  static async updateLotteryConfig(configId: string, updateData: Partial<LotteryConfigInput>, user?: { id: string; name?: string; email?: string; role: string }) {
    try {
      // Prepare audit trail entry for the update
      const auditTrailEntry = {
        status: "updated",
        timestamp: new Date(),
        actor: user ? {
          userId: user.id,
          name: user.name || user.email || 'Unknown User',
          role: user.role
        } : 'system',
        notes: updateData.auditTrail?.[0]?.notes || "Lottery configuration updated"
      };

      // Add the audit trail entry to the update data
      const updateWithAudit = {
        ...updateData,
        $push: { auditTrail: auditTrailEntry }
      };

      const updated = await LotteryConfig.findByIdAndUpdate(configId, updateWithAudit, { new: true });
      if (!updated) throw new Error("LotteryConfig not found");
      return updated;
    } catch (error) {
      logger.error("Error updating lottery config:", error as Error);
      throw error;
    }
  }

  static async getLotteryResultsByConfigId(configId: string) {
    try {
      const results = await LotteryResult.find({ lotteryConfigId: configId }).populate({
        path: 'unitId',
        select: 'apartmentNumber _id',
        strictPopulate: false
      });
      return results;
    } catch (error) {
      logger.error("Error fetching lottery results by configId:", error as Error);
      throw error;
    }
  }
}