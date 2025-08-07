// types/Project.ts
import mongoose from "mongoose";
export interface CreateProjectInput {
  projectId: string;
  name: string;
  location?: string;
  microLocation: string;
  projectImageUrl?: string;
  amenities: string[];
  currentPhase: string;
  dateOfCompletion: string;
  developerName: string;
  provisionalBookingAmount: number;
  startingPrice?: number;
  description: string;
  projectstatus: string;
  createdBy?: mongoose.Schema.Types.ObjectId; // User ID of the creator
  updatedBy?: mongoose.Schema.Types.ObjectId; // User ID of the last updater
}

export interface UpdateProjectInput {
  name?: string;
  location?: string;
  microLocation?: string;
  projectImageUrl?: string;
  amenities?: string[];
  currentPhase?: string;
  dateOfCompletion?: string | Date;
  developerName?: string;
  provisionalBookingAmount?: number;
  startingPrice?: number;
  description?: string;
  projectstatus?: string;
  updatedBy?: mongoose.Schema.Types.ObjectId; // User ID of the last updater
}

export interface RawProject {
  _id: string;
  projectId: string;
  projectImageUrl: string;
  name: string;
  location: string;
  microLocation: string;
  dateOfCompletion: string;
  provisionalBookingAmount: number;
  developerName: string;
  currentPhase?: string | { _id: string };
  amenities?: string[];
  startingPrice?: number;
}

export interface PropertyTypeItem {
  bhk: number;
  toilets: number;
  studyRooms: number;
  unitTypeIds: string[];
  unitTypeLabels: string[];
  saleableAreaRange: { min: number; max: number };
  builtUpAreaRange: { min: number; max: number };
  carpetAreaRange: { min: number; max: number };
  priceRange: { min: number; max: number };
}

export interface ProjectDetail {
  id: string;
  projectId: string;
  imageSrc: string;
  title: string;
  location: string;
  microLocation: string;
  completionDate: string;
  price: string;
  developer: string;
  currentPhase: string;
  amenities: string[];
  saleableMin: number;
  saleableMax: number;
  startingPrice: number; 
}

export interface Project {
  _id: string;
  projectId: string;
  name: string;
  location: string;
  microLocation: string;
  projectImageUrl: string;
  amenities: string[];
  currentPhase: string;
  dateOfCompletion: string;
  developerName: string;
  provisionalBookingAmount: number;
  description: string;
  startingPrice: number;
  __v: number;
}

export interface ProjectDetails {
  name: string;
  projectId: string;
  location: string;
  microLocation: string;
  description: string;
  isVisible?: boolean;
}
