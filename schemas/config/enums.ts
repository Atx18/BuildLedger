export const ProjectStatus = ["draft", "published", "completed"] as const;
export const UnitStatus = ["Active", "Hold", "Landowner", "Sold"] as const;
export type UnitStatus = (typeof UnitStatus)[number];

export const ToiletTypes = ["Large", "Mid", "Compact"] as const;
export type ToiletType = (typeof ToiletTypes)[number];

export const ParkingTypes = [
  "Two Wheeler Parking",
  "Four Wheeler Parking",
  "Four Wheeler Covered",
  "Basement Parking",
] as const;
export type ParkingType = (typeof ParkingTypes)[number];

export const ExtraChargeKeys = [
  "Advance Maintenance Charge",
  "DG Charges",
  "Documentation Charges",
  "Security Deposit",
  "Solaris Activity Centre & Infrastructure Charges",
  "Transformer/Cabling Allied Expenditure",
] as const;
export type ExtraChargeKey = (typeof ExtraChargeKeys)[number];

export const APPLICATION_STATUS_OPTIONS = [
  { 
    value: "draft", 
    label: "Draft",
    transitions: ["submitted_online_payment", "submitted_offline_payment"]
  },
  { 
    value: "submitted_online_payment", 
    label: "Submitted (Online Payment)",
    transitions: ["payment_success", "payment_failed"]
  },
  { 
    value: "submitted_offline_payment", 
    label: "Submitted (Offline Payment)",
    transitions: ["payment_success", "payment_failed"]
  },
  { 
    value: "payment_success", 
    label: "Payment Success",
    transitions: ["under_review"]
  },
  { 
    value: "payment_failed", 
    label: "Payment Failed",
    transitions: ["submitted_online_payment", "submitted_offline_payment"]
  },
  { 
    value: "under_review", 
    label: "Under Review",
    transitions: ["verified", "rejected_by_REC"]
  },
  { 
    value: "rejected_by_REC", 
    label: "Rejected by REC",
    transitions: ["refund_processing"]
  },
  { 
    value: "verified", 
    label: "Verified",
    transitions: ["bank_approved", "bank_rejected"]
  },
  { 
    value: "bank_approved", 
    label: "Bank Approved",
    transitions: ["preferential_check"]
  },
  { 
    value: "bank_rejected", 
    label: "Bank Rejected",
    transitions: ["alternative_offered"]
  },
  { 
    value: "alternative_offered", 
    label: "Alternative Offered",
    transitions: ["alternative_accepted", "refund_processing"]
  },
  { 
    value: "alternative_accepted", 
    label: "Alternative Accepted",
    transitions: ["preferential_check"]
  },
  { 
    value: "preferential_check", 
    label: "Preferential Check",
    transitions: ["manual_unit_allocation", "lottery_pool"]
  },
  { 
    value: "manual_unit_allocation", 
    label: "Manual Unit Allocation",
    transitions: ["finalization"]
  },
  { 
    value: "lottery_pool", 
    label: "Lottery Pool",
    transitions: ["lottery_selected", "lottery_not_selected"]
  },
  { 
    value: "lottery_selected", 
    label: "Lottery Selected",
    transitions: ["finalization"]
  },
  { 
    value: "lottery_not_selected", 
    label: "Lottery Not Selected",
    transitions: ["waitlisted", "refund_processing"]
  },
  { 
    value: "waitlisted", 
    label: "Waitlisted",
    transitions: ["lottery_pool", "refund_processing"]
  },
  { 
    value: "finalization", 
    label: "Finalization",
    transitions: ["hold_temp", "quit", "waitlisted"]
  },
  { 
    value: "hold_temp", 
    label: "Hold (Temp)",
    transitions: ["quit"]
  },
  { 
    value: "quit", 
    label: "Quit",
    transitions: []
  },
  { 
    value: "refund_processing", 
    label: "Refund Processing",
    transitions: ["refunded", "quit"]
  },
  { 
    value: "refunded", 
    label: "Refunded",
    transitions: ["quit"]
  },
] as const;

export const ApplicationState = APPLICATION_STATUS_OPTIONS.map(option => option.value);
export type ApplicationState = (typeof APPLICATION_STATUS_OPTIONS)[number]["value"];

// Generate validTransitions object from APPLICATION_STATUS_OPTIONS
export const getValidTransitions = (): Record<string, string[]> => {
  return APPLICATION_STATUS_OPTIONS.reduce((acc, option) => {
    acc[option.value] = [...option.transitions];
    return acc;
  }, {} as Record<string, string[]>);
};