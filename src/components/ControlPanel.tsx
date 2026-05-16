import { useEffect } from "react";
import {
  Dices,
  RotateCcw,
  Sparkles,
  Telescope,
} from "lucide-react";

import type { FractalMode } from "@/types/universe";
import { PRESET_THEMES } from "@/utils/universeTheme";
import { useUniverseStore } from "@/store/useUniverseStore";
import { cn } from "@/lib/utils";

const MODES: Array<{ label: string; value: FractalMode }> = [
  { label: "Mandelbrot", value: "mandelbrot" },
  { label: "Julia", value: "julia" },
];

export default function ControlPanel() {
  const applyPrompt = useUniverseStore((state) => state.applyPrompt);
  const fractalMode = useUniverseStore((state) => state.fractalMode);
  const promptInput = useUniverseStore((state) => state.promptInput);
  const randomizeUniverse = useUniverseStore((state) => state.randomizeUniverse);
  const resetView = useUniverseStore((state) => state.resetView);
  const setFractalMode = useUniverseStore((state) => state.setFractalMode);
  const setPromptInput = useUniverseStore((state) => state.setPromptInput);
  const theme = useUniverseStore((state) => state.theme);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      applyPrompt(promptInput);
    }, 260);

    return () => {
      window.clearTimeout(timer);
    };
  }, [applyPrompt, promptInput]);

  return (
    <aside className="absolute bottom-4 left-4 right-4 z-20 rounded-[30px] border border-white/12 bg-slate-950/55 p-4 shadow-[0_30px_120px_rgba(0,0,0,0.45)] backdrop-blur-2xl md:bottom-8 md:left-auto md:right-8 md:top-8 md:w-[380px]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-cyan-200/60">宇宙情绪引擎</p>
          <h2 className="font-display text-xl uppercase tracking-[0.16em] text-white">{theme.name}</h2>
        </div>
        <div className="rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-100/85">
          已支持中文输入
        </div>
      </div>

      <label className="mb-2 block text-xs uppercase tracking-[0.28em] text-slate-300/60">
        输入你想要的宇宙风格
      </label>
      <div className="relative">
        <Sparkles className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-cyan-200/60" />
        <input
          value={promptInput}
          onChange={(event) => setPromptInput(event.target.value)}
          placeholder="例如：星系的螺旋 / 梦幻珊瑚礁 / Cyberpunk City"
          className="w-full rounded-[22px] border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-400/60 focus:border-cyan-300/40 focus:bg-white/10"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {PRESET_THEMES.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPrompt(preset.prompt)}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-100/90 transition hover:border-cyan-300/40 hover:bg-cyan-400/10"
          >
            {preset.name}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {MODES.map((mode) => (
          <button
            key={mode.value}
            type="button"
            onClick={() => setFractalMode(mode.value)}
            className={cn(
              "rounded-[20px] border px-4 py-3 text-sm transition",
              fractalMode === mode.value
                ? "border-cyan-300/40 bg-cyan-300/15 text-white shadow-[0_0_30px_rgba(82,239,255,0.15)]"
                : "border-white/10 bg-white/5 text-slate-200 hover:border-white/20 hover:bg-white/10",
            )}
          >
            {mode.label}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        <button
          type="button"
          onClick={randomizeUniverse}
          className="flex items-center justify-center gap-2 rounded-[20px] border border-fuchsia-300/25 bg-fuchsia-400/10 px-3 py-3 text-sm text-white transition hover:bg-fuchsia-400/20"
        >
          <Dices className="h-4 w-4" />
          随机宇宙
        </button>
        <button
          type="button"
          onClick={resetView}
          className="flex items-center justify-center gap-2 rounded-[20px] border border-white/10 bg-white/5 px-3 py-3 text-sm text-white transition hover:bg-white/10"
        >
          <RotateCcw className="h-4 w-4" />
          重置视角
        </button>
        <button
          type="button"
          onClick={() => applyPrompt(promptInput)}
          className="flex items-center justify-center gap-2 rounded-[20px] border border-cyan-300/30 bg-cyan-400/10 px-3 py-3 text-sm text-white transition hover:bg-cyan-400/20"
        >
          <Telescope className="h-4 w-4" />
          立即生成
        </button>
      </div>

      <div className="mt-5 rounded-[24px] border border-white/8 bg-black/20 p-4">
        <p className="text-[10px] uppercase tracking-[0.3em] text-slate-400/70">提示</p>
        <ul className="mt-2 space-y-2 text-sm text-slate-200/80">
          <li>滚轮 / 双指：连续缩放</li>
          <li>拖拽 / 单指：平移探索</li>
          <li>缩放越深，细节会自动演化</li>
        </ul>
      </div>
    </aside>
  );
}
