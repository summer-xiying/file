import { describe, expect, it } from "vitest";

import { computeZoomDetailProfile, formatZoomLabel } from "@/utils/fractalDynamics";

describe("computeZoomDetailProfile", () => {
  it("increases iteration and distortion as zoom grows", () => {
    const near = computeZoomDetailProfile(1.2, 120, 0.05);
    const deep = computeZoomDetailProfile(5000, 120, 0.05);

    expect(deep.iterations).toBeGreaterThan(near.iterations);
    expect(deep.distortion).toBeGreaterThan(near.distortion);
    expect(deep.orbitMix).toBeGreaterThanOrEqual(near.orbitMix);
  });
});

describe("formatZoomLabel", () => {
  it("formats tiny zoom values as readable multipliers", () => {
    expect(formatZoomLabel(1)).toBe("1.00x");
    expect(formatZoomLabel(1250)).toBe("1.25Kx");
    expect(formatZoomLabel(1_800_000)).toBe("1.80Mx");
  });
});
