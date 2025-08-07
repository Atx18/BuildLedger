// types/schema/UnitTypeConfig.ts

import { ParkingType, ToiletType } from "@/schemas/config/enums";
import mongoose from "mongoose";

/**
 * Interface representing a UnitType configuration
 */
export interface IUnitTypeConfig {
  unitTypeId: string;
  unitId: string; // Unique identifier for the unit type
  projectId: string; // Reference to the project
  phaseId: string; // Reference to the phase
  propertyPriceRange: number; // Price range for the unit type
  label: string;
  bhk: number;
  studyRooms?: number | null; // Optional, can be null if not applicable
  carpetArea: number;
  builtUpArea: number;
  saleableArea: number;
  toilets: ToiletType[];
  floorPlan: string; // URL or file reference
  isometricView: string; // URL or file reference
  associatedProperty?: ParkingType[];
  createdBy?: mongoose.Schema.Types.ObjectId; // reference to the user who created it
  updatedBy?: mongoose.Schema.Types.ObjectId; // reference to the user who last updated it
}

/**
 * Type for creating a new UnitTypeConfig
 */
export type CreateUnitTypeConfigInput = IUnitTypeConfig;

/**
 * Type for updating an existing UnitTypeConfig
 * All properties are optional for updates
 */
export type UpdateUnitTypeConfigInput = Partial<IUnitTypeConfig>;

/**
 * Type for UnitTypeConfig query filters
 */
export interface UnitTypeConfigFilters {
  unitTypeId?: string;
  label?: string;
  bhk?: number;
  minCarpetArea?: number;
  maxCarpetArea?: number;
  minBuiltUpArea?: number;
  maxBuiltUpArea?: number;
}
export interface UnitTypeDetails {
  label: string;
  bhk: number;
  studyRooms: number;
  carpetArea: number;
  builtUpArea: number;
  saleableArea: number;
  toilets: string[];
  floorPlan: string;
  isometricView: string;
  associatedProperty: string[];
}
export interface UnitTypeConfig {
  _id: string; // MongoDB ObjectId
  unitTypeId: string;
  label: string;
  floorPlan: string;
  isometricView: string;
  toilets: string[];
  amenities?: string[];
  carpetArea: number;
  builtUpArea: number;
  saleableArea: number;
  projectId: string;
  phaseId: string;
  bhk: number;
  studyRooms: number;
}
export interface UnitType {
  label: string;
  id: string;           // unitTypeId
  bhk: number;
  studyRooms: number;
  carpetArea: string;
  buildUpArea: string;
  saleableArea: string;
  toilets: string[];    // array of labels
  floorPlan?: string;
  isometricView?: string;
  isVisible?: boolean;
  largeToilet?: number;
  mediumToilet?: number;
  compactToilet?: number;
}
export interface UnitTypeDetail {
  _id: string;
  unitTypeId: string;
  label: string;
  bhk: number;
  studyRooms: number;
  carpetArea: number;
  builtUpArea: number;
  saleableArea: number;
  toilets: string[];
  floorPlan: string;
  isometricView: string;
  associatedProperty: string[];
  updatedAt?: string;
  updatedBy?: string;
}
export interface UnitDetail {
  unitId: string;
  phaseId: string;
  tower: string;
  floor: number;
  apartmentNumber: string;
  unitTags: string[];
  price: number;
  gst: number;
  gstPrice: number;
  unitStatus: "Active" | "In-Active" | string;
  unitTypeId: UnitTypeDetail | string | null;
  allocationState?: "sold" | "allotted" | "available" | "Preferred" | "hold";
  isVisible?: boolean;
}
export interface APIUnitType {
  label: string;
  unitTypeId: string;
  bhk: number;
  studyRooms: number;
  carpetArea: number;
  builtUpArea: number;
  saleableArea: number;
  toilets: string[];
  floorPlan: string;
  isometricView: string;
  isVisible?: boolean;
}