//app/api/project/[id]/phases/route.ts
import { NextRequest } from "next/server";
import { PhaseController } from "@/controllers/PhaseController";
import { CreatePhase } from "@/types/Phase";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { checkAuth, checkRoles } from "@/middlewares/auth";
import { Role } from "@/types/role";
import { routeWrapper } from "@/lib/routeWrapper";
import Project from "@/schemas/Project";
import mongoose from "mongoose";

// POST: Create a new phase for a specific project
export const POST = routeWrapper<Promise<{ id: string }>>(async (req: NextRequest, context, reqId: string) => {
  const { id: projectId } = await context.params;
  try {
    // Check authentication and role
    const authResult = await checkAuth(req);
    if (authResult.status === "error" || !checkRoles(authResult.token, [Role.ADMIN])) {
      logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
      return ApiResponse.forbidden("Only ADMIN can create phases");
    }
    // Parse the request body
    const data: CreatePhase = await req.json();
    data.createdBy = authResult.token?.id as mongoose.Types.ObjectId | undefined;
    // Generate a phase ID using project ID as prefix
    const phaseId = `PH${Math.floor(1000 + Math.random() * 9000)}${projectId}`;

    // Create the phase with association to the project
    const phase = await PhaseController.createPhase(reqId, {
      phaseId,
      projectId,
      data,
    });

    return ApiResponse.success(phase);
  } catch (error) {
    logger.error("Error creating phase:", error as Error);
    return ApiResponse.error((error as Error).message || "Failed to create phase");
  }
});

// PUT: Update a phase for a specific project
export const PUT = routeWrapper<Promise<{ id: string }>>(async (req: NextRequest, context, reqId: string) => {
  const { id: projectId } = await context.params;
  const url = new URL(req.url);
  const phaseId = url.searchParams.get("phaseId");
  try {
    // Check authentication and role
    const authResult = await checkAuth(req);
    if (authResult.status === "error" || !checkRoles(authResult.token, [Role.ADMIN])) {
      logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
      return ApiResponse.forbidden("Only ADMIN can update phases");
    }
    const data: Partial<CreatePhase> = await req.json();

    // Validate that phaseId is provided
    if (!phaseId) {
      return ApiResponse.error("Phase ID is required for update", 400);
    }

    // Validate that the phase belongs to the project
    const phase = await PhaseController.getPhaseById(reqId, phaseId);
    if (!phase) {
      return ApiResponse.error("Phase not found", 404);
    }
    // Validate that the project exists
    const project = await Project.findOne({ projectId });
    if (!project) {
      throw new Error(`Project with ID "${projectId}" not found.`);
    }
    if (String(phase.projectId._id) !== String(project._id)) {
      return ApiResponse.error("Phase does not belong to the specified project", 403);
    }
    data.updatedBy = authResult.token?.id as mongoose.Types.ObjectId | undefined;
    // Update the phase
    const updatedPhase = await PhaseController.updatePhase(reqId, phaseId, data);

    return ApiResponse.success(updatedPhase);
  } catch (error) {
    logger.error("Error updating phase:", error as Error);
    return ApiResponse.error((error as Error).message || "Failed to update phase", 500);
  }
});

// DELETE: Delete a phase for a specific project
export const DELETE = routeWrapper<Promise<{ id: string }>>(async (req: NextRequest, context, reqId: string) => {
  const { id: projectId } = await context.params;
  const url = new URL(req.url);
  const phaseId = url.searchParams.get("phaseId");
  const authResult = await checkAuth(req);
  try {
    // Check authentication and role
    if (authResult.status === "error" || !checkRoles(authResult.token, [Role.ADMIN])) {
      logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
      return ApiResponse.forbidden("Only ADMIN can delete phases");
    }
    if (!phaseId) {
      return ApiResponse.error("Phase ID is required for deletion", 400);
    }
    const project = await Project.findOne({ projectId });
    if (!project) {
      return ApiResponse.error("Project not found", 404);
    }
    // Validate that the phase belongs to the project
    const phase = await PhaseController.getPhaseById(reqId, phaseId);
    if (String(phase.projectId._id) !== String(project._id)) {
      return ApiResponse.error("Phase does not belong to the specified project", 403);
    }
    // Delete the phase
    const result = await PhaseController.deletePhase(reqId, phaseId);
    return ApiResponse.success({
      message: "Phase deleted successfully",
      result,
    });
  } catch (error) {
    logger.error("Error deleting phase:", error as Error);
    return ApiResponse.error((error as Error).message || "Failed to delete phase", 500);
  }
});

// GET: Get phase(s) for a specific project
export const GET = routeWrapper<Promise<{ id: string }>>(async (req: NextRequest, context, reqId: string) => {
  const { id: projectId } = await context.params;
  const url = new URL(req.url);
  const phaseId = url.searchParams.get("phaseId");
  try {
    // Check if this is an admin panel request
    const isAdminPanel = url.searchParams.get("isAdmin") === "true";

    // Get user role if authenticated (optional for public access)
      const authResult = await checkAuth(req);
      if (authResult.status === "error") {
        logger.info(`Unauthorized access attempt by user with role: ${authResult.token?.role}`);
        return ApiResponse.forbidden("Unauthorized");
      }
    // If phaseId is provided, fetch that specific phase
    if (phaseId) {
      // Get phase by ID (and validate it belongs to the project)
      const phase = await PhaseController.getPhaseById(reqId, phaseId);
      if (!phase) {
        return ApiResponse.error("Phase not found", 404);
      }
      const project = await Project.findOne({ projectId }); // projectId from params
      if (!project) {
        return ApiResponse.error("Project not found", 404);
      }
      return ApiResponse.success(phase);
    } else {
      // Get all phases for the project
      const phases = await PhaseController.getPhasesByProjectId(reqId, projectId, isAdminPanel);
      return ApiResponse.success(phases);
    }
  } catch (error) {
    logger.error("Error fetching phase(s):", error as Error);
    return ApiResponse.error((error as Error).message || "Failed to fetch phase(s)", 500);
  }
});
