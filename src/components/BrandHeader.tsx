import { Sparkles } from "lucide-react";

export default function BrandHeader() {
  return (
    <div className="pointer-events-none absolute left-4 top-4 z-20 max-w-xl rounded-[28px] border border-white/10 bg-slate-950/35 p-4 shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl md:left-8 md:top-8 md:p-6">
      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1 text-[10px] uppercase tracking-[0.34em] text-cyan-100/80">
        <Sparkles className="h-3.5 w-3.5" />
        Fractal Universe Explorer
      </div>
      <h1 className="font-display text-3xl uppercase tracking-[0.16em] text-white md:text-5xl">
        分形宇宙探索器
      </h1>
      <p className="mt-3 max-w-lg text-sm leading-6 text-slate-200/80 md:text-base">
        缩放、拖拽、输入一句中文或英文氛围描述，让宇宙在你眼前重新生成。
      </p>
    </div>
  );
}
