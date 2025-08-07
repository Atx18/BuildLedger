import { UserController } from "@/controllers/UserController";
import { ApiResponse } from "@/lib/apiResponse";
import { getOffsetLimit } from "@/lib/pagination";
import { routeWrapper } from "@/lib/routeWrapper";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { logger } from "@/middlewares/logger";
import { NextRequest } from "next/server";

export const GET = routeWrapper(async (request: NextRequest, context, reqId: string) => {
  try {
    // check authentication
    const authResult = await checkAuth(request);
    if (authResult.status === "error") {
      logger.warn("Authentication failed", { reqId });
      return ApiResponse.unauthorized();
    }
    // check roles
    if (!checkRoles(authResult.token, ["ADMIN"])) {
      logger.warn("Unauthorized access attempt", { reqId });
      return ApiResponse.forbidden();
    }

    // check if user is authenticated
    const { offset, limit } = getOffsetLimit(request.nextUrl.searchParams);
    const users = await UserController.getUsers(reqId, { offset, limit });
    if (!users) {
      return ApiResponse.notFound("No users found");
    }
    return ApiResponse.success(users);
  } catch (error) {
    logger.error("Error fetching users", error as Error, { reqId });
    // Ensure a response is always returned
    return ApiResponse.serverError("An unexpected error occurred");
  }
});
