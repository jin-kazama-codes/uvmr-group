import React, { useId, useState } from 'react';
import type { MarketStatPoint } from '../../types/domain';
import { cn } from '../../utils/format';

/* ======================== 1. MARKET TRAJECTORY (AREA + BAR) ======================== */
interface MarketTrajectoryChartProps {
  data: MarketStatPoint[];
  unit?: string;
  title?: string;
  mode?: 'area' | 'bar';
  height?: number;
  mockDisclaimer?: boolean;
}

export const MarketTrajectoryChart: React.FC<MarketTrajectoryChartProps> = ({
  data,
  unit = 'USD Billion',
  title,
  mode: initialMode = 'area',
  height = 280,
  mockDisclaimer = true,
}) => {
  const [mode, setMode] = useState<'area' | 'bar'>(initialMode);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const gradId = useId();

  if (!data || data.length === 0) {
    return (
      <div className="p-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-center text-xs text-[var(--text-muted)]">
        No time-series points configured yet. Add Year and Value rows to render live chart telemetry.
      </div>
    );
  }

  const w = 680;
  const h = height;
  const pad = { top: 26, right: 24, bottom: 38, left: 54 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  const maxVal = Math.max(...data.map((d) => d.value), 1) * 1.12;
  const minVal = 0;

  const getX = (idx: number) =>
    data.length === 1 ? pad.left + plotW / 2 : pad.left + (idx / (data.length - 1)) * plotW;
  const getY = (val: number) => pad.top + plotH - ((val - minVal) / (maxVal - minVal)) * plotH;

  const points = data.map((d, idx) => ({ x: getX(idx), y: getY(d.value), ...d }));
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`
      : '';

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Number((minVal + t * (maxVal - minVal)).toFixed(1)));
  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : points[points.length - 1];

  return (
    <div className="uvmr-liquid-glass rounded-2xl p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {title && <h4 className="text-sm font-display font-bold text-[var(--text-primary)]">{title}</h4>}
          <p className="text-xs text-[var(--text-muted)]">
            Unit: <span className="font-mono-telemetry font-semibold text-[var(--text-secondary)]">{unit}</span>
            {mockDisclaimer && ' • Phase 1 Simulated Mock Series'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-right mr-2 hidden sm:block">
            <span className="text-[0.68rem] uppercase tracking-wider text-[var(--text-muted)] block">
              {activePoint.year} Valuation
            </span>
            <span className="text-sm font-bold font-mono-telemetry text-[var(--accent-crimson)]">
              {activePoint.value.toLocaleString()} {unit.split(' ')[0]}
            </span>
          </div>
          <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setMode('area')}
              className={cn(
                'px-2.5 py-1 rounded-md font-semibold transition-colors',
                mode === 'area' ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
              )}
            >
              Trajectory
            </button>
            <button
              type="button"
              onClick={() => setMode('bar')}
              className={cn(
                'px-2.5 py-1 rounded-md font-semibold transition-colors',
                mode === 'bar' ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
              )}
            >
              Bars
            </button>
          </div>
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto block" role="img" aria-label={title || 'Market trajectory chart'}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-crimson)" stopOpacity="0.34" />
              <stop offset="100%" stopColor="var(--accent-crimson)" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid & Y Labels */}
          {yTicks.map((tick, i) => {
            const y = getY(tick);
            return (
              <g key={i}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={w - pad.right}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeDasharray={i === 0 ? undefined : '4 4'}
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="var(--text-muted)"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                >
                  {tick >= 1000 ? `${(tick / 1000).toFixed(1)}k` : tick}
                </text>
              </g>
            );
          })}

          {mode === 'area' ? (
            <>
              <path d={areaPath} fill={`url(#${gradId})`} />
              <path
                d={linePath}
                fill="none"
                stroke="var(--accent-crimson)"
                strokeWidth="2.8"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {points.map((pt, idx) => {
                const isActive = hoveredIdx === idx;
                return (
                  <g
                    key={pt.year}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 6.5 : 4.2}
                      fill={isActive ? 'var(--accent-cyan)' : 'var(--accent-crimson)'}
                      stroke="var(--bg-card)"
                      strokeWidth="2"
                    />
                    <rect x={pt.x - 16} y={pad.top} width="32" height={plotH} fill="transparent" />
                  </g>
                );
              })}
            </>
          ) : (
            points.map((pt, idx) => {
              const barW = Math.min(38, Math.max(14, (plotW / data.length) * 0.58));
              const xCenter = pad.left + ((idx + 0.5) / data.length) * plotW;
              const barH = pad.top + plotH - pt.y;
              const isActive = hoveredIdx === idx;
              return (
                <g
                  key={pt.year}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={xCenter - barW / 2}
                    y={pt.y}
                    width={barW}
                    height={Math.max(2, barH)}
                    rx="5"
                    fill={isActive ? 'var(--accent-cyan)' : 'var(--accent-crimson)'}
                    opacity={isActive ? 1 : 0.85}
                  />
                </g>
              );
            })
          )}

          {/* X Axis Labels */}
          {points.map((pt, idx) => {
            const xPos =
              mode === 'bar' ? pad.left + ((idx + 0.5) / data.length) * plotW : pt.x;
            return (
              <text
                key={`x-${pt.year}`}
                x={xPos}
                y={h - 12}
                textAnchor="middle"
                fill={hoveredIdx === idx ? 'var(--text-primary)' : 'var(--text-muted)'}
                fontSize="11"
                fontWeight={hoveredIdx === idx ? '700' : '500'}
                fontFamily="var(--font-mono)"
              >
                {pt.year}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

/* ======================== 2. DUAL SERIES REVENUE / SALES CHART ======================== */
export interface DualSeriesPoint {
  label: string;
  primary: number;
  secondary: number;
}

export const DualSeriesChart: React.FC<{
  data: DualSeriesPoint[];
  primaryLabel: string;
  secondaryLabel: string;
  unitPrefix?: string;
}> = ({ data, primaryLabel, secondaryLabel, unitPrefix = '$' }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const w = 640;
  const h = 240;
  const pad = { top: 20, right: 20, bottom: 34, left: 54 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  const maxVal = Math.max(...data.flatMap((d) => [d.primary, d.secondary]), 1) * 1.15;

  const active = hoverIdx !== null ? data[hoverIdx] : data[data.length - 1];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span className="w-2.5 h-2.5 rounded-sm bg-[var(--accent-crimson)]" />
            {primaryLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span className="w-2.5 h-2.5 rounded-sm bg-[var(--accent-cyan)]" />
            {secondaryLabel}
          </span>
        </div>
        {active && (
          <div className="font-mono-telemetry text-[var(--text-primary)] font-semibold">
            {active.label}: {unitPrefix}
            {active.primary.toLocaleString()} / {unitPrefix}
            {active.secondary.toLocaleString()}
          </div>
        )}
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto block">
        {[0, 0.33, 0.66, 1].map((t, i) => {
          const val = Math.round(maxVal * t);
          const y = pad.top + plotH - t * plotH;
          return (
            <g key={i}>
              <line x1={pad.left} y1={y} x2={w - pad.right} y2={y} stroke="var(--border-subtle)" strokeDasharray="3 3" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" fill="var(--text-muted)" fontSize="10.5" fontFamily="var(--font-mono)">
                {unitPrefix}{val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
              </text>
            </g>
          );
        })}

        {data.map((d, idx) => {
          const groupW = plotW / data.length;
          const x0 = pad.left + idx * groupW + groupW * 0.2;
          const barW = Math.min(18, groupW * 0.26);
          const h1 = (d.primary / maxVal) * plotH;
          const h2 = (d.secondary / maxVal) * plotH;
          return (
            <g
              key={d.label}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={x0}
                y={pad.top + plotH - h1}
                width={barW}
                height={Math.max(2, h1)}
                rx="3"
                fill="var(--accent-crimson)"
                opacity={hoverIdx === idx ? 1 : 0.85}
              />
              <rect
                x={x0 + barW + 4}
                y={pad.top + plotH - h2}
                width={barW}
                height={Math.max(2, h2)}
                rx="3"
                fill="var(--accent-cyan)"
                opacity={hoverIdx === idx ? 1 : 0.85}
              />
              <text
                x={x0 + barW}
                y={h - 10}
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="10.5"
                fontFamily="var(--font-mono)"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ======================== 3. HORIZONTAL BAR RANKING / FUNNEL ======================== */
export interface HorizontalBarItem {
  label: string;
  value: number;
  displayValue: string;
  sublabel?: string;
  color?: string;
}

export const HorizontalBarChart: React.FC<{
  items: HorizontalBarItem[];
  className?: string;
}> = ({ items, className }) => {
  const maxVal = Math.max(...items.map((i) => i.value), 1);

  return (
    <div className={cn('space-y-3', className)}>
      {items.map((item, idx) => {
        const pct = Math.max(4, Math.round((item.value / maxVal) * 100));
        return (
          <div key={`${item.label}-${idx}`} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[var(--text-primary)] truncate">{item.label}</span>
              <span className="font-mono-telemetry font-bold text-[var(--text-secondary)] shrink-0">
                {item.displayValue}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  backgroundColor: item.color ?? (idx === 0 ? 'var(--accent-crimson)' : 'var(--accent-cyan)'),
                }}
              />
            </div>
            {item.sublabel && <p className="text-[0.68rem] text-[var(--text-muted)]">{item.sublabel}</p>}
          </div>
        );
      })}
    </div>
  );
};

/* ======================== 4. DONUT / RING DISTRIBUTION ======================== */
export interface DonutSlice {
  label: string;
  value: number;
  displayValue: string;
  color: string;
}

export const DonutBreakdownChart: React.FC<{
  slices: DonutSlice[];
  centerLabel: string;
  centerValue: string;
}> = ({ slices, centerLabel, centerValue }) => {
  const total = Math.max(
    slices.reduce((acc, s) => acc + s.value, 0),
    1
  );
  const r = 56;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-40 h-40 shrink-0">
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
          <circle cx="70" cy="70" r={r} fill="none" stroke="var(--bg-subtle)" strokeWidth="16" />
          {slices.map((slice) => {
            const len = (slice.value / total) * c;
            const dash = `${len} ${c - len}`;
            const currentOffset = offset;
            offset += len;
            return (
              <circle
                key={slice.label}
                cx="70"
                cy="70"
                r={r}
                fill="none"
                stroke={slice.color}
                strokeWidth="16"
                strokeDasharray={dash}
                strokeDashoffset={-currentOffset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
          <span className="text-[0.65rem] uppercase tracking-wider text-[var(--text-muted)]">{centerLabel}</span>
          <span className="text-base font-display font-bold font-mono-telemetry text-[var(--text-primary)]">
            {centerValue}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {slices.map((s) => (
          <div key={s.label} className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
              <span>{s.label}</span>
            </span>
            <span className="font-mono-telemetry font-bold text-[var(--text-primary)]">{s.displayValue}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
