import { NextRequest } from "next/server";
import { ApplicationController } from "@/controllers/ApplicationController";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { checkAuth } from "@/middlewares/auth";
import { routeWrapper } from "@/lib/routeWrapper";
import { UpdateApplicationInput } from "@/types/ApplicationKit";
import mongoose from "mongoose";
import { ApplicationFormKit } from "@/schemas/ApplicationFormKit";

interface AuditTrailEntry {
  status: string;
  timestamp: Date;
  actor: {
    userId: string;
    name?: string;
    role?: string;
  };
  notes?: string;
}

export const PUT = routeWrapper<Promise<{ applicationId: string }>>(
  async (request: NextRequest, context, reqId: string) => {
    const { applicationId: rawId } = await context.params;
    const applicationId = rawId.trim();

    const session = await checkAuth(request);
    if (session.status === "error") {
      logger.warn("Authentication failed", { reqId });
      return ApiResponse.unauthorized();
    }

    try {
      const data: UpdateApplicationInput = await request.json();

      if (!session.token?.id) {
        throw new Error("User ID not found in token");
      }

      const userId = session.token.id;
      const userName = session.token.name || null;
      const userRole = (session.token.role || "admin").toLowerCase();

      // Fetch the application first
      const application = await ApplicationFormKit.findById(applicationId);
      if (!application) {
        return ApiResponse.notFound("Application not found");
      }

      // Fix any existing audit trail entries with invalid roles
      application.auditTrail.forEach((entry: AuditTrailEntry) => {
        if (entry.actor.role && typeof entry.actor.role === 'string') {
          entry.actor.role = entry.actor.role.toLowerCase();
        }
      });

      // Set actor for audit trail tracking
      application.setActor({
        userId,
        name: userName,
        role: userRole as "admin" | "buyer" | "system",
        notes: data.notes || `Status updated to ${data.status}`,
      });

      // Apply update data
      application.set(data);
      
      // Set the updatedBy field manually since it's required
      application.updatedBy = new mongoose.Types.ObjectId(userId);

      // Save and trigger auditTrail logic in pre-save hook
      await application.save();

      return ApiResponse.success({ applicationId: application._id.toString() });
    } catch (error) {
      logger.error(`Error in PUT /applications/${applicationId}`, error as Error, { reqId });

      if (error instanceof Error) {
        // Handle specific validation errors
        if (error.message.startsWith("Cannot update")) {
          return ApiResponse.error(error.message, 400);
        }
        if (error.message.includes("Invalid status transition")) {
          return ApiResponse.error(error.message, 400);
        }
        if (error.message.includes("is not a valid enum value")) {
          return ApiResponse.error("Invalid status value", 400);
        }
        if (error.message.includes("User ID not found")) {
          return ApiResponse.error("User ID not found in token", 400);
        }
        
        // Return the actual error message for debugging
        return ApiResponse.error(`Failed to update application: ${error.message}`, 500);
      }

      return ApiResponse.error("Failed to update application", 500);
    }
  }
);


export const GET = routeWrapper<Promise<{ applicationId: string }>>(
  async (request: NextRequest, context, reqId: string) => {
    const { applicationId: rawId } = await context.params;
    const applicationId = rawId.trim();

    const session = await checkAuth(request);
    if (session.status === "error") {
      logger.warn("Authentication failed", { reqId });
      return ApiResponse.unauthorized();
    }

    try {
      const application = await ApplicationController.getByApplicationId(reqId, applicationId);
      if (!application) {
        return ApiResponse.notFound("Application not found");
      }
      return ApiResponse.success(application);
    } catch (error: unknown) {
      logger.error(`Error in GET /applications/${applicationId}`, error as Error);
      return ApiResponse.error("Failed to fetch application");
    }
  }
);


