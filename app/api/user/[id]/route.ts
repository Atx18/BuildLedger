import { ApiResponse } from "@/lib/apiResponse";
import { NextRequest } from "next/server";
import { UserController } from "@/controllers/UserController";
import { logger } from "@/middlewares/logger";
import { routeWrapper } from "@/lib/routeWrapper";
import { checkAuth, checkOwnership } from "@/middlewares/auth";

export const GET = routeWrapper<Promise<{ id: string }>>(
  async (request: NextRequest, context, reqId: string) => {
    const { id } = await context.params!;
    logger.info(`Processing GET for user ID: ${id}`, { reqId });

    const session = await checkAuth(request);
    if (session.status === "error") {
      logger.warn("Authentication failed", { reqId });
      return ApiResponse.unauthorized();
    }
    if (!checkOwnership(session.token, id)) {
      logger.warn("Unauthorized access attempt", { reqId });
      return ApiResponse.forbidden();
    }

    if (!id) {
      return ApiResponse.error("User ID is required", 400);
    }

    try {
      const user = await UserController.getUserById(reqId, id);
      if (!user) {
        return ApiResponse.notFound("User not found");
      }
      return ApiResponse.success(user);
    } catch (error) {
      logger.error("Error fetching user", error as Error, { reqId });
      return ApiResponse.serverError("Internal Server Error");
    }
  }
);



//api to update name,phone and profileImage
export const PUT = routeWrapper<Promise<{ id: string }>>(
  async (request: NextRequest, context, reqId: string) => {
    const { id } =await  context.params!;
    logger.info(`Processing PUT for user ID: ${id}`, { reqId });

    const session = await checkAuth(request);
    if (session.status === "error") {
      logger.warn("Authentication failed", { reqId });
      return ApiResponse.unauthorized();
    }
    if (!checkOwnership(session.token, id)) {
      logger.warn("Unauthorized access attempt", { reqId });
      return ApiResponse.forbidden();
    }

    let body: Partial<{ name: string; phone: string; profileImage: string }>;
    try {
      body = await request.json();
    } catch {
      return ApiResponse.error("Invalid JSON body", 400);
    }

    try {
      const updatedUser = await UserController.updateUser(reqId, id, body);
      return ApiResponse.success(updatedUser);
    } catch (error) {
      logger.error("Error updating user", error as Error, { reqId });
      return ApiResponse.serverError("Internal Server Error");
    }
  }
);
