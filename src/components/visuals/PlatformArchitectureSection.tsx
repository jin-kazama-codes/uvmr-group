import React, { useEffect, useState } from 'react';
import { FileText, Lock, Pause, Play, ShieldCheck } from 'lucide-react';
import { cn } from '../../utils/format';
import { BeamedArchitectureCanvas } from '../magic/AnimatedBeam';
import { AuroraText, HyperText } from '../magic/TextAnimations';
import { MagicCard } from '../magic/MagicSurfaces';
import { StatusBadge } from '../ui/UiPrimitives';

const STAGES = [
  {
    num: '01',
    title: 'Centralized Exploration',
    desc: 'Compare and explore reports from 120+ independent publishers and UVMR Research Studio in one unified intelligence hub.',
  },
  {
    num: '02',
    title: 'Cross-Market Visibility',
    desc: 'Navigate structured taxonomies spanning 15 strategic industry verticals and 6 global regions with instant AEO sizing briefs.',
  },
  {
    num: '03',
    title: 'Unbiased Discovery',
    desc: 'Our neutral marketplace evaluates publisher methodologies transparently so strategy teams align intelligence strictly to scope.',
  },
  {
    num: '04',
    title: 'Streamlined Workflow',
    desc: 'Compress weeks of vendor vetting, sample evaluation, NDA procurement, and multi-currency licensing into one auditable platform.',
  },
];

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Authentic Publisher Reports',
    desc: 'Every report on our platform comes directly from verified global market research firms, backed by official publisher partner agreements and unmodified source data.',
  },
  {
    icon: Lock,
    title: 'Strict Buyer Confidentiality',
    desc: 'Your research topics, sample requests, and company details stay completely private. We protect your identity so your strategic plans are never exposed.',
  },
  {
    icon: FileText,
    title: 'Clear Scope & Licensing',
    desc: 'Get upfront visibility into full tables of contents, forecast periods, and sample pages, along with straightforward Single-User, Multi-User, and Enterprise license options.',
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
              <StatusBadge tone="crimson" dot className="px-3 py-1 font-bold tracking-wider">
                <HyperText text="WHY CHOOSE UVMR GROUP" className="text-[0.68rem]" />
              </StatusBadge>
              <h2 className="mt-2.5 text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)]">
                Unified Access to <AuroraText>Global Market Intelligence</AuroraText>
              </h2>
              <p className="mt-2 text-sm text-[var(--text-muted)]">
                Connecting independent global publishers, proprietary econometric models, and enterprise strategy teams
                through animated verification rails.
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
            <StatusBadge tone="crimson" dot className="px-3 py-1 font-bold tracking-wider">
              <HyperText text="WHY TRUST UVMR GROUP" className="text-[0.68rem]" />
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
