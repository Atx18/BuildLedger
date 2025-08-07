import { NextRequest } from "next/server";
import { PropertyTypeController } from "@/controllers";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { routeWrapper } from "@/lib/routeWrapper";

export const GET = routeWrapper<Promise<{ id: string }>>(
  async (request: NextRequest, context, reqId: string) => {
    try {
      const { id: projectId } = await context.params!;
      logger.info(`Processing GET for project ID: ${projectId}`, { reqId });
      const phaseId = request.nextUrl.searchParams.get("phaseId");

      if (!projectId || !phaseId) {
        return ApiResponse.error("Missing projectId or phaseId", 400);
      }

      const propertyTypeSummary = await PropertyTypeController.getPropertyTypes(
        projectId,
        phaseId
      );

      return ApiResponse.success({
        projectId,
        phaseId,
        propertyTypeSummary,
      });
    } catch (error) {
      logger.error("Error fetching property types:", error as Error);
      return ApiResponse.error("Internal Server Error", 500);
    }
  }
);
