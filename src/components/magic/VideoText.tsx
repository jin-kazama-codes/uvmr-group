import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../theme/ThemeProvider';
import { cn } from '../../utils/format';

/**
 * Magic UI-style VideoText component:
 * Draws an animated kinetic light stream onto an offscreen canvas/video source
 * and composites it cleanly inside crisp anti-aliased typography using
 * canvas `destination-in` masking so the background remains 100% transparent.
 */
export const VideoText: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className }) => {
  const { resolvedTheme } = useTheme();
  const displayCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = displayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const plasma = document.createElement('canvas');
    const pCtx = plasma.getContext('2d');
    if (!pCtx) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isDark = resolvedTheme === 'dark';

    let cssW = canvas.parentElement?.clientWidth || 480;
    let cssH = canvas.parentElement?.clientHeight || 72;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      cssW = Math.max(240, parent.clientWidth);
      cssH = Math.max(52, parent.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      plasma.width = canvas.width;
      plasma.height = canvas.height;
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    // Ensure Space Grotesk webfont is loaded before drawing text mask
    let fontLoaded = false;
    document.fonts?.ready?.then(() => {
      fontLoaded = true;
    });

    let t = 0;
    let raf = 0;

    const render = () => {
      t += 0.022;
      const w = canvas.width;
      const h = canvas.height;

      // 1. Paint restrained platinum-slate + crimson/emerald light stream on offscreen canvas
      pCtx.fillStyle = isDark ? '#1e293b' : '#0f172a';
      pCtx.fillRect(0, 0, w, h);

      const blobs = [
        {
          x: 0.2 + Math.sin(t * 0.9) * 0.18,
          y: 0.45 + Math.cos(t * 0.7) * 0.22,
          r: w * 0.46,
          c: isDark ? 'rgba(248, 250, 252, 0.92)' : 'rgba(51, 65, 85, 0.85)',
        },
        {
          x: 0.52 + Math.cos(t * 1.1) * 0.2,
          y: 0.52 + Math.sin(t * 0.8) * 0.22,
          r: w * 0.42,
          c: isDark ? 'rgba(148, 163, 184, 0.8)' : 'rgba(30, 58, 138, 0.85)',
        },
        {
          x: 0.8 + Math.sin(t * 0.75) * 0.16,
          y: 0.42 + Math.cos(t * 1.05) * 0.22,
          r: w * 0.36,
          c: isDark ? 'rgba(239, 68, 86, 0.68)' : 'rgba(200, 30, 50, 0.82)',
        },
        {
          x: 0.38 + Math.cos(t * 0.6) * 0.22,
          y: 0.6 + Math.sin(t * 1.2) * 0.2,
          r: w * 0.34,
          c: isDark ? 'rgba(34, 197, 139, 0.52)' : 'rgba(5, 150, 105, 0.65)',
        },
      ];

      blobs.forEach((b) => {
        const g = pCtx.createRadialGradient(b.x * w, b.y * h, 4, b.x * w, b.y * h, b.r);
        g.addColorStop(0, b.c);
        g.addColorStop(1, 'transparent');
        pCtx.fillStyle = g;
        pCtx.fillRect(0, 0, w, h);
      });

      // 2. Composite plasma onto transparent display canvas clipped strictly to letterforms
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(plasma, 0, 0);

      ctx.globalCompositeOperation = 'destination-in';
      const fontSize = Math.round(
        Math.min(cssH * 0.66, (cssW * 0.92) / Math.max(text.length * 0.62, 1)) * dpr
      );
      const fontFamily = fontLoaded
        ? '"Space Grotesk", "Plus Jakarta Sans", sans-serif'
        : '"Plus Jakarta Sans", sans-serif';
      ctx.font = `700 ${fontSize}px ${fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(text, w / 2, h / 2);

      ctx.globalCompositeOperation = 'source-over';

      if (!reduced) {
        raf = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [text, resolvedTheme]);

  return (
    <div
      className={cn('relative inline-flex items-center justify-center overflow-hidden select-none', className)}
      aria-label={text}
    >
      <canvas ref={displayCanvasRef} className="w-full h-full block" />
      <span className="visually-hidden">{text}</span>
    </div>
  );
};
