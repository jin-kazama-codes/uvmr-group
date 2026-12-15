import React, { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/format';

/* ======================== 1. AURORA TEXT ======================== */
export const AuroraText: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => (
  <span className={cn('uvmr-aurora-text inline-block', className)}>{children}</span>
);

/* ======================== 2. HYPER TEXT ======================== */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&';

export const HyperText: React.FC<{
  text: string;
  className?: string;
  triggerOnHover?: boolean;
}> = ({ text, className, triggerOnHover = true }) => {
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<number | null>(null);

  const scramble = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(text);
      return;
    }
    if (timerRef.current) window.clearInterval(timerRef.current);
    let iteration = 0;
    timerRef.current = window.setInterval(() => {
      setDisplay(
        text
          .split('')
          .map((ch, idx) => {
            if (ch === ' ' || ch === '-' || ch === '.') return ch;
            if (idx < iteration) return text[idx];
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join('')
      );
      iteration += 0.55;
      if (iteration >= text.length) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setDisplay(text);
      }
    }, 28);
  }, [text]);

  useEffect(() => {
    scramble();
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [scramble]);

  return (
    <span
      onMouseEnter={triggerOnHover ? scramble : undefined}
      className={cn('font-mono-telemetry inline-block', className)}
    >
      {display}
    </span>
  );
};

/* ======================== 3. WORD ROTATE ======================== */
export const WordRotate: React.FC<{
  words: string[];
  intervalMs?: number;
  className?: string;
}> = ({ words, intervalMs = 2600, className }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (words.length <= 1) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [words, intervalMs]);

  return (
    <span className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em]">
      <span key={words[index]} className={cn('inline-block uvmr-word-rotate-enter', className)}>
        {words[index]}
      </span>
    </span>
  );
};

/* ======================== 4. NUMBER TICKER ======================== */
export const NumberTicker: React.FC<{
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  durationMs?: number;
  className?: string;
}> = ({ value, prefix = '', suffix = '', decimals = 0, durationMs = 1100, className }) => {
  const [current, setCurrent] = useState(value);
  const currentRef = useRef(value);
  currentRef.current = current;
  const elRef = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setCurrent(value);
      return;
    }

    const animateTo = (fromVal: number, toVal: number, dur: number) => {
      let startTs: number | null = null;
      let raf = 0;
      const step = (ts: number) => {
        if (startTs === null) startTs = ts;
        const p = Math.min(1, (ts - startTs) / dur);
        const eased = 1 - Math.pow(1 - p, 4);
        setCurrent(fromVal + (toVal - fromVal) * eased);
        if (p < 1) {
          raf = requestAnimationFrame(step);
        } else {
          setCurrent(toVal);
        }
      };
      raf = requestAnimationFrame(step);
      return () => cancelAnimationFrame(raf);
    };

    if (hasAnimated.current) {
      return animateTo(currentRef.current, value, Math.min(420, durationMs));
    }

    const node = elRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      hasAnimated.current = true;
      return animateTo(0, value, durationMs);
    }

    let cleanupAnim: (() => void) | undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          cleanupAnim = animateTo(0, value, durationMs);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(node);

    return () => {
      io.disconnect();
      cleanupAnim?.();
    };
  }, [value, durationMs]);

  const formatted =
    decimals > 0
      ? current.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : Math.round(current).toLocaleString('en-US');

  return (
    <span ref={elRef} className={cn('font-mono-telemetry tabular-nums', className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
