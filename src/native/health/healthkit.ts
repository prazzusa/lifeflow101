import { registerPlugin } from "@capacitor/core";

export interface HealthKitAuthorizationRequest {
  read: string[];
  write: string[];
}

export interface HealthKitAuthorizationResponse {
  granted: boolean;
}

export interface HealthKitDailyStepsRequest {
  startISO: string;
  endISO: string;
}

export interface HealthKitDailyStepsResponse {
  points: { dateISO: string; steps: number }[];
}

export interface HealthKitAvailabilityResponse {
  available: boolean;
}

export interface HealthKitBridgePlugin {
  isAvailable(): Promise<HealthKitAvailabilityResponse>;
  requestAuthorization(
    options: HealthKitAuthorizationRequest
  ): Promise<HealthKitAuthorizationResponse>;
  getDailySteps(options: HealthKitDailyStepsRequest): Promise<HealthKitDailyStepsResponse>;
}

export const HealthKitBridge = registerPlugin<HealthKitBridgePlugin>("HealthKitBridge");

export const isAvailable = async (): Promise<boolean> => {
  const response = await HealthKitBridge.isAvailable();
  return response.available;
};

export const requestAuthorization = async (
  read: string[],
  write: string[]
): Promise<HealthKitAuthorizationResponse> => {
  return HealthKitBridge.requestAuthorization({ read, write });
};

export const getDailySteps = async (
  startISO: string,
  endISO: string
): Promise<HealthKitDailyStepsResponse> => {
  return HealthKitBridge.getDailySteps({ startISO, endISO });
};
