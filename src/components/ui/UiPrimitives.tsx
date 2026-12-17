import React, { createContext, useCallback, useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronLeft, ChevronRight, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '../../utils/format';
import { MagicCard } from '../magic/MagicSurfaces';
import { NumberTicker } from '../magic/TextAnimations';

/* ======================== TOAST SYSTEM ======================== */
export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'error' | 'info';
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto uvmr-card p-3.5 shadow-lg flex items-start gap-3 border-l-4"
            style={{
              borderLeftColor:
                t.variant === 'error'
                  ? 'var(--accent-crimson)'
                  : t.variant === 'info'
                    ? 'var(--accent-cyan)'
                    : 'var(--accent-emerald)',
            }}
          >
            {t.variant === 'error' ? (
              <AlertCircle className="w-5 h-5 text-[var(--accent-crimson)] shrink-0 mt-0.5" />
            ) : t.variant === 'info' ? (
              <Info className="w-5 h-5 text-[var(--accent-cyan)] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[var(--accent-emerald)] shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-[var(--text-primary)]">{t.title}</div>
              {t.description && <div className="text-xs text-[var(--text-muted)] mt-0.5">{t.description}</div>}
            </div>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
              aria-label="Dismiss notification"
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

/* ======================== STATUS BADGE ======================== */
type BadgeTone = 'neutral' | 'crimson' | 'emerald' | 'cyan' | 'amber' | 'navy';

export const StatusBadge: React.FC<{
  children: React.ReactNode;
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
}> = ({ children, tone = 'neutral', dot = false, className }) => {
  const styles: Record<BadgeTone, string> = {
    neutral: 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
    crimson: 'bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)] border-[var(--accent-crimson)]/30',
    emerald: 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] border-[var(--accent-emerald)]/30',
    cyan: 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] border-[var(--accent-cyan)]/30',
    amber: 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] border-[var(--accent-amber)]/30',
    navy: 'bg-[var(--accent-navy-soft)] text-[var(--accent-navy)] border-[var(--accent-navy)]/30',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[0.72rem] font-semibold border whitespace-nowrap',
        styles[tone],
        className
      )}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
};

/* ======================== BUTTON ======================== */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  children,
  ...rest
}) => {
  const variants = {
    primary:
      'bg-[var(--accent-crimson)] text-white hover:bg-[var(--accent-crimson-hover)] shadow-[var(--shadow-crimson)] border border-transparent',
    secondary:
      'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-card)] border border-[var(--border-strong)]',
    outline:
      'bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] border border-[var(--border-strong)]',
    ghost: 'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] border border-transparent',
    danger: 'bg-red-600 text-white hover:bg-red-700 border border-transparent',
  }[variant];

  const sizes = {
    sm: 'px-3 py-1.5 text-xs min-h-[34px] rounded-lg',
    md: 'px-4 py-2.5 text-sm min-h-[42px] rounded-xl',
    lg: 'px-6 py-3 text-base min-h-[48px] rounded-xl',
  }[size];

  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed',
        variants,
        sizes,
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
};

/* ======================== KPI STAT CARD ======================== */
export const KpiCard: React.FC<{
  label: string;
  value: string | number;
  delta?: string;
  deltaPositive?: boolean;
  icon?: React.ReactNode;
  sublabel?: string;
  accent?: BadgeTone;
}> = ({ label, value, delta, deltaPositive = true, icon, sublabel, accent = 'cyan' }) => {
  const iconBg: Record<BadgeTone, string> = {
    neutral: 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
    crimson: 'bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)]',
    emerald: 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]',
    cyan: 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]',
    amber: 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]',
    navy: 'bg-[var(--accent-navy-soft)] text-[var(--accent-navy)]',
  };

  return (
    <MagicCard liquidGlass className="p-5 flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.68rem] font-display font-bold uppercase tracking-wider text-[var(--text-muted)]">{label}</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] font-mono-telemetry">
            {typeof value === 'number' ? <NumberTicker value={value} /> : value}
          </p>
        </div>
        {icon && (
          <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm', iconBg[accent])}>
            {icon}
          </div>
        )}
      </div>
      {(delta || sublabel) && (
        <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-[var(--border-subtle)]">
          {delta && (
            <span className={deltaPositive ? 'text-[var(--accent-emerald)] font-semibold' : 'text-[var(--accent-crimson)] font-semibold'}>
              {delta}
            </span>
          )}
          {sublabel && <span className="text-[var(--text-muted)] truncate">{sublabel}</span>}
        </div>
      )}
    </MagicCard>
  );
};

/* ======================== BREADCRUMBS ======================== */
export interface Crumb {
  label: string;
  to?: string;
}

export const Breadcrumbs: React.FC<{ items: Crumb[]; className?: string }> = ({ items, className }) => (
  <nav aria-label="Breadcrumb" className={cn('text-xs text-[var(--text-muted)]', className)}>
    <ol className="flex flex-wrap items-center gap-1.5">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            {idx > 0 && <span aria-hidden="true" className="opacity-50">/</span>}
            {item.to && !isLast ? (
              <Link to={item.to} className="hover:text-[var(--text-primary)] transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'text-[var(--text-primary)] font-medium truncate max-w-[42ch]' : ''}>
                {item.label}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);

/* ======================== PAGINATION ======================== */
export const Pagination: React.FC<{
  page: number;
  totalPages: number;
  onPageChange: (next: number) => void;
  pageSize?: number;
  pageSizeOptions?: number[];
  onPageSizeChange?: (size: number) => void;
}> = ({ page, totalPages, onPageChange, pageSize, pageSizeOptions, onPageSizeChange }) => {
  if (totalPages <= 1 && !pageSizeOptions?.length) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mt-6">
      {pageSizeOptions && pageSizeOptions.length > 0 && onPageSizeChange ? (
        <div className="flex items-center gap-2 text-xs">
          <span className="text-[var(--text-muted)] font-semibold">Show</span>
          <select
            aria-label="Entries per page"
            value={pageSize ?? pageSizeOptions[0]}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="uvmr-select !w-auto !min-h-[34px] !py-1 text-xs font-semibold"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <span className="text-[var(--text-muted)]">per page</span>
        </div>
      ) : (
        <div />
      )}

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] inline-flex items-center justify-center text-[var(--text-secondary)] disabled:opacity-40 hover:border-[var(--border-strong)]"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {pages.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={p === page ? 'page' : undefined}
              className={cn(
                'min-w-9 h-9 px-2.5 rounded-lg text-xs font-semibold border transition-colors',
                p === page
                  ? 'bg-[var(--accent-crimson)] text-white border-[var(--accent-crimson)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
              )}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] inline-flex items-center justify-center text-[var(--text-secondary)] disabled:opacity-40 hover:border-[var(--border-strong)]"
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </nav>
      )}
    </div>
  );
};

/* ======================== EMPTY STATE & SKELETON ======================== */
export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="uvmr-card p-10 text-center flex flex-col items-center justify-center gap-3">
    {icon && (
      <div className="w-12 h-12 rounded-2xl bg-[var(--bg-subtle)] text-[var(--text-muted)] flex items-center justify-center">
        {icon}
      </div>
    )}
    <h3 className="text-lg font-display font-bold text-[var(--text-primary)]">{title}</h3>
    <p className="text-sm text-[var(--text-muted)] max-w-md">{description}</p>
    {action && <div className="mt-2">{action}</div>}
  </div>
);

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className }) => (
  <div
    className={cn(
      'animate-pulse rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]',
      className
    )}
    aria-hidden="true"
  />
);
