import { useRef, useEffect, useCallback, useState } from "react";
import type { VisualizerConfig } from "../types";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

function roundedBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  if (h <= 0) return;
  r = Math.min(r, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
  ctx.fill();
}

function initParticles(W: number, H: number, count: number): Particle[] {
  return Array.from({ length: count }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    vx: (Math.random() - 0.5) * 1.2,
    vy: (Math.random() - 0.5) * 1.2,
    radius: Math.random() * 3 + 1,
    alpha: Math.random() * 0.5 + 0.2,
    phase: Math.random() * Math.PI * 2,
  }));
}

function drawBars(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  phases: Float32Array,
  speeds: Float32Array,
  amps: Float32Array,
  config: VisualizerConfig,
) {
  const { color, barCount, intensity } = config;
  const gap = 2;
  const bw = Math.floor((W - (barCount - 1) * gap) / barCount);
  const CX = H / 2;

  for (let i = 0; i < barCount; i++) {
    phases[i] += speeds[i] * config.speed;
    const val = Math.sin(phases[i]) * 0.5 + 0.5;
    const h = val * amps[i] * (CX - 8) * intensity;
    const x = i * (bw + gap);
    const alpha = 0.15 + val * 0.75;

    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    roundedBar(ctx, x, CX - h, bw, h, 2);

    ctx.globalAlpha = alpha * 0.15;
    roundedBar(ctx, x, CX + 1, bw, h * 0.4, 0);
  }

  ctx.globalAlpha = 0.06;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, CX, W, 1);
  ctx.globalAlpha = 1;
}

function drawWave(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  config: VisualizerConfig,
) {
  const { color, speed, intensity } = config;
  const CX = H / 2;
  const amp = CX * 0.5 * intensity;

  ctx.strokeStyle = color;
  ctx.lineWidth = 2;

  // Primary wave
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  for (let x = 0; x <= W; x++) {
    const y =
      CX +
      Math.sin((x / W) * Math.PI * 4 + t * speed * 2) * amp +
      Math.sin((x / W) * Math.PI * 8 + t * speed * 1.5) * amp * 0.3;
    if (x === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();

  // Ghost wave (inverted)
  ctx.globalAlpha = 0.2;
  ctx.beginPath();
  for (let x = 0; x <= W; x++) {
    const y =
      CX +
      Math.sin((x / W) * Math.PI * 4 + t * speed * 2 + Math.PI) * amp * 0.6;
    if (x === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  particles: Particle[],
  config: VisualizerConfig,
) {
  const { color, speed, intensity } = config;

  particles.forEach((p) => {
    p.x += p.vx * speed;
    p.y += p.vy * speed;
    p.phase += 0.02 * speed;

    if (p.x < 0 || p.x > W) p.vx *= -1;
    if (p.y < 0 || p.y > H) p.vy *= -1;

    const pulse = 0.5 + 0.5 * Math.sin(p.phase);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * (0.8 + 0.4 * pulse), 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.globalAlpha = p.alpha * pulse * intensity;
    ctx.fill();
  });

  ctx.globalAlpha = 1;
}

function drawGeometry(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  config: VisualizerConfig,
) {
  const { color, speed, intensity } = config;
  const CX = W / 2;
  const CY = H / 2;
  const maxR = Math.min(W, H) * 0.38 * intensity;

  ctx.strokeStyle = color;
  ctx.lineWidth = 1;

  const shapes = [
    { sides: 6, r: maxR, rot: t * speed * 0.5, alpha: 0.7 },
    { sides: 4, r: maxR * 0.65, rot: -t * speed * 0.7, alpha: 0.5 },
    { sides: 3, r: maxR * 0.35, rot: t * speed * 1.0, alpha: 0.4 },
  ];

  shapes.forEach(({ sides, r, rot, alpha }) => {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (let i = 0; i <= sides; i++) {
      const angle = (i / sides) * Math.PI * 2 + rot;
      const x = CX + r * Math.cos(angle);
      const y = CY + r * Math.sin(angle);
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.closePath();
    ctx.stroke();
  });

  ctx.globalAlpha = 1;
}

export const useVisualizer = (config: VisualizerConfig | null) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const tRef = useRef<number>(0);
  const phasesRef = useRef<Float32Array>(new Float32Array(64));
  const speedsRef = useRef<Float32Array>(new Float32Array(64));
  const ampsRef = useRef<Float32Array>(new Float32Array(64));
  const particlesRef = useRef<Particle[]>([]);
  const [isPlaying, setIsPlaying] = useState(true);

  // Re-init arrays whenever mood changes
  useEffect(() => {
    if (!config) return;
    const n = config.barCount;
    phasesRef.current = Float32Array.from(
      { length: n },
      () => Math.random() * Math.PI * 2,
    );
    speedsRef.current = Float32Array.from(
      { length: n },
      () => 0.016 + Math.random() * 0.024,
    );
    ampsRef.current = Float32Array.from(
      { length: n },
      () => 0.45 + Math.random() * 0.5,
    );

    const canvas = canvasRef.current;
    if (canvas) {
      particlesRef.current = initParticles(canvas.width, canvas.height, 55);
    }
  }, [config]);

  // Main animation loop
  useEffect(() => {
    if (!config) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    const animate = () => {
      ctx.clearRect(0, 0, W, H);

      if (isPlaying) {
        tRef.current += 0.016;

        switch (config.mode) {
          case "bars":
            drawBars(
              ctx,
              W,
              H,
              phasesRef.current,
              speedsRef.current,
              ampsRef.current,
              config,
            );
            break;
          case "wave":
            drawWave(ctx, W, H, tRef.current, config);
            break;
          case "particles":
            drawParticles(ctx, W, H, particlesRef.current, config);
            break;
          case "geometry":
            drawGeometry(ctx, W, H, tRef.current, config);
            break;
        }
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [config, isPlaying]);

  const togglePlay = useCallback(() => setIsPlaying((p) => !p), []);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }, []);

  return {
    canvasRef,
    isPlaying,
    togglePlay,
    resizeCanvas,
  };
};
