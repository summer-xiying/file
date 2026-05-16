import { describe, expect, it } from "vitest";

import { createUniverseThemeFromPrompt } from "@/utils/universeTheme";

describe("createUniverseThemeFromPrompt", () => {
  it("parses Chinese spiral galaxy vibes into a cool cosmic palette", () => {
    const theme = createUniverseThemeFromPrompt("星系的螺旋");

    expect(theme.name).toContain("星");
    expect(theme.palette.length).toBeGreaterThanOrEqual(4);
    expect(theme.iterationBoost).toBeGreaterThan(0.12);
    expect(theme.distortion).toBeGreaterThan(0.05);
    expect(theme.modeBias).toBe("mandelbrot");
  });

  it("parses cyberpunk city into a vivid higher-energy universe", () => {
    const theme = createUniverseThemeFromPrompt("Cyberpunk City");

    expect(theme.name).toContain("赛博");
    expect(theme.hueShift).toBeGreaterThan(0.15);
    expect(theme.orbitMix).toBeGreaterThan(0.45);
    expect(theme.iterationBase).toBeGreaterThanOrEqual(160);
  });

  it("falls back to a balanced default theme for unknown prompts", () => {
    const theme = createUniverseThemeFromPrompt("plain mood");

    expect(theme.name).toContain("宇宙");
    expect(theme.palette.length).toBeGreaterThanOrEqual(4);
    expect(theme.iterationBase).toBeGreaterThanOrEqual(120);
    expect(theme.iterationBoost).toBeGreaterThan(0);
  });
});
