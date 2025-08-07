import "@/lib/mongoose";
import { logger } from "@/middlewares/logger";
import Phase from "@/schemas/Phase";
import Project from "@/schemas/Project";
import { Unit } from "@/schemas/Unit";
import mongoose from "mongoose";

export async function getPropertyTypesByPhase(projectId: string, phaseId: string) {
  try {
    // 1. Lookup Project _id from projectId code
    const projectDoc = await Project.findOne({ projectId });
    if (!projectDoc) throw new Error(`Project with code "${projectId}" not found`);
    const projectObjectId = projectDoc._id;

    // 2. Lookup Phase _id from phaseId code
    const phaseDoc = await Phase.findOne({ phaseId });
    if (!phaseDoc) throw new Error(`Phase with code "${phaseId}" not found`);
    const phaseObjectId = phaseDoc._id;
    // 3. Use ObjectIds in the pipeline
    const pipeline = [
      { $match: { projectId: projectObjectId, phaseId: phaseObjectId } },
      {
        $lookup: {
          from: "unittypeconfigs",
          localField: "unitTypeId",
          foreignField: "_id",
          as: "unitType",
        },
      },
      { $unwind: "$unitType" },
      {
        $group: {
          _id: {
            bhk: "$unitType.bhk",
            toilets: {
              $cond: {
                if: { $isArray: "$unitType.toilets" },
                then: { $size: "$unitType.toilets" },
                else: 0,
              },
            },
            studyRooms: { $ifNull: ["$unitType.studyRooms", 0] },
          },
          unitTypeIdCollection: { $addToSet: "$unitType.unitTypeId" },
          unitTypeLabelCollection: { $addToSet: "$unitType.label" },
          saleableAreas: { $addToSet: "$unitType.saleableArea" },
          builtUpAreas: { $addToSet: "$unitType.builtUpArea" },
          carpetAreas: { $addToSet: "$unitType.carpetArea" },
          prices: { $addToSet: "$price" },
        },
      },
      {
        $project: {
          bhk: "$_id.bhk",
          toilets: "$_id.toilets",
          studyRooms: "$_id.studyRooms",
          unitTypeIdCollection: 1,
          unitTypeLabelCollection: 1,
          saleableAreaRange: {
            min: { $min: "$saleableAreas" },
            max: { $max: "$saleableAreas" },
          },
          builtUpAreaRange: {
            min: { $min: "$builtUpAreas" },
            max: { $max: "$builtUpAreas" },
          },
          carpetAreaRange: {
            min: { $min: "$carpetAreas" },
            max: { $max: "$carpetAreas" },
          },
          priceRange: {
            min: { $min: "$prices" },
            max: { $max: "$prices" },
          },
        },
      },
      { $sort: { bhk: 1, toilets: 1 } },
    ] as mongoose.PipelineStage[];

    const result = await Unit.aggregate(pipeline);
    return result;
  } catch (error) {
    logger.error("Failed to fetch property types by phase:", error as Error, {
      projectId,
      phaseId,
    });
    throw new Error("Failed to fetch property types by phase");
  }
}
