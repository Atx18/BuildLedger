import clientPromise from "@/lib/mongodb";
import "@/lib/mongoose";
import Phase from "@/schemas/Phase";
import Project from "@/schemas/Project";
import { logger } from "@/middlewares/logger";
import { ApiResponse } from "@/lib/apiResponse";
import { CreatePhase } from "@/types/Phase";
import { Unit } from "@/schemas/Unit"; // adjust import if needed
import mongoose from "@/lib/mongoose";
export class PhaseService {
  static async createPhase({ phaseId, projectId, data }: { phaseId: string; projectId: string; data: CreatePhase }) {
    try {
      // Validate that the project exists
      const project = await Project.findOne({ projectId });
      if (!project) {
        throw new Error(`Project with ID "${projectId}" not found.`);
      }

      // Check if phase with the same name already exists in this project
      const existing = await Phase.findOne({
        name: data.name,
        projectId: project._id,
      });
      if (existing) {
        ApiResponse.error(`Phase with name "${data.name}" already exists in this project.`);
        throw new Error(`Phase with name "${data.name}" already exists in this project.`);
      }
      const newPhase = await Phase.create({
        phaseId,
        projectId: project._id,
        ...data,
      });

      // Add the phase to the project's phases array if it's not already there
      if (project.phases && !project.phases.includes(phaseId)) {
        project.phases.push(phaseId);
        await project.save();
      }

      return newPhase;
    } catch (error) {
      logger.error("Error creating phase:", error as Error);
      throw error;
    }
  }

  static async getPhaseById(phaseId: string) {
    try {
      const phase = await Phase.findOne({ phaseId }).populate("projectId");
      if (!phase) throw new Error(`Phase with ID "${phaseId}" not found.`);

      // Get unit counts
      const { totalUnits, activeUnits } = await getUnitCountsForPhase(phase._id);
      const project = await Project.findOne({ _id: phase.projectId._id });
      if (!phase.projectId._id.equals(project._id)) {
        return ApiResponse.error("Phase does not belong to the specified project", 403);
      }

      // Calculate min and max floor for units in this phase
      const floorStats = await Unit.aggregate([
        { $match: { phaseId: phase._id } },
        { $group: { _id: null, minFloor: { $min: "$floor" }, maxFloor: { $max: "$floor" } } }
      ]);
      const minFloor = floorStats[0]?.minFloor ?? null;
      const maxFloor = floorStats[0]?.maxFloor ?? null;

      // Return phase with computed fields
      return {
        ...phase.toObject(),
        totalUnits,
        activeUnits,
        minFloor,
        maxFloor,
      };
    } catch (error) {
      logger.error("Error fetching phase:", error as Error);
      throw error;
    }
  }

  static async getPhasesByProjectId(projectId: string, isAdminPanel: boolean = false) {
    try {
      const project = await Project.findOne({ projectId });
      
      // Build query based on admin panel context
      const query: { projectId: string; isVisible?: { $ne: boolean } } = { projectId: project._id };
      if (!isAdminPanel) {
        query.isVisible = { $ne: false }; // Hide soft deleted items from public sections
      }
      
      const phases = await Phase.find(query);
      // For each phase, add unit counts and min/max floor
      const phasesWithCounts = await Promise.all(
        phases.map(async (phase) => {
          const { totalUnits, activeUnits } = await getUnitCountsForPhase(phase._id);
          // Calculate min and max floor for units in this phase
          const floorStats = await Unit.aggregate([
            { $match: { phaseId: phase._id } },
            { $group: { _id: null, minFloor: { $min: "$floor" }, maxFloor: { $max: "$floor" } } }
          ]);
          const minFloor = floorStats[0]?.minFloor ?? null;
          const maxFloor = floorStats[0]?.maxFloor ?? null;
          return {
            ...phase.toObject(),
            totalUnits,
            activeUnits,
            minFloor,
            maxFloor,
          };
        })
      );
      return phasesWithCounts;
    } catch (error) {
      logger.error("Error fetching phases by project ID:", error as Error);
      throw error;
    }
  }

  static async updatePhase(phaseId: string, updateData: Partial<CreatePhase>) {
    try {
      const phase = await Phase.findOneAndUpdate({ phaseId }, updateData, {
        new: true,
      });

      if (!phase) {
        throw new Error(`Phase with ID "${phaseId}" not found.`);
      }

      return phase;
    } catch (error) {
      logger.error("Error updating phase:", error as Error);
      throw error;
    }
  }

  static async softDeletePhase(phaseId: string, updatedBy?: string) {
    try {
      const phase = await Phase.findOneAndUpdate(
        { phaseId }, 
        { 
          isVisible: false,
          updatedBy: updatedBy,
          updatedAt: new Date()
        }, 
        { new: true }
      );

      if (!phase) {
        throw new Error(`Phase with ID "${phaseId}" not found.`);
      }

      return phase;
    } catch (error) {
      logger.error("Error soft deleting phase:", error as Error);
      throw error;
    }
  }

  static async recoverPhase(phaseId: string, updatedBy?: string) {
    try {
      const phase = await Phase.findOneAndUpdate(
        { phaseId }, 
        { 
          isVisible: true,
          updatedBy: updatedBy,
          updatedAt: new Date()
        }, 
        { new: true }
      );

      if (!phase) {
        throw new Error(`Phase with ID "${phaseId}" not found.`);
      }

      return phase;
    } catch (error) {
      logger.error("Error recovering phase:", error as Error);
      throw error;
    }
  }

  static async deletePhase(phaseId: string) {
    try {
      const phase = await Phase.findOne({ phaseId });
      if (!phase) {
        throw new Error(`Phase with ID "${phaseId}" not found.`);
      }

      // Remove the phase from the project's phases array
      await Project.updateOne({ projectId: phase.projectId }, { $pull: { phases: phaseId } });

      await Phase.deleteOne({ phaseId });

      return { success: true };
    } catch (error) {
      logger.error("Error deleting phase:", error as Error);
      throw error;
    }
  }
}

async function getUnitCountsForPhase(phaseId: mongoose.Types.ObjectId) {
  const totalUnits = await Unit.countDocuments({ phaseId });
  const activeUnits = await Unit.countDocuments({ phaseId, unitStatus: "Active" });
  return { totalUnits, activeUnits };
}

export async function getPhasesByProjectId(projectId: string) {
  try {
    const client = await clientPromise;
    const db = client.db();

    const phases = await db
      .collection("phases")
      .find({ projectId })
      .project({
        _id: 0,
        phaseId: 1,
        name: 1,
        startDate: 1,
        endDate: 1,
      })
      .toArray();

    return phases;
  } catch (error) {
    logger.error("Error fetching phases by project ID:", error as Error);
    throw new Error("Failed to fetch phases by project ID");
  }
}
