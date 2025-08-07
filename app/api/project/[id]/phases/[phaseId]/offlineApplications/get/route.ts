import { NextRequest } from "next/server";
import { ApplicationController } from "@/controllers/ApplicationController";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { routeWrapper } from "@/lib/routeWrapper";

export const GET = routeWrapper(
  async (req: NextRequest, context: { params: Promise<{ id: string; phaseId: string }> }, reqId: string) => {
    try {
      const session = await checkAuth(req);
      if (
        session.status === "error" ||
        !checkRoles(session.token, [Role.ADMIN])
      ) {
        logger.info(`Unauthorized generationBatchId list attempt`, { reqId });
        return ApiResponse.forbidden("Only ADMIN can view batch IDs");
      }
      
      // Extract projectId and phaseId from the URL
      const params = await context.params;
      const projectId = params.id;
      const phaseId = params.phaseId;
      
      if (!projectId || !phaseId) {
        logger.warn("Missing projectId or phaseId", { reqId, projectId, phaseId });
        return ApiResponse.error("Project ID and Phase ID are required", 400);
      }
      
      const generationBatchIds =
        await ApplicationController.listUniquegenerationBatchIdsByProjectAndPhase(
          projectId,
          phaseId,
          reqId
        );
      return ApiResponse.success(generationBatchIds);
    } catch (error) {
      logger.error("Error listing unique batch IDs:", error as Error, { reqId });
      return ApiResponse.error(
        (error as Error).message || "Failed to list unique batch IDs"
      );
    }
  }
);
