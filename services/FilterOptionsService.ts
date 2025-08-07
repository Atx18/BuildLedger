import { ApplicationFormKit } from "@/schemas/ApplicationFormKit";
import mongoose from "mongoose";
import "@/schemas/Project";
import "@/schemas/Phase";

interface FilterOptionsQuery {
  projectId?: mongoose.Types.ObjectId;
  phaseId?: mongoose.Types.ObjectId;
}

interface FilterOptionsResult {
  statuses: string[];
  brokerNames: string[];
}

export class FilterOptionsService {
  /**
   * Get distinct statuses and broker names for filtering applications
   */
  static async getFilterOptions(query: FilterOptionsQuery): Promise<FilterOptionsResult> {
    // Build base query for filtering
    const baseQuery: Record<string, unknown> = {};
    
    if (query.projectId) {
      baseQuery.projectId = query.projectId;
    }
    
    if (query.phaseId) {
      baseQuery.phaseId = query.phaseId;
    }

    // Get distinct statuses using the baseQuery
    const statuses = await ApplicationFormKit.distinct("status", baseQuery);
    
    // Get distinct broker names
    const simpleQuery: Record<string, unknown> = {};
    if (baseQuery.projectId) simpleQuery.projectId = baseQuery.projectId;
    if (baseQuery.phaseId) simpleQuery.phaseId = baseQuery.phaseId;
    
    const applicationsWithBrokers = await ApplicationFormKit.find(simpleQuery)
      .where("broker.name").exists(true).ne(null).ne("")
      .select("broker.name")
      .lean();
      
    const brokerNames = [...new Set(
      applicationsWithBrokers
        .map(app => app.broker?.name)
        .filter(Boolean)
    )].sort();

    return {
      statuses: statuses.filter(Boolean).sort(),
      brokerNames: brokerNames.filter(Boolean).sort(),
    };
  }

  /**
   * Resolve project ID from string identifier
   */
  static async resolveProjectId(projectId: string): Promise<mongoose.Types.ObjectId | null> {
    const isValidObjectId = (id: string) => /^[a-fA-F0-9]{24}$/.test(id);
    
    if (isValidObjectId(projectId)) {
      return new mongoose.Types.ObjectId(projectId);
    } else {
      const Project = mongoose.model("Project");
      const projectDoc = await Project.findOne({ projectId: projectId });
      return projectDoc ? projectDoc._id : null;
    }
  }

  /**
   * Resolve phase ID from string identifier
   */
  static async resolvePhaseId(phaseId: string): Promise<mongoose.Types.ObjectId | null> {
    if (phaseId === "all") return null;
    
    const isValidObjectId = (id: string) => /^[a-fA-F0-9]{24}$/.test(id);
    
    if (isValidObjectId(phaseId)) {
      return new mongoose.Types.ObjectId(phaseId);
    } else {
      const Phase = mongoose.model("Phase");
      const phaseDoc = await Phase.findOne({ phaseId: phaseId });
      return phaseDoc ? phaseDoc._id : null;
    }
  }
}