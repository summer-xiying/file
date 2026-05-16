import { useEffect, useRef } from "react";

interface Star {
  depth: number;
  size: number;
  speed: number;
  x: number;
  y: number;
}

function createStar(count: number): Star[] {
  return Array.from({ length: count }, () => ({
    depth: Math.random(),
    size: Math.random() * 2.2 + 0.4,
    speed: Math.random() * 0.18 + 0.04,
    x: Math.random(),
    y: Math.random(),
  }));
}

export default function StarfieldBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) {
      return undefined;
    }

    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (!context) {
      return undefined;
    }

    const stars = createStar(140);
    let animationFrame = 0;

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      context.clearRect(0, 0, width, height);
      context.fillStyle = "rgba(4, 6, 18, 0.55)";
      context.fillRect(0, 0, width, height);

      for (const star of stars) {
        star.y += (star.speed * (0.3 + star.depth)) / height;
        star.x += Math.sin(performance.now() * 0.00008 + star.depth * 10) * 0.00006;

        if (star.y > 1.1) {
          star.y = -0.08;
          star.x = Math.random();
        }

        const x = star.x * width;
        const y = star.y * height;
        const radius = star.size * dpr * (0.6 + star.depth);
        const alpha = 0.18 + star.depth * 0.55;
        const glow = context.createRadialGradient(x, y, 0, x, y, radius * 5.5);

        glow.addColorStop(0, `rgba(134, 220, 255, ${alpha})`);
        glow.addColorStop(0.35, `rgba(170, 134, 255, ${alpha * 0.6})`);
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        context.fillStyle = glow;
        context.beginPath();
        context.arc(x, y, radius * 5.5, 0, Math.PI * 2);
        context.fill();
      }

      animationFrame = window.requestAnimationFrame(render);
    };

    animationFrame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-70" />;
}
