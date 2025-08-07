import mongoose from "mongoose";

export interface CreatePhase {
  name: string;
  description?: string;
  startDate?: Date;
  endDate?: Date;
  reraId?: string;
  lotteryStartDate?: Date;
  lotteryEndDate?: Date;
  totalUnits?: number;
  activeUnits?: number;
  isApplicationPaused?: boolean;
  createdBy?: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
}
export interface Phase {
  label: string;
  id: string;
  reraId: string;
  startDate: string;
  endDate: string;
  description?: string;
  totalUnits: number;
  activeUnits: number;
  isVisible?: boolean;
}
export type ApiPhase = {
  name: string;
  phaseId: string;
  reraId: string;
  lotteryStartDate: string;
  lotteryEndDate: string;
  description?: string;
  totalUnits: number;
  activeUnits: number;
  isVisible?: boolean;
};
