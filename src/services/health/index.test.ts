import { beforeEach, describe, expect, it, vi } from "vitest";

const getPlatformMock = vi.fn();
const healthKitBridgeMock = {
  isAvailable: vi.fn(),
  requestAuthorization: vi.fn(),
  getDailySteps: vi.fn(),
};

vi.mock("@capacitor/core", () => ({
  Capacitor: {
    getPlatform: getPlatformMock,
  },
}));

vi.mock("@/native/health/healthkit", () => ({
  isAvailable: healthKitBridgeMock.isAvailable,
  requestAuthorization: healthKitBridgeMock.requestAuthorization,
  getDailySteps: healthKitBridgeMock.getDailySteps,
}));

import { getDailySteps, requestPermissions } from "./index";

describe("health service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns not supported on Android for permissions", async () => {
    getPlatformMock.mockReturnValue("android");

    const result = await requestPermissions();

    expect(result).toEqual({ granted: false, supported: false, reason: "not_supported" });
    expect(healthKitBridgeMock.isAvailable).not.toHaveBeenCalled();
  });

  it("returns not supported when HealthKit is unavailable", async () => {
    getPlatformMock.mockReturnValue("ios");
    healthKitBridgeMock.isAvailable.mockResolvedValue(false);

    const result = await requestPermissions();

    expect(result).toEqual({ granted: false, supported: false, reason: "not_available" });
  });

  it("requests HealthKit permissions on iOS", async () => {
    getPlatformMock.mockReturnValue("ios");
    healthKitBridgeMock.isAvailable.mockResolvedValue(true);
    healthKitBridgeMock.requestAuthorization.mockResolvedValue({ granted: true });

    const result = await requestPermissions();

    expect(result).toEqual({ granted: true, supported: true });
    expect(healthKitBridgeMock.requestAuthorization).toHaveBeenCalledWith(
      ["steps"],
      []
    );
  });

  it("returns empty steps on unsupported platform", async () => {
    getPlatformMock.mockReturnValue("android");

    const result = await getDailySteps("2025-01-01T00:00:00Z", "2025-01-02T00:00:00Z");

    expect(result).toEqual({ supported: false, points: [] });
  });

  it("returns steps on iOS when available", async () => {
    getPlatformMock.mockReturnValue("ios");
    healthKitBridgeMock.isAvailable.mockResolvedValue(true);
    healthKitBridgeMock.getDailySteps.mockResolvedValue({
      points: [{ dateISO: "2025-01-01T00:00:00Z", steps: 1234 }],
    });

    const result = await getDailySteps("2025-01-01T00:00:00Z", "2025-01-02T00:00:00Z");

    expect(result).toEqual({
      supported: true,
      points: [{ dateISO: "2025-01-01T00:00:00Z", steps: 1234 }],
    });
  });
});
