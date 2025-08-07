// app/api/unit/inventory/route.ts
import { NextRequest } from "next/server";
import { UnitController } from "@/controllers/UnitController";
import { ApiResponse } from "@/lib/apiResponse";
import { logger } from "@/middlewares/logger";
import { getOffsetLimit } from "@/lib/pagination";
import { UnitTypeConfigController } from "@/controllers/UnitTypeConfigController";
import { routeWrapper } from "@/lib/routeWrapper";

// TODO: Add authorisation middleware to protect these routes
export const GET = routeWrapper<Promise<{ id: string, phaseId: string }>>(async (req: NextRequest, context, reqId: string) => {
  try {
    const url = new URL(req.url);
    // Get projectId and phaseId from context.params
    const { id: projectId, phaseId } = await context.params;
    // Extract query parameters
    const unitTypeId = url.searchParams.get("unitTypeId") || undefined;
    const sortBy = url.searchParams.get("sortBy") || "unitId";
    const order = url.searchParams.get("order") || "asc";
    // Use getOffsetLimit for pagination
    const { offset, limit } = getOffsetLimit(url.searchParams);
    // Check if this is an admin panel request
      const isAdminPanel = url.searchParams.get('isAdmin') === 'true';
    // Extract filters if provided
    let filters = {};
    const filtersParam = url.searchParams.get("filters");
    if (filtersParam) {
      try {
        filters = JSON.parse(filtersParam);
      } catch (e) {
        logger.error("Error parsing filters:", e as Error);
      }
    }

    // If projectId is not provided, return an error
    if (!projectId) {
      return ApiResponse.error("Project ID is required to fetch units inventory");
    }

    const result = await UnitController.getUnitsByProjectPhaseAndType(
      reqId,
      projectId,
      phaseId,
      isAdminPanel,
      unitTypeId,
      offset,
      limit,
      sortBy,
      order,
      filters
    );

    // Fetch unitType details if unitTypeId is provided
    let unitTypeDetails = null;
    if (unitTypeId) {
        const unitType = await UnitTypeConfigController.getUnitTypeById(reqId, unitTypeId);
        if (unitType) {
          unitTypeDetails = {
            label: unitType.label,
            bhk: unitType.bhk,
            studyRooms: unitType.studyRooms,
            carpetArea: unitType.carpetArea,
            builtUpArea: unitType.builtUpArea,
            saleableArea: unitType.saleableArea,
            toilets: unitType.toilets,
            floorPlan: unitType.floorPlan,
            isometricView: unitType.isometricView,
            associatedProperty: unitType.associatedProperty,
          };
        }
    }

    // Format the response to match the desired output
    const formattedResponse = {
      page: Math.floor(offset / limit) + 1,
      limit: limit,
      totalCount: result.totalCount,
      projectId,
      phaseId,
      unitTypeId,
      unitTypeDetails,
      units: result.units.map((unit) => ({
        _id: unit._id,
        unitId: unit.unitId,
        unitTypeId: unit.unitTypeId,
        tower: unit.tower,
        floor: unit.floor,
        apartmentNumber: unit.apartmentNumber,
        unitTags: unit.unitTags,
        price: unit.price,
        unitStatus: unit.unitStatus,
        allocationState: unit.allocationState,
      })),
    };

    return ApiResponse.success(formattedResponse);
  } catch (error) {
    logger.error("Error fetching units inventory:", error as Error, {
      reqId,
    });
    return ApiResponse.error((error as Error).message || "Failed to fetch units inventory");
  }
});
