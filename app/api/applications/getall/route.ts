import { NextRequest } from "next/server";
import { ApplicationController } from "@/controllers/ApplicationController";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { routeWrapper } from "@/lib/routeWrapper";
import { ApplicationPaginationParams } from "@/types/Pagination";

export const GET = routeWrapper(
  async (request: NextRequest, context, reqId: string) => {
    const session = await checkAuth(request);
    if (session.status === "error") {
      logger.warn("Authentication failed", { reqId });
      return ApiResponse.unauthorized("Authentication required");
    }
    if (!checkRoles(session.token, [Role.ADMIN])) {
      logger.warn("Forbidden: insufficient role", { reqId });
      return ApiResponse.forbidden("Admin access required");
    }

    // Parse pagination and filter parameters from query params
    const { searchParams } = new URL(request.url);
    
    // Handle multiple status values
    const statusValues = searchParams.getAll("status");
    const brokerNameValues = searchParams.getAll("brokerName");
    
    const paginationParams: ApplicationPaginationParams = {
      page: searchParams.get("page")
        ? parseInt(searchParams.get("page")!)
        : undefined,
      limit: searchParams.get("limit")
        ? parseInt(searchParams.get("limit")!)
        : undefined,
      sortBy: searchParams.get("sortBy") || undefined,
      sortOrder: (searchParams.get("sortOrder") as "asc" | "desc") || undefined,
      unitId: searchParams.get("unitId") || undefined,
      projectId: searchParams.get("projectId") || undefined,
      phaseId: searchParams.get("phaseId") || undefined,
      generationBatchId: searchParams.get("generationBatchId") || undefined,
      status: statusValues.length > 0 ? (statusValues.length === 1 ? statusValues[0] : statusValues) : undefined,
      mode: searchParams.get("mode") || undefined,
      search: searchParams.get("search") || undefined,
      brokerName: brokerNameValues.length > 0 ? (brokerNameValues.length === 1 ? brokerNameValues[0] : brokerNameValues) : undefined,
    };

    try {
      // Check if this is an admin panel request
      const isAdminPanel = searchParams.get("isAdmin") === "true";
      
      const applications = await ApplicationController.listApplications(
        reqId,
        paginationParams,
        isAdminPanel
      );
      return ApiResponse.success(applications);
    } catch (error) {
      logger.error("Error fetching applications (admin)", error as Error, {
        reqId,
      });
      return ApiResponse.serverError("Failed to fetch applications");
    }
  }
);
