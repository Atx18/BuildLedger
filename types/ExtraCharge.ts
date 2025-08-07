export interface ExtraCharge {
  extraChargeId: string;
  extraChargeName: string;
  extraChargePrice: number;
}
export interface ExtraChargeInput {
  extraChargeId: string;
  extraChargeName: string;
  extraChargeInfo?: string;
  extraChargePrice: number;
  gst?: number; // GST percentage, default is 18%
  extraChargeGst?: number; // Price including GST
}
