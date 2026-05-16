import type { ThemeToken, UniverseTheme } from "@/types/universe";

const DEFAULT_PALETTE = ["#090914", "#143d8f", "#24d5ff", "#d86dff", "#fff0b8"];

const TOKENS: Array<{ keywords: string[]; value: ThemeToken }> = [
  {
    keywords: ["星系", "spiral", "galaxy", "nebula", "宇宙"],
    value: {
      name: "星旋宇宙",
      palette: ["#050816", "#1d2f7c", "#2ed8ff", "#8a63ff", "#fff0a1"],
      distortion: 0.09,
      hueShift: 0.08,
      iterationBoost: 0.2,
      orbitMix: 0.5,
      juliaSeed: [-0.70176, -0.3842],
    },
  },
  {
    keywords: ["珊瑚", "reef", "coral", "ocean", "dream"],
    value: {
      name: "梦幻珊瑚",
      palette: ["#07101d", "#0086a6", "#15d2c5", "#ff7ac6", "#fff1c5"],
      distortion: 0.11,
      hueShift: 0.12,
      iterationBoost: 0.14,
      orbitMix: 0.54,
      modeBias: "julia",
      juliaSeed: [-0.13, 0.79],
    },
  },
  {
    keywords: ["赛博", "cyberpunk", "city", "neon", "都市"],
    value: {
      name: "赛博霓虹",
      palette: ["#03040a", "#240046", "#ff2bd6", "#27dbff", "#ffe66d"],
      distortion: 0.08,
      hueShift: 0.2,
      iterationBoost: 0.28,
      orbitMix: 0.64,
      juliaSeed: [-0.79, 0.15],
    },
  },
  {
    keywords: ["aurora", "极光", "polar", "ice", "frost"],
    value: {
      name: "寒极光环",
      palette: ["#030718", "#0d5b82", "#65fff1", "#72a7ff", "#edf7ff"],
      distortion: 0.06,
      hueShift: 0.04,
      iterationBoost: 0.12,
      orbitMix: 0.44,
      juliaSeed: [0.285, 0.01],
    },
  },
  {
    keywords: ["solar", "flare", "sun", "熔岩", "火焰"],
    value: {
      name: "恒星耀斑",
      palette: ["#12080b", "#7a110a", "#ff6b35", "#ffd166", "#fff4d6"],
      distortion: 0.07,
      hueShift: 0.16,
      iterationBoost: 0.22,
      orbitMix: 0.58,
      juliaSeed: [-0.4, 0.6],
    },
  },
];

const PRESET_PROMPTS = [
  "星系的螺旋",
  "梦幻珊瑚礁",
  "赛博朋克城市",
  "极光冰海",
  "Solar Flare",
];

function hashString(input: string) {
  let hash = 2166136261;

  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return Math.abs(hash >>> 0);
}

function seeded(input: string, offset: number) {
  const value = hashString(`${input}-${offset}`);
  return (value % 10_000) / 10_000;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function uniquePalette(basePalette: string[], prompt: string) {
  const wobble = seeded(prompt, 11) * 0.12;

  return basePalette.map((color, index) => {
    if (index === 0) {
      return color;
    }

    const value = Math.min(255, Math.round(parseInt(color.slice(-2), 16) + 255 * wobble));
    return `${color.slice(0, 5)}${value.toString(16).padStart(2, "0")}`;
  });
}

function findTokens(normalizedPrompt: string) {
  return TOKENS.filter((entry) => entry.keywords.some((keyword) => normalizedPrompt.includes(keyword)));
}

function pickBaseName(normalizedPrompt: string, matches: ThemeToken[]) {
  if (matches.length > 0) {
    return matches[matches.length - 1].name;
  }

  if (normalizedPrompt.includes("plain")) {
    return "静谧宇宙";
  }

  return "自适应宇宙";
}

export function createUniverseThemeFromPrompt(prompt: string): UniverseTheme {
  const normalizedPrompt = prompt.trim().toLowerCase() || "默认宇宙";
  const matchedTokens = findTokens(normalizedPrompt).map((entry) => entry.value);
  const palette = matchedTokens.flatMap((token) => token.palette);
  const seed = hashString(normalizedPrompt);
  const modeBias = matchedTokens.find((token) => token.modeBias)?.modeBias ?? "mandelbrot";
  const basePalette = uniquePalette(
    palette.length >= 4 ? palette.slice(0, 5) : DEFAULT_PALETTE,
    normalizedPrompt,
  );

  const average = (values: number[], fallback: number) =>
    values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : fallback;

  const juliaSeed = matchedTokens.find((token) => token.juliaSeed)?.juliaSeed ?? [
    seeded(normalizedPrompt, 1) * 1.4 - 0.7,
    seeded(normalizedPrompt, 2) * 1.4 - 0.7,
  ];

  return {
    id: `${normalizedPrompt.replace(/\s+/g, "-")}-${seed.toString(16)}`,
    name: pickBaseName(normalizedPrompt, matchedTokens),
    prompt: normalizedPrompt,
    modeBias,
    palette: basePalette,
    iterationBase: Math.round(120 + average(matchedTokens.map((token) => token.iterationBoost ?? 0), 0.08) * 200),
    iterationBoost: clamp(average(matchedTokens.map((token) => token.iterationBoost ?? 0), 0.1), 0.08, 0.32),
    distortion: clamp(average(matchedTokens.map((token) => token.distortion ?? 0), 0.05), 0.03, 0.18),
    orbitMix: clamp(average(matchedTokens.map((token) => token.orbitMix ?? 0), 0.36), 0.25, 0.8),
    hueShift: clamp(average(matchedTokens.map((token) => token.hueShift ?? 0), 0.06), 0.03, 0.28),
    juliaSeed,
  };
}

export function createRandomUniversePrompt() {
  return PRESET_PROMPTS[Math.floor(Math.random() * PRESET_PROMPTS.length)];
}

export const PRESET_THEMES = PRESET_PROMPTS.map((prompt) => createUniverseThemeFromPrompt(prompt));
