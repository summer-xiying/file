import { useEffect, useRef, useState } from "react";
import createREGL, { type Regl } from "regl";

import { useFractalInteractions } from "@/hooks/useFractalInteractions";
import { useUniverseStore } from "@/store/useUniverseStore";
import { computeZoomDetailProfile } from "@/utils/fractalDynamics";

interface SmoothThemeState {
  distortion: number;
  hueShift: number;
  iterationBase: number;
  iterationBoost: number;
  juliaSeed: [number, number];
  orbitMix: number;
  palette: [number, number, number][];
}

function hexToRgb(color: string): [number, number, number] {
  const safeColor = color.replace("#", "");

  return [
    parseInt(safeColor.slice(0, 2), 16) / 255,
    parseInt(safeColor.slice(2, 4), 16) / 255,
    parseInt(safeColor.slice(4, 6), 16) / 255,
  ];
}

function mix(from: number, to: number, amount: number) {
  return from + (to - from) * amount;
}

function createSmoothTheme() {
  const { theme } = useUniverseStore.getState();

  return {
    distortion: theme.distortion,
    hueShift: theme.hueShift,
    iterationBase: theme.iterationBase,
    iterationBoost: theme.iterationBoost,
    juliaSeed: [...theme.juliaSeed] as [number, number],
    orbitMix: theme.orbitMix,
    palette: theme.palette.map(hexToRgb),
  };
}

const vertexShader = `
  precision highp float;
  attribute vec2 position;

  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;

  uniform vec2 u_center;
  uniform vec2 u_juliaSeed;
  uniform vec2 u_resolution;
  uniform vec3 u_palette0;
  uniform vec3 u_palette1;
  uniform vec3 u_palette2;
  uniform vec3 u_palette3;
  uniform vec3 u_palette4;
  uniform float u_distortion;
  uniform float u_hueShift;
  uniform float u_iterations;
  uniform float u_mode;
  uniform float u_orbitMix;
  uniform float u_shimmer;
  uniform float u_time;
  uniform float u_zoom;

  vec2 squareComplex(vec2 z) {
    return vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y);
  }

  vec3 palette(float t) {
    vec3 color = mix(u_palette0, u_palette1, smoothstep(0.0, 0.24, t));
    color = mix(color, u_palette2, smoothstep(0.18, 0.52, t));
    color = mix(color, u_palette3, smoothstep(0.46, 0.82, t));
    color = mix(color, u_palette4, smoothstep(0.72, 1.0, t));
    return color;
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
    float radius = length(uv);
    float angle = atan(uv.y, uv.x);
    angle += sin(radius * 6.5 + u_time * 0.12) * u_distortion * 0.8;
    uv = vec2(cos(angle), sin(angle)) * radius;
    uv += vec2(
      sin(u_time * 0.08 + uv.y * 5.5),
      cos(u_time * 0.06 + uv.x * 5.5)
    ) * u_shimmer * 0.04;

    float scale = 3.2 / max(u_zoom, 0.0001);
    vec2 c = u_center + uv * scale;
    vec2 z = vec2(0.0);

    if (u_mode > 0.5) {
      z = c;
      c = u_juliaSeed + vec2(
        sin(u_time * 0.03) * u_distortion * 0.16,
        cos(u_time * 0.027) * u_distortion * 0.16
      );
    }

    float trap = 8.0;
    float iterations = 0.0;
    bool escaped = false;

    for (int i = 0; i < 420; i++) {
      if (float(i) >= u_iterations) {
        break;
      }

      z = squareComplex(z) + c;
      float magnitude = dot(z, z);
      trap = min(trap, abs(z.x * z.y) + 0.08 * abs(z.x + z.y));
      iterations = float(i);

      if (magnitude > 64.0) {
        escaped = true;
        break;
      }
    }

    float smoothIter = iterations;

    if (escaped) {
      float logZn = log(dot(z, z)) / 2.0;
      float nu = log(logZn / log(2.0)) / log(2.0);
      smoothIter = iterations + 1.0 - nu;
    }

    float normalized = smoothIter / max(u_iterations, 1.0);
    float orbit = exp(-8.0 * trap) * u_orbitMix;
    float ripples = 0.5 + 0.5 * sin(normalized * 22.0 + u_time * 0.15 + u_hueShift * 12.0);
    float depth = pow(clamp(1.0 - radius * 0.9, 0.0, 1.0), 1.8);
    vec3 color = palette(fract(normalized + orbit + ripples * 0.08 + u_hueShift));
    vec3 ambient = mix(u_palette0 * 0.28, u_palette1 * 0.46, depth);

    color += vec3(orbit * 0.35, orbit * 0.22, orbit * 0.48);
    color += ambient * 0.22;
    color = mix(ambient, color, escaped ? 1.0 : 0.18);
    color += vec3(0.02, 0.03, 0.05) * depth;
    color = pow(color, vec3(0.94));

    gl_FragColor = vec4(color, 1.0);
  }
`;

