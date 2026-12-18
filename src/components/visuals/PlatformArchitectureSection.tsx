import React, { useEffect, useState } from 'react';
import { FileText, Lock, Pause, Play, ShieldCheck } from 'lucide-react';
import { cn } from '../../utils/format';
import { BeamedArchitectureCanvas } from '../magic/AnimatedBeam';
import { AuroraText } from '../magic/TextAnimations';
import { MagicCard } from '../magic/MagicSurfaces';
import { StatusBadge } from '../ui/UiPrimitives';

const STAGES = [
  {
    num: '01',
    title: 'Centralized Exploration',
    desc: 'Search and compare syndicated market research reports from multiple global publishers on a single platform.',
  },
  {
    num: '02',
    title: 'Cross-Industry Coverage',
    desc: 'Browse organized industry categories across 15 core verticals covering global and regional markets.',
  },
  {
    num: '03',
    title: 'Transparent Report Selection',
    desc: 'Review report titles, coverage details, and publisher information clearly to choose studies that match your requirements.',
  },
  {
    num: '04',
    title: 'Streamlined Procurement',
    desc: 'Simplify sample requests, licensing queries, and report purchasing through one point of contact instead of coordinating with multiple vendors.',
  },
];

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Original Publisher Reports',
    desc: 'Reports are sourced directly from their original global research publishers, keeping all published research and data intact.',
  },
  {
    icon: Lock,
    title: 'Client Confidentiality',
    desc: 'All report inquiries, sample requests, and corporate contact details are handled confidentially throughout the evaluation and purchasing process.',
  },
  {
    icon: FileText,
    title: 'Transparent Scope & Licensing',
    desc: 'Clear visibility into report scope, coverage details, and licensing options so teams can evaluate each study before purchasing.',
  },
];

export const PlatformArchitectureSection: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % STAGES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section id="platform" className="py-16 sm:py-24 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] relative overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Block 1: AnimatedBeam Platform Architecture */}
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <StatusBadge
                tone="crimson"
                className="px-3.5 py-1 font-bold tracking-wider !bg-[var(--accent-crimson)] !text-white !border-transparent shadow-[0_6px_16px_rgba(200,30,50,0.28)]"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />
                <span className="font-mono-telemetry text-[0.68rem]">WHY CHOOSE UVMR GROUP</span>
              </StatusBadge>
              <h2 className="mt-2.5 text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)]">
                Unified Access to <AuroraText>Global Market Research</AuroraText>
              </h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Access syndicated reports from global research publishers across 15 core industries through a single
                partner platform.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Play architecture cycle' : 'Pause architecture cycle'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] self-start"
            >
              {paused ? <Play className="w-3.5 h-3.5 text-[var(--accent-emerald)]" /> : <Pause className="w-3.5 h-3.5 text-[var(--text-muted)]" />}
              <span>{paused ? 'Resume Cycle' : 'Pause Cycle'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 4 Stage Controls */}
            <div className="lg:col-span-5 space-y-3">
              {STAGES.map((stage, idx) => {
                const active = idx === activeIdx;
                return (
                  <MagicCard
                    key={stage.num}
                    liquidGlass={active}
                    onClick={() => {
                      setActiveIdx(idx);
                      setPaused(true);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveIdx(idx);
                        setPaused(true);
                      }
                    }}
                    className={cn(
                      'p-5 cursor-pointer border',
                      active
                        ? 'border-[var(--accent-emerald)] shadow-[var(--shadow-neon-emerald)]'
                        : 'border-[var(--border-subtle)] opacity-85 hover:opacity-100'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          'text-xs font-mono-telemetry font-bold px-2.5 py-0.5 rounded-lg',
                          active
                            ? 'bg-[var(--accent-emerald)] text-[#04111d]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                        )}
                      >
                        {stage.num}
                      </span>
                      <h3 className="text-base font-display font-bold text-[var(--text-primary)]">{stage.title}</h3>
                    </div>
                    <p className="mt-2 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{stage.desc}</p>
                  </MagicCard>
                );
              })}
            </div>

            {/* Right AnimatedBeam Live Diagram */}
            <div className="lg:col-span-7 flex">
              <BeamedArchitectureCanvas activeStageIndex={activeIdx} />
            </div>
          </div>
        </div>

        {/* Block 2: Trust Pillars */}
        <div className="pt-8 border-t border-[var(--border-subtle)] space-y-6">
          <div>
            <StatusBadge
              tone="crimson"
              className="px-3.5 py-1 font-bold tracking-wider !bg-[var(--accent-crimson)] !text-white !border-transparent shadow-[0_6px_16px_rgba(200,30,50,0.28)]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />
              <span className="font-mono-telemetry text-[0.68rem]">WHY TRUST US</span>
            </StatusBadge>
            <h2 className="mt-2.5 text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">
              Reliable, <span className="font-editorial italic font-normal text-[var(--text-secondary)]">Confidential</span> &amp; Transparent
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TRUST_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <MagicCard key={pillar.title} liquidGlass className="p-6">
                  <div className="w-11 h-11 mb-4 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-display font-bold text-[var(--text-primary)]">{pillar.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{pillar.desc}</p>
                </MagicCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
