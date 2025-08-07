import { NextRequest } from "next/server";
import { ApplicationController } from "@/controllers/ApplicationController";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { routeWrapper } from "@/lib/routeWrapper";
import { ApplicationPaginationParams } from "@/types/Pagination";

// GET: Fetch applications for a project with filtering support
export const GET = routeWrapper<Promise<{ id: string }>>(
  async (req: NextRequest, context, reqId: string) => {
    try {
      // Check authentication
      const authResult = await checkAuth(req);
      if (authResult.status === "error") {
        logger.info("Unauthorized access attempt");
        return ApiResponse.unauthorized("Authentication required");
      }

      // Check admin role for listing applications
      if (!checkRoles(authResult.token, [Role.ADMIN])) {
        logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
        return ApiResponse.forbidden("Only ADMIN can list applications");
      }

      // Get projectId from context.params
      const { id: projectId } = await context.params;
      
      // Parse query parameters
      const { searchParams } = new URL(req.url);
      const paginationParams: ApplicationPaginationParams = {
        page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : 1,
        limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 20,
        sortBy: searchParams.get('sortBy') || 'createdAt',
        sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
        projectId: projectId,
        phaseId: searchParams.get('phaseId') || undefined,
        status: searchParams.get('status') || undefined,
        mode: searchParams.get('mode') || undefined,
      };

      logger.info(
        `Fetching applications for project ${projectId} with filters`,
        {
          reqId,
          paginationParams,
        }
      );

      const applications = await ApplicationController.listApplications(
        reqId,
        paginationParams
      );

      return ApiResponse.success(applications);
    } catch (error) {
      logger.error("Error fetching applications:", error as Error, { reqId });
      return ApiResponse.error((error as Error).message || "Failed to fetch applications");
    }
  }
);