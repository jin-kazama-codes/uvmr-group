import React, { useEffect, useMemo, useRef } from 'react';
import { useTheme } from '../../theme/ThemeProvider';
import { cn } from '../../utils/format';

/* ======================== 1. METEORS ======================== */
export const Meteors: React.FC<{ count?: number; className?: string }> = ({ count = 14, className }) => {
  const meteors = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${Math.round(((i * 73) % 100))}%`,
        top: `${Math.round(((i * 37) % 45) - 10)}%`,
        delay: `${((i * 0.7) % 5.5).toFixed(2)}s`,
        duration: `${(3.6 + (i % 4) * 1.1).toFixed(2)}s`,
      })),
    [count]
  );

  return (
    <div aria-hidden="true" className={cn('absolute inset-0 overflow-hidden pointer-events-none', className)}>
      {meteors.map((m) => (
        <span
          key={m.id}
          className="uvmr-meteor"
          style={
            {
              left: m.left,
              top: m.top,
              '--meteor-delay': m.delay,
              '--meteor-duration': m.duration,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};

/* ======================== 2. RIPPLE ======================== */
export const Ripple: React.FC<{
  rings?: number;
  baseSize?: number;
  stepSize?: number;
  className?: string;
}> = ({ rings = 5, baseSize = 180, stepSize = 90, className }) => (
  <div aria-hidden="true" className={cn('absolute inset-0 overflow-hidden pointer-events-none', className)}>
    {Array.from({ length: rings }, (_, i) => {
      const size = baseSize + i * stepSize;
      return (
        <span
          key={i}
          className="uvmr-ripple-circle"
          style={
            {
              width: `${size}px`,
              height: `${size}px`,
              opacity: Math.max(0.1, 0.48 - i * 0.08),
              '--ripple-delay': `${(i * 0.65).toFixed(2)}s`,
            } as React.CSSProperties
          }
        />
      );
    })}
  </div>
);

/* ======================== 3. PARTICLES ======================== */
export const Particles: React.FC<{ quantity?: number; className?: string }> = ({
  quantity = 55,
  className,
}) => {
  const { resolvedTheme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isDark = resolvedTheme === 'dark';

    let w = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let h = (canvas.height = canvas.parentElement?.clientHeight || 620);

    const onResize = () => {
      if (!canvas.parentElement) return;
      w = canvas.width = canvas.parentElement.clientWidth;
      h = canvas.height = canvas.parentElement.clientHeight;
    };
    const ro = new ResizeObserver(onResize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const pointer = { x: w * 0.5, y: h * 0.4, active: false };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const pts = Array.from({ length: quantity }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1.1 + (i % 3) * 0.65,
      tone: i % 3 === 0 ? 'amber' : i % 3 === 1 ? 'emerald' : 'cyan',
    }));

    let raf = 0;
    const render = () => {
      ctx.clearRect(0, 0, w, h);

      pts.forEach((p, idx) => {
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;

          if (pointer.active) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 8 && dist < 160) {
              p.x += (dx / dist) * 0.28;
              p.y += (dy / dist) * 0.28;
            }
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        if (p.tone === 'amber') {
          ctx.fillStyle = isDark ? 'rgba(255, 176, 32, 0.72)' : 'rgba(217, 119, 6, 0.52)';
        } else if (p.tone === 'emerald') {
          ctx.fillStyle = isDark ? 'rgba(16, 245, 160, 0.72)' : 'rgba(5, 150, 105, 0.52)';
        } else {
          ctx.fillStyle = isDark ? 'rgba(0, 229, 255, 0.62)' : 'rgba(2, 132, 199, 0.45)';
        }
        ctx.fill();

        // Connect close particles subtly
        for (let j = idx + 1; j < pts.length; j++) {
          const q = pts[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 92) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = isDark
              ? `rgba(16, 245, 160, ${(1 - d / 92) * 0.14})`
              : `rgba(10, 36, 77, ${(1 - d / 92) * 0.08})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      });

      if (!reduced) raf = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, [quantity, resolvedTheme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('absolute inset-0 w-full h-full pointer-events-none', className)}
    />
  );
};
