// utils/getApplicationStatusProgress.ts

import { APPLICATION_STATUS_OPTIONS, ApplicationState } from "@/schemas/config/enums";

const STATUS_ORDER = APPLICATION_STATUS_OPTIONS.map(option => option.value);

export function getApplicationStatusProgress(currentStatus: ApplicationState) {
  const index = STATUS_ORDER.indexOf(currentStatus);

  if (index === -1) {
    return {
      currentStep: currentStatus,
      stepIndex: -1,
      totalSteps: STATUS_ORDER.length,
      completedSteps: [],
      upcomingSteps: [],
      error: "Unknown status",
    };
  }

  return {
    currentStep: currentStatus,
    stepIndex: index,
    totalSteps: STATUS_ORDER.length,
    completedSteps: STATUS_ORDER.slice(0, index),
    upcomingSteps: STATUS_ORDER.slice(index + 1),
  };
}
