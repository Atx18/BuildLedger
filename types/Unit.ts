// types/Unit.ts
import { UnitStatus } from "@/schemas/config/enums";
import mongoose from "mongoose";

/**
 * Interface representing a Unit document
 */
export interface IUnit {
  unitId: string;
  projectId: string;
  phaseId: string;
  unitTypeId?: string;
  tower: string;
  floor: number;
  apartmentNumber: string;
  unitTags: string[];
  price: number;
  gst: number;
  unitStatus: UnitStatus;
  gstPrice?: number;
  allocationState: "sold" | "allotted" | "available";
  allottedApplicationId?: mongoose.Schema.Types.ObjectId;
  createdBy?: mongoose.Schema.Types.ObjectId; // Reference to User
  updatedBy?: mongoose.Schema.Types.ObjectId; // Reference to User
}

/**
 * Type for creating a new Unit
 */
export type CreateUnitInput = IUnit;

/**
 * Type for updating an existing Unit
 * All properties are optional for updates
 */
export type UpdateUnitInput = Partial<IUnit>;

/**
 * Type for Unit query filters
 */
export interface UnitFilters {
  unitId?: string;
  projectId?: string;
  phaseId?: string;
  unitTypeId?: string;
  tower?: string;
  floor?: number;
  unitStatus?: UnitStatus;
  minPrice?: number;
  maxPrice?: number;
}

export interface Unit {
  _id: string; // MongoDB ObjectId
  unitId: string;
  tower: string;
  floor: number;
  apartmentNumber: string;
  unitTags: string[];
  price: number;
  unitStatus: string;
}
 export interface AvailableUnitsSectionProps {
  projectId: string;
  phaseId: string;
  unitTypeId: string;
  phaseLabel?: string;
}
