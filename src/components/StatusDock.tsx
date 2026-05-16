import { Activity, Focus, Layers3 } from "lucide-react";

import { useUniverseStore } from "@/store/useUniverseStore";
import { formatZoomLabel } from "@/utils/fractalDynamics";

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-[110px] rounded-[22px] border border-white/10 bg-slate-950/45 px-4 py-3 backdrop-blur-xl">
      <div className="mb-2 flex items-center gap-2 text-slate-300/70">
        {icon}
        <span className="text-[10px] uppercase tracking-[0.28em]">{label}</span>
      </div>
      <div className="font-display text-lg uppercase tracking-[0.12em] text-white">{value}</div>
    </div>
  );
}

export default function StatusDock() {
  const fps = useUniverseStore((state) => state.fps);
  const fractalMode = useUniverseStore((state) => state.fractalMode);
  const cameraZoom = useUniverseStore((state) => state.camera.zoom);
  const theme = useUniverseStore((state) => state.theme);

  return (
    <div className="absolute bottom-40 left-4 z-20 flex flex-wrap gap-3 md:bottom-8 md:left-8">
      <StatCard icon={<Activity className="h-3.5 w-3.5" />} label="FPS" value={`${fps.toFixed(0)}`} />
      <StatCard icon={<Focus className="h-3.5 w-3.5" />} label="缩放" value={formatZoomLabel(cameraZoom)} />
      <StatCard
        icon={<Layers3 className="h-3.5 w-3.5" />}
        label="模式"
        value={fractalMode === "julia" ? "Julia" : "Mandelbrot"}
      />
      <div className="rounded-[22px] border border-white/10 bg-slate-950/45 px-4 py-3 text-sm text-slate-200/85 backdrop-blur-xl">
        当前宇宙：{theme.name}
      </div>
    </div>
  );
}
