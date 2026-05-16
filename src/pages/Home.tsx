import BrandHeader from "@/components/BrandHeader";
import ControlPanel from "@/components/ControlPanel";
import FractalCanvas from "@/components/FractalCanvas";
import StarfieldBackground from "@/components/StarfieldBackground";
import StatusDock from "@/components/StatusDock";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#03050e] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(51,115,255,0.22),transparent_24%),radial-gradient(circle_at_80%_0%,rgba(181,51,255,0.18),transparent_25%),radial-gradient(circle_at_50%_100%,rgba(0,209,255,0.16),transparent_35%)]" />
      <StarfieldBackground />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(3,5,14,0.08),rgba(3,5,14,0.32)_48%,rgba(3,5,14,0.72))]" />
      <FractalCanvas />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_55%,rgba(3,5,14,0.65)_100%)]" />
      <BrandHeader />
      <ControlPanel />
      <StatusDock />
    </main>
  );
}
