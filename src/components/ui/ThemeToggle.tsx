import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../theme/ThemeProvider';
import type { ThemePreference } from '../../types/domain';
import { cn } from '../../utils/format';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ compact = false, className }) => {
  const { preference, resolvedTheme, toggleTheme } = useTheme();
  const nextLabel = resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={nextLabel}
      title={`${nextLabel} (currently ${resolvedTheme}${preference === 'system' ? ', system' : ''})`}
      className={cn(
        'inline-flex items-center justify-center gap-2 min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors',
        compact ? 'w-10 px-0' : '',
        className
      )}
    >
      {resolvedTheme === 'dark' ? (
        <Sun className="w-4 h-4 text-[var(--accent-amber)]" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4 text-[var(--accent-navy)]" aria-hidden="true" />
      )}
      {!compact && (
        <span className="hidden xl:inline capitalize">
          {resolvedTheme === 'dark' ? 'Dark' : 'Light'}
        </span>
      )}
    </button>
  );
};

export const ThemeSelectorTriState: React.FC<{ className?: string }> = ({ className }) => {
  const { preference, resolvedTheme, setPreference } = useTheme();

  const options: { value: ThemePreference; label: string; icon: React.ReactNode }[] = [
    { value: 'system', label: `System (${resolvedTheme})`, icon: <Monitor className="w-4 h-4" /> },
    { value: 'light', label: 'Light', icon: <Sun className="w-4 h-4" /> },
    { value: 'dark', label: 'Dark', icon: <Moon className="w-4 h-4" /> },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="Color theme preference"
      className={cn('inline-flex flex-wrap gap-2 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]', className)}
    >
      {options.map((opt) => {
        const active = preference === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setPreference(opt.value)}
            className={cn(
              'inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all',
              active
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm border border-[var(--border-strong)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            )}
          >
            {opt.icon}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
};
