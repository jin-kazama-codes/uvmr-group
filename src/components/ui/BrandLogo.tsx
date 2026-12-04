import React from 'react';
import { cn } from '../../utils/format';

interface BrandLogoProps {
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  inverted?: boolean;
}

const STANDARD_SUBTITLES = new Set(['', 'B2B AGGREGATOR', 'PUBLISHER PARTNER']);

export const BrandLogo: React.FC<BrandLogoProps> = ({
  subtitle = 'PUBLISHER PARTNER',
  size = 'md',
  className,
  inverted = false,
}) => {
  const sizeClass = {
    sm: 'h-9 w-[142px]',
    md: 'h-9 w-[142px] sm:h-11 sm:w-[172px]',
    lg: 'h-12 w-[188px] sm:h-14 sm:w-[218px]',
  }[size];

  const portalLabel = subtitle && !STANDARD_SUBTITLES.has(subtitle.toUpperCase()) ? subtitle : null;

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none shrink-0', className)}>
      <span
        className={cn(
          'relative inline-flex items-center justify-center overflow-hidden rounded-xl border bg-[#f7f7f7] px-1.5 py-0.5 shadow-[var(--shadow-sm)] transition-transform duration-200 hover:scale-[1.015]',
          inverted ? 'border-white/30' : 'border-[var(--border-subtle)] dark:border-white/20',
          sizeClass
        )}
      >
        <img
          src="/assets/images/uvmr-appbar-logo.jpeg"
          alt="UVMR Group — Publisher Partner"
          className="w-full h-full object-contain object-center"
        />
      </span>

      {portalLabel && (
        <span
          className={cn(
            'hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[0.6rem] font-mono-telemetry font-bold tracking-[0.16em] uppercase whitespace-nowrap',
            inverted
              ? 'border-white/20 bg-white/10 text-slate-200'
              : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/80 text-[var(--text-secondary)]'
          )}
        >
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full bg-[var(--accent-crimson)] shadow-[0_0_6px_var(--accent-crimson)]"
          />
          {portalLabel}
        </span>
      )}
    </span>
  );
};
