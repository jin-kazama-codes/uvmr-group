import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../theme/ThemeProvider';

/**
 * Global backlit amber-green vignetted cursor pointer aura.
 * Renders smoothly on the GPU compositor with pointer-events: none and
 * respects touch devices and prefers-reduced-motion.
 */
export const CursorBacklight: React.FC = () => {
  const { resolvedTheme } = useTheme();
  const auraRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;
    setEnabled(true);

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const loop = () => {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;

      if (auraRef.current) {
        auraRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      }
      document.documentElement.style.setProperty('--cursor-x', `${currentX.toFixed(1)}px`);
      document.documentElement.style.setProperty('--cursor-y', `${currentY.toFixed(1)}px`);
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  const isDark = resolvedTheme === 'dark';

  return (
    <>
      {/* Subtle outer screen vignette framed around cursor */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[1]"
        style={{
          background: isDark
            ? 'radial-gradient(620px circle at var(--cursor-x) var(--cursor-y), rgba(212,166,86,0.035) 0%, rgba(34,197,139,0.03) 38%, rgba(3,6,14,0.18) 100%)'
            : 'radial-gradient(620px circle at var(--cursor-x) var(--cursor-y), rgba(180,123,30,0.035) 0%, rgba(5,150,105,0.03) 42%, transparent 80%)',
        }}
      />

      {/* Focused backlit amber-green radial orb */}
      <div
        ref={auraRef}
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[2] w-[340px] h-[340px] rounded-full will-change-transform"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(212,166,86,0.11) 0%, rgba(34,197,139,0.07) 36%, rgba(34,197,139,0.02) 62%, transparent 76%)'
            : 'radial-gradient(circle, rgba(180,123,30,0.08) 0%, rgba(5,150,105,0.06) 38%, transparent 74%)',
          filter: 'blur(26px)',
          mixBlendMode: isDark ? 'screen' : 'multiply',
        }}
      />
    </>
  );
};
