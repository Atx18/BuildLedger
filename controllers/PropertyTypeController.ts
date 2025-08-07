import { logger } from "@/middlewares/logger";
import { getPropertyTypesByPhase } from "../services/PropertyTypeService";

export async function getPropertyTypes(projectId: string, phaseId: string) {
  try {
    if (!projectId || !phaseId) {
      throw new Error("Both projectId and phaseId are required");
    }

    const rawPropertyTypes = await getPropertyTypesByPhase(projectId, phaseId);

    // Example business logic (add more if needed)
    return rawPropertyTypes.map((item) => ({
      bhk: item.bhk,
      toilets: item.toilets,
      studyRooms: item.studyRooms,
      unitTypeIds: item.unitTypeIdCollection,
      unitTypeLabels: item.unitTypeLabelCollection,
      saleableAreaRange: item.saleableAreaRange,
      builtUpAreaRange: item.builtUpAreaRange,
      carpetAreaRange: item.carpetAreaRange,
      priceRange: item.priceRange
    }));
  } catch (error) {
    logger.error("Failed to get property types", error as Error, { projectId, phaseId });
    throw new Error("Failed to get property types");
  }
}
