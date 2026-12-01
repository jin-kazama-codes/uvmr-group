import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../utils/format';

/* ======================== 1. MAGIC CARD (AMBER-GREEN BACKLIT SPOTLIGHT) ======================== */
interface MagicCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  liquidGlass?: boolean;
}

export const MagicCard: React.FC<MagicCardProps> = ({
  children,
  className,
  liquidGlass = false,
  onMouseMove,
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: -200, y: -200, active: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      setCoords({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
    }
    onMouseMove?.(e);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setCoords((c) => ({ ...c, active: false }))}
      className={cn(
        'relative rounded-2xl overflow-hidden group transition-all duration-300',
        liquidGlass ? 'uvmr-liquid-glass' : 'uvmr-card',
        className
      )}
      {...rest}
    >
      {/* Subtle Backlit Amber -> Emerald Cursor Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${coords.x}px ${coords.y}px, rgba(212, 166, 86, 0.08), rgba(34, 197, 139, 0.06) 45%, transparent 78%)`,
        }}
      />
      {/* Crisp Border Highlight on Hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: coords.active ? 1 : 0,
          padding: '1px',
          background: `radial-gradient(240px circle at ${coords.x}px ${coords.y}px, rgba(212, 166, 86, 0.42), rgba(34, 197, 139, 0.36) 45%, transparent 72%)`,
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

/* ======================== 2. BORDER BEAM ======================== */
export const BorderBeam: React.FC<{
  children: React.ReactNode;
  className?: string;
  roundedClass?: string;
}> = ({ children, className, roundedClass = 'rounded-2xl' }) => (
  <div className={cn('relative p-[1.5px] overflow-hidden', roundedClass, className)}>
    <div aria-hidden="true" className="uvmr-border-beam-glow opacity-85" />
    <div className={cn('relative z-10 w-full h-full bg-[var(--bg-elevated)]', roundedClass)}>{children}</div>
  </div>
);

/* ======================== 3. SHIMMER BUTTON ======================== */
interface ShimmerButtonBaseProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'crimson' | 'emerald' | 'glass';
}

type ShimmerButtonProps =
  | (ShimmerButtonBaseProps & { to: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>)
  | (ShimmerButtonBaseProps & { to?: undefined } & React.ButtonHTMLAttributes<HTMLButtonElement>);

export const ShimmerButton: React.FC<ShimmerButtonProps> = (props) => {
  const { children, className, variant = 'crimson' } = props;

  const variantCls = {
    crimson:
      'bg-gradient-to-r from-[var(--accent-crimson)] via-[#ff4b63] to-[var(--accent-crimson)] text-white shadow-[var(--shadow-crimson)]',
    emerald:
      'bg-gradient-to-r from-[#059669] via-[#10b981] to-[#059669] text-white shadow-[var(--shadow-neon-emerald)]',
    glass:
      'uvmr-liquid-glass text-[var(--text-primary)] hover:border-[var(--accent-emerald)]',
  }[variant];

  const baseCls = cn(
    'relative overflow-hidden inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold tracking-tight transition-transform active:scale-[0.98]',
    variantCls,
    className
  );

  if ('to' in props && props.to) {
    const { to, variant: _v, className: _c, children: _ch, ...rest } = props;
    return (
      <Link to={to} className={baseCls} {...rest}>
        <span aria-hidden="true" className="uvmr-shimmer-sweep" />
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      </Link>
    );
  }

  const { variant: _v, className: _c, children: _ch, type = 'button', ...btnRest } =
    props as ShimmerButtonBaseProps & React.ButtonHTMLAttributes<HTMLButtonElement>;

  return (
    <button type={type} className={baseCls} {...btnRest}>
      <span aria-hidden="true" className="uvmr-shimmer-sweep" />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
};
