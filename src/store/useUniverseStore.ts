import { create } from "zustand";

import type { CameraState, FractalMode } from "@/types/universe";
import { createRandomUniversePrompt, createUniverseThemeFromPrompt } from "@/utils/universeTheme";

const DEFAULT_PROMPT = "星系的螺旋";

function createCamera(mode: FractalMode): CameraState {
  if (mode === "julia") {
    return {
      center: [0, 0],
      zoom: 1,
      targetCenter: [0, 0],
      targetZoom: 1,
    };
  }

  return {
    center: [-0.72, 0.02],
    zoom: 1,
    targetCenter: [-0.72, 0.02],
    targetZoom: 1,
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function screenToPlane(
  point: [number, number],
  viewport: [number, number],
  zoom: number,
  center: [number, number],
): [number, number] {
  const [width, height] = viewport;
  const minSide = Math.max(1, Math.min(width, height));
  const scale = 3.2 / Math.max(zoom, 0.0000001);
  const nx = (point[0] - width / 2) / minSide;
  const ny = (height / 2 - point[1]) / minSide;

  return [center[0] + nx * scale, center[1] + ny * scale];
}

interface UniverseState {
  camera: CameraState;
  fps: number;
  fractalMode: FractalMode;
  promptInput: string;
  themePrompt: string;
  themeVersion: number;
  userLockedMode: boolean;
  applyPrompt: (prompt?: string) => void;
  panCamera: (delta: [number, number], viewport: [number, number]) => void;
  randomizeUniverse: () => void;
  resetView: () => void;
  setFps: (fps: number) => void;
  setFractalMode: (mode: FractalMode) => void;
  setPromptInput: (value: string) => void;
  stepCamera: () => void;
  theme: ReturnType<typeof createUniverseThemeFromPrompt>;
  zoomAt: (factor: number, point: [number, number], viewport: [number, number]) => void;
}

const initialTheme = createUniverseThemeFromPrompt(DEFAULT_PROMPT);

export const useUniverseStore = create<UniverseState>((set, get) => ({
  camera: createCamera(initialTheme.modeBias),
  fps: 60,
  fractalMode: initialTheme.modeBias,
  promptInput: DEFAULT_PROMPT,
  themePrompt: DEFAULT_PROMPT,
  themeVersion: 0,
  userLockedMode: false,
  theme: initialTheme,
  setPromptInput: (value) => {
    set({ promptInput: value });
  },
  applyPrompt: (prompt) => {
    const nextPrompt = (prompt ?? get().promptInput).trim() || DEFAULT_PROMPT;
    const nextTheme = createUniverseThemeFromPrompt(nextPrompt);
    const nextMode = get().userLockedMode ? get().fractalMode : nextTheme.modeBias;

    set({
      camera: {
        ...get().camera,
        targetZoom: Math.max(get().camera.targetZoom, 1.05),
      },
      fractalMode: nextMode,
      promptInput: nextPrompt,
      theme: nextTheme,
      themePrompt: nextPrompt,
      themeVersion: get().themeVersion + 1,
    });
  },
  setFractalMode: (mode) => {
    const baseCamera = createCamera(mode);

    set({
      camera: {
        ...get().camera,
        targetCenter: baseCamera.targetCenter,
        targetZoom: baseCamera.targetZoom,
      },
      fractalMode: mode,
      userLockedMode: true,
    });
  },
  resetView: () => {
    const baseCamera = createCamera(get().fractalMode);

    set({
      camera: baseCamera,
    });
  },
  randomizeUniverse: () => {
    const prompt = createRandomUniversePrompt();
    get().applyPrompt(prompt);
  },
  setFps: (fps) => {
    set({ fps });
  },
  panCamera: (delta, viewport) => {
    const camera = get().camera;
    const scale = 3.2 / Math.max(camera.targetZoom, 0.0000001);
    const minSide = Math.max(1, Math.min(viewport[0], viewport[1]));
    const movementX = (-delta[0] / minSide) * scale;
    const movementY = (delta[1] / minSide) * scale;

    set({
      camera: {
        ...camera,
        targetCenter: [camera.targetCenter[0] + movementX, camera.targetCenter[1] + movementY],
      },
    });
  },
  zoomAt: (factor, point, viewport) => {
    const camera = get().camera;
    const currentWorld = screenToPlane(point, viewport, camera.targetZoom, camera.targetCenter);
    const nextZoom = clamp(camera.targetZoom * factor, 1, 1_000_000_000);
    const nextCenter = screenToPlane(point, viewport, nextZoom, camera.targetCenter);

    set({
      camera: {
        ...camera,
        targetCenter: [
          camera.targetCenter[0] + (currentWorld[0] - nextCenter[0]),
          camera.targetCenter[1] + (currentWorld[1] - nextCenter[1]),
        ],
        targetZoom: nextZoom,
      },
    });
  },
  stepCamera: () => {
    const camera = get().camera;
    const smoothing = 0.14;
    const nextCenter: [number, number] = [
      camera.center[0] + (camera.targetCenter[0] - camera.center[0]) * smoothing,
      camera.center[1] + (camera.targetCenter[1] - camera.center[1]) * smoothing,
    ];
    const nextZoom = camera.zoom + (camera.targetZoom - camera.zoom) * smoothing;

    set({
      camera: {
        center: nextCenter,
        zoom: nextZoom,
        targetCenter:
          Math.abs(camera.targetCenter[0] - nextCenter[0]) < 1e-10 &&
          Math.abs(camera.targetCenter[1] - nextCenter[1]) < 1e-10
            ? nextCenter
            : camera.targetCenter,
        targetZoom: Math.abs(camera.targetZoom - nextZoom) < 1e-10 ? nextZoom : camera.targetZoom,
      },
    });
  },
}));
