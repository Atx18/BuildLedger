import { NextRequest } from "next/server";
import { ApplicationController } from "@/controllers/ApplicationController";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { routeWrapper } from "@/lib/routeWrapper";

export const POST = routeWrapper<Promise<{ applicationId: string }>>(
  async (
    request: NextRequest,
    context,
    reqId: string
  ) => {
    const { applicationId: rawId } = await context.params;
    const applicationId = rawId.trim();

    const session = await checkAuth(request);
    if (session.status === "error") {
      logger.warn("Authentication failed", { reqId });
      return ApiResponse.unauthorized();
    }

    if (!checkRoles(session.token, [Role.BUYER])) {
      logger.warn("Forbidden: insufficient role", { reqId });
      return ApiResponse.forbidden();
    }
    const userId = session.token?.id;
    try {
      const submitted = await ApplicationController.submitApplication(
        reqId,
        applicationId,
        String(userId)
      );
      return ApiResponse.success(submitted);
    } catch (error) {
      logger.error(
        `Error in POST /applications/${applicationId}/submit`,
        error as Error
      );
      if(error instanceof Error) {
        if (error.message && error.message.startsWith("Validation failed")) {
          return ApiResponse.error(error.message, 400);
        }
        if (error.message && error.message.startsWith("Cannot submit")) {
          return ApiResponse.error(error.message, 400);
        }
      }

      return ApiResponse.error("Failed to submit application");
    }
  }
);
