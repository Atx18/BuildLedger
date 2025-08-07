import { NextRequest } from "next/server";
import { ApplicationController } from "@/controllers/ApplicationController";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { routeWrapper } from "@/lib/routeWrapper";

export const POST = routeWrapper<Promise<{ id: string; phaseId: string }>>(
  async (req: NextRequest, context, reqId: string) => {
    const { id: projectId, phaseId } = await context.params;
    try {
      const session = await checkAuth(req);
      if (
        session.status === "error" ||
        !checkRoles(session.token, [Role.ADMIN]) ||
        !session.token?.id
      ) {
        logger.info(`Unauthorized offline applications generation attempt`, {
          reqId,
        });
        return ApiResponse.forbidden(
          "Only ADMIN can generate offline applications"
        );
      }

      const body = await req.json();
      const count = body.count;
      const brokerDetails = body.broker || {};

      // Call controller/service to handle DB logic
      const result = await ApplicationController.generateOfflineApplications(
        reqId,
        {
          projectId,
          phaseId,
          count,
          brokerDetails,
          createdBy: session.token.id,
        }
      );
      return ApiResponse.success(result);
    } catch (error) {
      logger.error("Error generating offline applications:", error as Error, {
        reqId,
      });
      return ApiResponse.error(
        (error as Error).message || "Failed to generate offline applications"
      );
    }
  }
);

export const GET = routeWrapper<Promise<{ id: string; phaseId: string }>>(
  async (req: NextRequest, context, reqId: string) => {
    const { id: projectId, phaseId } = await context.params;
    const generationBatchId = req.nextUrl.searchParams.get("generationBatchId");
    try {
      // Auth: Only ADMIN can view generated offline applications
      const session = await checkAuth(req);
      if (
        session.status === "error" ||
        !checkRoles(session.token, [Role.ADMIN])
      ) {
        logger.info(`Unauthorized offline applications fetch attempt`, {
          reqId,
        });
        return ApiResponse.forbidden(
          "Only ADMIN can view generated offline applications"
        );
      }
      if (!generationBatchId) {
        return ApiResponse.error("generationBatchId is required");
      }
      // Call controller/service to handle DB logic
      const result =
        await ApplicationController.getGeneratedOfflineApplications(reqId, {
          projectId,
          phaseId,
          generationBatchId,
        });
      return ApiResponse.success(result);
    } catch (error) {
      logger.error(
        "Error fetching generated offline applications:",
        error as Error,
        { reqId }
      );
      return ApiResponse.error(
        (error as Error).message ||
          "Failed to fetch generated offline applications"
      );
    }
  }
);
