import { NextRequest } from "next/server";
import { ApplicationController } from "@/controllers/ApplicationController";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { routeWrapper } from "@/lib/routeWrapper";
import {
  CreateApplicationInput,
  UpdateApplicationInput,
} from "@/types/ApplicationKit";
import { ApplicationPaginationParams } from "@/types/Pagination";
import { ApplicationState } from "@/schemas/config/enums";
import mongoose from "mongoose";

export const POST = routeWrapper(
  async (request: NextRequest, context, reqId: string) => {
    // ✓ Auth check
    const session = await checkAuth(request);
    if (session.status === "error") {
      logger.warn("Authentication failed", { reqId });
      return ApiResponse.unauthorized();
    }

    // ✓ Role check
    if (!checkRoles(session.token, [Role.BUYER])) {
      logger.warn("Forbidden: insufficient role", { reqId });
      return ApiResponse.forbidden();
    }

    try {
      //  Get user ID
      const userId = session.token?.id;
      if (!userId) {
        throw new Error("User ID not found in token.");
      }

      //  Parse body as CreateApplicationInput
      const body: CreateApplicationInput = await request.json();
      body.createdBy = userId as unknown as mongoose.Types.ObjectId;
      logger.info(`Incoming applicationId: ${body.applicationId}`, { reqId });

      let result;

      // ✅ Check if should update (draft resubmit) or create
      if (body.applicationId) {
        const updatePayload: UpdateApplicationInput = {
          ...body,
          status: body.status as ApplicationState,
          updatedBy: new mongoose.Types.ObjectId(userId),
        };

        logger.info(`Updating application with ID ${body.applicationId}`, {
          reqId,
        });

        result = await ApplicationController.updateApplication(
          reqId,
          body.applicationId,
          updatePayload,
          userId,
          session.token?.role || Role.BUYER
        );
      } else {
        logger.info(`Creating new application`, { reqId });
        result = await ApplicationController.createApplication(reqId, body);
      }

      return ApiResponse.success(result);
    } catch (error) {
      logger.error("Error in POST /applications", error as Error, { reqId });

      const message =
        error instanceof Error && error.message
          ? error.message
          : "Unknown error";

      return ApiResponse.error(message, 400);
    }
  }
);

export const GET = routeWrapper(
  async (request: NextRequest, context, reqId: string) => {
    const session = await checkAuth(request);
    if (session.status === "error") {
      logger.warn("Authentication failed", { reqId });
      return ApiResponse.unauthorized("Authentication required");
    }

    const userId = session.token?.id;
    if (!userId) {
      logger.warn("No userId found in token", { reqId });
      return ApiResponse.unauthorized("User ID not found in token");
    }

    try {
      // Parse pagination parameters from query string
      const { searchParams } = new URL(request.url);
      const paginationParams: ApplicationPaginationParams = {
        page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : undefined,
        limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
        sortBy: searchParams.get('sortBy') || undefined,
        sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || undefined,
        status: searchParams.get('status') || undefined,
        mode: searchParams.get('mode') || undefined,
      };

      const applications = await ApplicationController.getApplicationsByUser(
        reqId,
        String(userId),
        paginationParams
      );
      return ApiResponse.success(applications);
    } catch (error) {
      logger.error("Error in GET /applications", error as Error);
      return ApiResponse.error("Failed to fetch applications");
    }
  }
);
