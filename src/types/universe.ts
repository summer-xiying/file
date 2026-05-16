export type FractalMode = "mandelbrot" | "julia";

export interface CameraState {
  center: [number, number];
  zoom: number;
  targetCenter: [number, number];
  targetZoom: number;
}

export interface ZoomDetailProfile {
  distortion: number;
  hueShift: number;
  iterations: number;
  orbitMix: number;
  shimmer: number;
}

export interface UniverseTheme {
  id: string;
  name: string;
  prompt: string;
  modeBias: FractalMode;
  palette: string[];
  iterationBase: number;
  iterationBoost: number;
  distortion: number;
  orbitMix: number;
  hueShift: number;
  juliaSeed: [number, number];
}

export interface ThemeToken {
  hueShift?: number;
  iterationBoost?: number;
  distortion?: number;
  orbitMix?: number;
  modeBias?: FractalMode;
  name: string;
  palette: string[];
  juliaSeed?: [number, number];
}
