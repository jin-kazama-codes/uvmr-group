import React from 'react';
import { cn } from '../../utils/format';

interface MarqueeRowProps {
  children: React.ReactNode;
  direction?: 'left' | 'right';
  durationSec?: number;
  paused?: boolean;
  className?: string;
}

/**
 * Infinite continuous Marquee track supporting two-way opposing rows,
 * hover/focus pause, and accessible aria-hidden duplicate track.
 */
export const MarqueeRow: React.FC<MarqueeRowProps> = ({
  children,
  direction = 'left',
  durationSec = 42,
  paused = false,
  className,
}) => {
  return (
    <div
      className={cn(
        'relative overflow-hidden uvmr-marquee-group',
        paused && 'uvmr-marquee-paused',
        className
      )}
      style={{
        maskImage: 'linear-gradient(to right, transparent, black 7%, black 93%, transparent)',
        WebkitMaskImage: 'linear-gradient(to right, transparent, black 7%, black 93%, transparent)',
      }}
    >
      <div
        className={cn(
          direction === 'left' ? 'uvmr-marquee-track-left' : 'uvmr-marquee-track-right',
          'gap-4 py-1'
        )}
        style={{ '--marquee-duration': `${durationSec}s` } as React.CSSProperties}
      >
        <div className="flex items-stretch gap-4 shrink-0">{children}</div>
        <div className="flex items-stretch gap-4 shrink-0" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
};
