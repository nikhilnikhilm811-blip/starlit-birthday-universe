import { useEffect, useRef } from 'react';

interface SparklePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

export function SparkleCursor({ reducedMotion }: { reducedMotion: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    if (typeof window === 'undefined' || window.matchMedia('(pointer: coarse)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const sparks: SparklePoint[] = [];
    const colors = ['#f3d28f', '#fbcfe8', '#ddd6fe', '#ffffff'];
    let lastEmit = 0;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastEmit < 26) return;
      lastEmit = now;
      sparks.push({
        x: e.clientX,
        y: e.clientY,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -0.4 - Math.random() * 0.9,
        size: 2.5 + Math.random() * 3.5,
        alpha: 0.9,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
      if (sparks.length > 48) sparks.shift();
      if (!rafId) rafId = window.requestAnimationFrame(loop);
    };

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= 0.032;
        s.size *= 0.97;
        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.translate(s.x, s.y);
        ctx.beginPath();
        // 4-point star sparkle
        ctx.moveTo(0, -s.size);
        ctx.lineTo(s.size * 0.28, -s.size * 0.28);
        ctx.lineTo(s.size, 0);
        ctx.lineTo(s.size * 0.28, s.size * 0.28);
        ctx.lineTo(0, s.size);
        ctx.lineTo(-s.size * 0.28, s.size * 0.28);
        ctx.lineTo(-s.size, 0);
        ctx.lineTo(-s.size * 0.28, -s.size * 0.28);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (sparks.length > 0) {
        rafId = window.requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none"
    />
  );
}
