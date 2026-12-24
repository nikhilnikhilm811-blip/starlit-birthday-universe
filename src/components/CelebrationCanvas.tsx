import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

export interface CelebrationHandle {
  confettiBurst: (originX?: number, originY?: number, count?: number) => void;
  petalsShower: (count?: number) => void;
  fireworksShow: (bursts?: number) => void;
  risingWishParticles: (originX?: number, originY?: number, count?: number) => void;
  heartsFloat: (count?: number) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  drag: number;
  kind: 'confetti' | 'petal' | 'spark' | 'heart' | 'wish';
}

const COLORS = ['#f9a8d4', '#fbcfe8', '#c4b5fd', '#ddd6fe', '#f3d28f', '#fff3c4', '#fb7185'];

export const CelebrationCanvas = forwardRef<CelebrationHandle, { reducedMotion: boolean }>(
  ({ reducedMotion }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const particlesRef = useRef<Particle[]>([]);
    const rafRef = useRef<number>(0);
    const reducedRef = useRef(reducedMotion);
    reducedRef.current = reducedMotion;

    const ensureLoop = () => {
      if (rafRef.current) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const step = () => {
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        const list = particlesRef.current;
        for (let i = list.length - 1; i >= 0; i -= 1) {
          const p = list[i];
          p.life += 1;
          if (p.life >= p.maxLife) {
            list.splice(i, 1);
            continue;
          }
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.x += p.vx;
          p.y += p.vy;
          p.rotation += p.vRot;

          const progress = p.life / p.maxLife;
          const fade = progress > 0.72 ? 1 - (progress - 0.72) / 0.28 : 1;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.globalAlpha = Math.max(0, p.alpha * fade);
          ctx.fillStyle = p.color;

          if (p.kind === 'confetti') {
            ctx.fillRect(-p.size * 0.5, -p.size * 0.28, p.size, p.size * 0.56);
          } else if (p.kind === 'petal') {
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size * 0.7, p.size * 0.36, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === 'heart') {
            const s = p.size * 0.55;
            ctx.beginPath();
            ctx.moveTo(0, s * 0.7);
            ctx.bezierCurveTo(-s * 1.4, -s * 0.2, -s * 0.8, -s * 1.3, 0, -s * 0.45);
            ctx.bezierCurveTo(s * 0.8, -s * 1.3, s * 1.4, -s * 0.2, 0, s * 0.7);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        if (list.length > 0) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    };

    useImperativeHandle(ref, () => ({
      confettiBurst(originX = 0.5, originY = 0.55, count = 90) {
        if (reducedRef.current) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        const ox = originX * w;
        const oy = originY * h;
        for (let i = 0; i < count; i += 1) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 3 + Math.random() * 11;
          particlesRef.current.push({
            x: ox,
            y: oy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 4.5,
            size: 6 + Math.random() * 8,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.28,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            alpha: 0.95,
            life: 0,
            maxLife: 85 + Math.random() * 60,
            gravity: 0.16,
            drag: 0.982,
            kind: 'confetti',
          });
        }
        ensureLoop();
      },
      petalsShower(count = 46) {
        if (reducedRef.current) return;
        const w = window.innerWidth;
        for (let i = 0; i < count; i += 1) {
          particlesRef.current.push({
            x: Math.random() * w,
            y: -20 - Math.random() * 180,
            vx: (Math.random() - 0.5) * 2.2,
            vy: 1.4 + Math.random() * 2.2,
            size: 10 + Math.random() * 10,
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.08,
            color: i % 3 === 0 ? '#fbcfe8' : i % 3 === 1 ? '#f9a8d4' : '#ddd6fe',
            alpha: 0.85,
            life: 0,
            maxLife: 180 + Math.random() * 110,
            gravity: 0.015,
            drag: 0.996,
            kind: 'petal',
          });
        }
        ensureLoop();
      },
      fireworksShow(bursts = 4) {
        if (reducedRef.current) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        for (let b = 0; b < bursts; b += 1) {
          window.setTimeout(() => {
            const ox = w * (0.2 + Math.random() * 0.6);
            const oy = h * (0.18 + Math.random() * 0.36);
            const tint = COLORS[b % COLORS.length];
            const sparkCount = 48;
            for (let i = 0; i < sparkCount; i += 1) {
              const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.12;
              const speed = 2.4 + Math.random() * 6.8;
              particlesRef.current.push({
                x: ox,
                y: oy,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 4 + Math.random() * 4.5,
                rotation: 0,
                vRot: 0,
                color: i % 4 === 0 ? '#fff6d6' : tint,
                alpha: 0.98,
                life: 0,
                maxLife: 60 + Math.random() * 35,
                gravity: 0.07,
                drag: 0.96,
                kind: 'spark',
              });
            }
            ensureLoop();
          }, b * 360);
        }
      },
      risingWishParticles(originX = 0.5, originY = 0.55, count = 130) {
        if (reducedRef.current) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        const ox = originX * w;
        const oy = originY * h;
        for (let i = 0; i < count; i += 1) {
          particlesRef.current.push({
            x: ox + (Math.random() - 0.5) * 140,
            y: oy + (Math.random() - 0.5) * 80,
            vx: (Math.random() - 0.5) * 2.8,
            vy: -2.2 - Math.random() * 6.4,
            size: 3 + Math.random() * 5.5,
            rotation: 0,
            vRot: 0,
            color: i % 3 === 0 ? '#fff7d6' : i % 3 === 1 ? '#f3d28f' : '#fbcfe8',
            alpha: 0.95,
            life: 0,
            maxLife: 110 + Math.random() * 90,
            gravity: -0.025,
            drag: 0.99,
            kind: 'wish',
          });
        }
        ensureLoop();
      },
      heartsFloat(count = 26) {
        if (reducedRef.current) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        for (let i = 0; i < count; i += 1) {
          particlesRef.current.push({
            x: Math.random() * w,
            y: h + 20 + Math.random() * 80,
            vx: (Math.random() - 0.5) * 1.4,
            vy: -1.6 - Math.random() * 2.6,
            size: 12 + Math.random() * 14,
            rotation: (Math.random() - 0.5) * 0.4,
            vRot: (Math.random() - 0.5) * 0.02,
            color: i % 2 === 0 ? '#f9a8d4' : '#f3d28f',
            alpha: 0.85,
            life: 0,
            maxLife: 180 + Math.random() * 90,
            gravity: -0.01,
            drag: 0.995,
            kind: 'heart',
          });
        }
        ensureLoop();
      },
    }));

    useEffect(() => {
      const resize = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize();
      window.addEventListener('resize', resize);
      return () => {
        window.removeEventListener('resize', resize);
        if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-40 pointer-events-none"
      />
    );
  }
);

CelebrationCanvas.displayName = 'CelebrationCanvas';
