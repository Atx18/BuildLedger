import { NextRequest } from "next/server";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { FilterOptionsService } from "@/services/FilterOptionsService";
import mongoose from "mongoose";

interface FilterOptionsParams {
  projectId?: string;
  phaseId?: string;
}

export class FilterOptionsController {
  /**
   * Get filter options for applications (statuses and broker names)
   */
  static async getFilterOptions(request: NextRequest, reqId: string) {
    try {
      // Extract and validate query parameters
      const { searchParams } = new URL(request.url);
      const params: FilterOptionsParams = {
        projectId: searchParams.get("projectId") || undefined,
        phaseId: searchParams.get("phaseId") || undefined,
      };

      // Validate required parameters
      if (!params.projectId) {
        logger.warn("Missing required projectId parameter", { reqId });
        return ApiResponse.error("projectId is required", 400);
      }

      // Resolve project ID
      const projectId = await FilterOptionsService.resolveProjectId(params.projectId);
      if (!projectId) {
        logger.warn("Invalid or non-existent projectId", { reqId, projectId: params.projectId });
        return ApiResponse.error("Invalid projectId", 400);
      }

      // Resolve phase ID (optional)
      let phaseId: mongoose.Types.ObjectId | null = null;
      if (params.phaseId && params.phaseId !== "all") {
        phaseId = await FilterOptionsService.resolvePhaseId(params.phaseId);
        if (!phaseId) {
          logger.warn("Invalid or non-existent phaseId", { reqId, phaseId: params.phaseId });
          return ApiResponse.error("Invalid phaseId", 400);
        }
      }

      // Build query for service
      const query = {
        projectId,
        ...(phaseId && { phaseId }),
      };

      // Get filter options from service
      const filterOptions = await FilterOptionsService.getFilterOptions(query);

      logger.info("Retrieved filter options", { 
        reqId, 
        projectId: params.projectId,
        phaseId: params.phaseId,
        statusCount: filterOptions.statuses.length,
        brokerCount: filterOptions.brokerNames.length 
      });

      return ApiResponse.success(filterOptions);
    } catch (error) {
      logger.error("Error in FilterOptionsController.getFilterOptions", error as Error, { reqId });
      return ApiResponse.serverError("Failed to fetch filter options");
    }
  }
}