export default function FractalCanvas() {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reglRef = useRef<Regl | null>(null);
  const frameRef = useRef<number | null>(null);
  const drawRef = useRef<((props: Record<string, unknown>) => void) | null>(null);
  const smoothThemeRef = useRef<SmoothThemeState>(createSmoothTheme());
  const frameCounterRef = useRef({ count: 0, lastTime: performance.now() });

  useFractalInteractions({ target: container });

  useEffect(() => {
    if (!canvasRef.current) {
      return undefined;
    }

    const regl = createREGL({
      attributes: {
        antialias: true,
        alpha: false,
      },
      canvas: canvasRef.current,
    });

    reglRef.current = regl;

    const positions = regl.buffer([
      [-1, -1],
      [3, -1],
      [-1, 3],
    ]);

    drawRef.current = regl({
      attributes: {
        position: positions,
      },
      count: 3,
      depth: { enable: false },
      frag: fragmentShader,
      uniforms: {
        u_center: (regl.prop as any)("center"),
        u_distortion: (regl.prop as any)("distortion"),
        u_hueShift: (regl.prop as any)("hueShift"),
        u_iterations: (regl.prop as any)("iterations"),
        u_juliaSeed: (regl.prop as any)("juliaSeed"),
        u_mode: (regl.prop as any)("mode"),
        u_orbitMix: (regl.prop as any)("orbitMix"),
        u_palette0: (regl.prop as any)("palette0"),
        u_palette1: (regl.prop as any)("palette1"),
        u_palette2: (regl.prop as any)("palette2"),
        u_palette3: (regl.prop as any)("palette3"),
        u_palette4: (regl.prop as any)("palette4"),
        u_resolution: (regl.prop as any)("resolution"),
        u_shimmer: (regl.prop as any)("shimmer"),
        u_time: regl.context("time"),
        u_zoom: (regl.prop as any)("zoom"),
      },
      vert: vertexShader,
    }) as unknown as (props: Record<string, unknown>) => void;

    const render = () => {
      const store = useUniverseStore.getState();

      store.stepCamera();

      const { camera, fractalMode, setFps, theme } = useUniverseStore.getState();
      const smoothTheme = smoothThemeRef.current;

      smoothTheme.distortion = mix(smoothTheme.distortion, theme.distortion, 0.06);
      smoothTheme.hueShift = mix(smoothTheme.hueShift, theme.hueShift, 0.06);
      smoothTheme.iterationBase = mix(smoothTheme.iterationBase, theme.iterationBase, 0.05);
      smoothTheme.iterationBoost = mix(smoothTheme.iterationBoost, theme.iterationBoost, 0.05);
      smoothTheme.orbitMix = mix(smoothTheme.orbitMix, theme.orbitMix, 0.05);
      smoothTheme.juliaSeed = [
        mix(smoothTheme.juliaSeed[0], theme.juliaSeed[0], 0.05),
        mix(smoothTheme.juliaSeed[1], theme.juliaSeed[1], 0.05),
      ];
      smoothTheme.palette = smoothTheme.palette.map((rgb, index) => {
        const next = hexToRgb(theme.palette[index] ?? theme.palette[theme.palette.length - 1]);
        return [
          mix(rgb[0], next[0], 0.05),
          mix(rgb[1], next[1], 0.05),
          mix(rgb[2], next[2], 0.05),
        ];
      });

      if (canvasRef.current && drawRef.current) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.max(1, Math.round(canvasRef.current.clientWidth * dpr));
        const height = Math.max(1, Math.round(canvasRef.current.clientHeight * dpr));

        if (canvasRef.current.width !== width || canvasRef.current.height !== height) {
          canvasRef.current.width = width;
          canvasRef.current.height = height;
        }

        const detail = computeZoomDetailProfile(
          camera.zoom,
          smoothTheme.iterationBase,
          smoothTheme.distortion + smoothTheme.iterationBoost * 0.04,
        );

        regl.poll();
        regl.clear({ color: [0.01, 0.015, 0.05, 1] });
        drawRef.current({
          center: camera.center,
          distortion: detail.distortion,
          hueShift: smoothTheme.hueShift + detail.hueShift,
          iterations: detail.iterations,
          juliaSeed: smoothTheme.juliaSeed,
          mode: fractalMode === "julia" ? 1 : 0,
          orbitMix: Math.min(0.94, smoothTheme.orbitMix + detail.orbitMix * 0.35),
          palette0: smoothTheme.palette[0],
          palette1: smoothTheme.palette[1],
          palette2: smoothTheme.palette[2],
          palette3: smoothTheme.palette[3],
          palette4: smoothTheme.palette[4],
          resolution: [width, height],
          shimmer: detail.shimmer,
          zoom: camera.zoom,
        });
      }

      frameCounterRef.current.count += 1;
      const now = performance.now();

      if (now - frameCounterRef.current.lastTime >= 400) {
        const elapsed = now - frameCounterRef.current.lastTime;
        setFps((frameCounterRef.current.count * 1000) / elapsed);
        frameCounterRef.current.count = 0;
        frameCounterRef.current.lastTime = now;
      }

      frameRef.current = window.requestAnimationFrame(render);
    };

    frameRef.current = window.requestAnimationFrame(render);

    return () => {
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
      }

      regl.destroy();
    };
  }, []);

  return (
    <div
      ref={setContainer}
      className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
