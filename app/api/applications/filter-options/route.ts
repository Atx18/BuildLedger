import { NextRequest } from "next/server";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { routeWrapper } from "@/lib/routeWrapper";
import { FilterOptionsController } from "@/controllers/FilterOptionsController";

export const GET = routeWrapper(
  async (request: NextRequest, _context, reqId: string) => {
    // Auth validation
    const session = await checkAuth(request);
    if (session.status === "error") {
      logger.warn("Authentication failed", { reqId });
      return ApiResponse.unauthorized("Authentication required");
    }
    if (!checkRoles(session.token, [Role.ADMIN])) {
      logger.warn("Forbidden: insufficient role", { reqId });
      return ApiResponse.forbidden("Admin access required");
    }

    // Delegate business logic to controller
    return await FilterOptionsController.getFilterOptions(request, reqId);
  }
);