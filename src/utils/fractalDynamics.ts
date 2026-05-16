import type { ZoomDetailProfile } from "@/types/universe";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function computeZoomDetailProfile(
  zoom: number,
  iterationBase: number,
  baseDistortion: number,
): ZoomDetailProfile {
  const depth = Math.max(0, Math.log10(Math.max(zoom, 1)));
  const depthMix = 1 - Math.exp(-depth * 0.65);

  return {
    iterations: Math.round(iterationBase + depth * 28 + depthMix * 40),
    distortion: clamp(baseDistortion + depthMix * 0.1, 0.02, 0.24),
    orbitMix: clamp(0.3 + depthMix * 0.42, 0.2, 0.95),
    hueShift: clamp(depth * 0.045, 0, 0.55),
    shimmer: clamp(0.08 + depthMix * 0.18, 0.08, 0.4),
  };
}

export function formatZoomLabel(zoom: number) {
  if (zoom >= 1_000_000) {
    return `${(zoom / 1_000_000).toFixed(2)}Mx`;
  }

  if (zoom >= 1_000) {
    return `${(zoom / 1_000).toFixed(2)}Kx`;
  }

  return `${zoom.toFixed(2)}x`;
}
