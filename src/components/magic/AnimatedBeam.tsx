import React, { useEffect, useId, useRef, useState } from 'react';
import { Building2, Database, FileSpreadsheet, FlaskConical, Globe2, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { cn } from '../../utils/format';
import { Ripple } from './AtmosphereEffects';
import { MagicCard } from './MagicSurfaces';

interface BeamPath {
  d: string;
  reverse?: boolean;
  delay: string;
}

/**
 * AnimatedBeam Architecture Hub inspired by Magic UI's Animated Beam:
 * Measures real node coordinates inside the grid and draws glowing curved SVG paths
 * with flowing neon amber/emerald/cyan light pulses converging through the UVMR Core.
 */
export const BeamedArchitectureCanvas: React.FC<{ activeStageIndex: number }> = ({ activeStageIndex }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const leftRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rightRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [paths, setPaths] = useState<BeamPath[]>([]);
  const [size, setSize] = useState({ w: 600, h: 360 });
  const uid = useId().replace(/:/g, '');

  const leftNodes = [
    { icon: Building2, title: 'Global Publishers', sub: 'Syndicated Research' },
    { icon: FlaskConical, title: '15 Core Verticals', sub: 'Industry Coverage' },
    { icon: ShieldCheck, title: 'Clear Report Scope', sub: 'Coverage & Details' },
  ];

  const rightNodes = [
    { icon: FileSpreadsheet, title: 'Published Reports', sub: 'Direct Access' },
    { icon: Lock, title: 'Sample Requests', sub: 'Pre-Purchase Review' },
    { icon: Database, title: 'Single Contact', sub: 'Direct Procurement' },
  ];

  useEffect(() => {
    const compute = () => {
      const box = containerRef.current;
      const hub = centerRef.current;
      if (!box || !hub) return;

      const bRect = box.getBoundingClientRect();
      const hRect = hub.getBoundingClientRect();
      const cx = hRect.left - bRect.left + hRect.width / 2;
      const cy = hRect.top - bRect.top + hRect.height / 2;

      setSize({ w: bRect.width, h: bRect.height });

      const computed: BeamPath[] = [];

      leftRefs.current.forEach((node, idx) => {
        if (!node) return;
        const r = node.getBoundingClientRect();
        const sx = r.left - bRect.left + r.width;
        const sy = r.top - bRect.top + r.height / 2;
        const midX = (sx + cx) / 2;
        computed.push({
          d: `M ${sx} ${sy} C ${midX} ${sy}, ${midX} ${cy}, ${cx} ${cy}`,
          delay: `${idx * 0.7}s`,
        });
      });

      rightRefs.current.forEach((node, idx) => {
        if (!node) return;
        const r = node.getBoundingClientRect();
        const ex = r.left - bRect.left;
        const ey = r.top - bRect.top + r.height / 2;
        const midX = (cx + ex) / 2;
        computed.push({
          d: `M ${cx} ${cy} C ${midX} ${cy}, ${midX} ${ey}, ${ex} ${ey}`,
          delay: `${0.4 + idx * 0.7}s`,
          reverse: idx % 2 === 1,
        });
      });

      setPaths(computed);
    };

    compute();
    const ro = new ResizeObserver(compute);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', compute);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', compute);
    };
  }, [activeStageIndex]);

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-[370px] rounded-2xl uvmr-liquid-glass p-5 sm:p-7 flex flex-col justify-between overflow-hidden"
    >
      <div className="relative z-20 flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
        <span className="inline-flex items-center gap-2 text-xs font-mono-telemetry font-bold text-[var(--accent-emerald)]">
          <span className="w-2 h-2 rounded-full bg-[var(--accent-emerald)] uvmr-pulse-dot" />
          <span>PUBLISHER PARTNER MODEL</span>
        </span>
        <span className="text-[0.68rem] font-mono-telemetry text-[var(--text-muted)]">
          STEP 0{activeStageIndex + 1}
        </span>
      </div>

      {/* SVG Animated Beams Layer */}
      <svg
        width={size.w}
        height={size.h}
        viewBox={`0 0 ${size.w} ${size.h}`}
        className="absolute inset-0 pointer-events-none z-10"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`beam-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(148,163,184,0)" />
            <stop offset="45%" stopColor="var(--accent-crimson)" stopOpacity="0.9" />
            <stop offset="78%" stopColor="var(--text-primary)" stopOpacity="0.85" />
            <stop offset="100%" stopColor="var(--accent-emerald)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {paths.map((p, i) => (
          <g key={i}>
            <path d={p.d} fill="none" stroke="var(--border-strong)" strokeWidth="1.5" strokeOpacity="0.45" />
            <path
              d={p.d}
              fill="none"
              stroke={`url(#beam-grad-${uid})`}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeDasharray="48 220"
            >
              <animate
                attributeName="stroke-dashoffset"
                from={p.reverse ? '-268' : '268'}
                to={p.reverse ? '268' : '-268'}
                dur="3.2s"
                begin={p.delay}
                repeatCount="indefinite"
              />
            </path>
          </g>
        ))}
      </svg>

      {/* Nodes Grid */}
      <div className="relative z-20 grid grid-cols-3 gap-3 sm:gap-5 items-center my-auto py-4">
        {/* Left Source Nodes */}
        <div className="space-y-4">
          {leftNodes.map((n, idx) => {
            const Icon = n.icon;
            const highlighted = activeStageIndex === idx || activeStageIndex === 0;
            return (
              <div
                key={n.title}
                ref={(el) => {
                  leftRefs.current[idx] = el;
                }}
              >
                <MagicCard
                  liquidGlass
                  className={cn(
                    'p-3 transition-all',
                    highlighted && 'border-[var(--accent-emerald)] shadow-[var(--shadow-neon-emerald)]'
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 hidden sm:block">
                      <p className="text-xs font-bold text-[var(--text-primary)] truncate">{n.title}</p>
                      <p className="text-[0.65rem] text-[var(--text-muted)] truncate">{n.sub}</p>
                    </div>
                  </div>
                </MagicCard>
              </div>
            );
          })}
        </div>

        {/* Center Ripple UVMR Core */}
        <div className="flex flex-col items-center justify-center relative py-10">
          <Ripple rings={3} baseSize={90} stepSize={48} />
          <div
            ref={centerRef}
            className="relative z-20 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl uvmr-liquid-glass-strong border border-[var(--border-strong)] ring-1 ring-[var(--accent-crimson)]/40 flex flex-col items-center justify-center text-center shadow-[var(--shadow-md)]"
          >
            <Globe2 className="w-7 h-7 text-[var(--text-primary)] mb-1" />
            <span className="text-[0.62rem] font-mono-telemetry font-bold tracking-wider text-[var(--text-primary)]">
              UVMR GROUP
            </span>
          </div>
        </div>

        {/* Right Output Nodes */}
        <div className="space-y-4">
          {rightNodes.map((n, idx) => {
            const Icon = n.icon;
            const highlighted = activeStageIndex === 3 || activeStageIndex === idx;
            return (
              <div
                key={n.title}
                ref={(el) => {
                  rightRefs.current[idx] = el;
                }}
              >
                <MagicCard
                  liquidGlass
                  className={cn(
                    'p-3 transition-all',
                    highlighted && 'border-[var(--border-strong)] ring-1 ring-[var(--accent-crimson)]/45'
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 hidden sm:block">
                      <p className="text-xs font-bold text-[var(--text-primary)] truncate">{n.title}</p>
                      <p className="text-[0.65rem] text-[var(--text-muted)] truncate">{n.sub}</p>
                    </div>
                  </div>
                </MagicCard>
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative z-20 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-[0.7rem] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
          <span>Direct access to syndicated global research</span>
        </span>
        <span className="font-mono-telemetry text-[var(--accent-emerald)] font-bold">PUBLISHER PARTNER</span>
      </div>
    </div>
  );
};
