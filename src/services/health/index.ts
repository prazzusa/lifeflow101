import { Capacitor } from "@capacitor/core";
import {
  getDailySteps as getHealthKitDailySteps,
  isAvailable as isHealthKitAvailable,
  requestAuthorization as requestHealthKitAuthorization,
  HealthKitDailyStepsResponse,
} from "@/native/health/healthkit";

export interface HealthPermissionsResult {
  granted: boolean;
  supported: boolean;
  reason?: string;
}

export interface DailyStepsResult extends HealthKitDailyStepsResponse {
  supported: boolean;
}

const isIOS = () => Capacitor.getPlatform() === "ios";

export const requestPermissions = async (): Promise<HealthPermissionsResult> => {
  if (!isIOS()) {
    return { granted: false, supported: false, reason: "not_supported" };
  }

  const availability = await isHealthKitAvailable();
  if (!availability) {
    return { granted: false, supported: false, reason: "not_available" };
  }

  const authorization = await requestHealthKitAuthorization(["steps"], []);

  return { granted: authorization.granted, supported: true };
};

export const getDailySteps = async (
  startISO: string,
  endISO: string
): Promise<DailyStepsResult> => {
  if (!isIOS()) {
    return { supported: false, points: [] };
  }

  const availability = await isHealthKitAvailable();
  if (!availability) {
    return { supported: false, points: [] };
  }

  const response = await getHealthKitDailySteps(startISO, endISO);
  return { ...response, supported: true };
};
