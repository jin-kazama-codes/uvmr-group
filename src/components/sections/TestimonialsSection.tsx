import React, { useState } from 'react';
import { Pause, Play, Quote, ShieldCheck, Star } from 'lucide-react';
import { AuroraText, HyperText, NumberTicker } from '../magic/TextAnimations';
import { BorderBeam, MagicCard } from '../magic/MagicSurfaces';
import { MarqueeRow } from '../magic/DualMarquee';
import { StatusBadge } from '../ui/UiPrimitives';

interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  sector: string;
  initials: string;
  accent: string;
  rating: number;
}

const ROW_ONE: TestimonialItem[] = [
  {
    id: 't-1',
    quote:
      'UVMR Group cut our M&A market-sizing diligence cycle from three weeks to two days while keeping our acquisition thesis completely shielded behind their procurement firewall.',
    author: 'Arjun Deshmukh',
    role: 'VP Corporate Strategy',
    company: 'Apex Supply Chain Holdings (Mock)',
    sector: 'Logistics & 3PL',
    initials: 'AD',
    accent: '#10b981',
    rating: 5,
  },
  {
    id: 't-2',
    quote:
      'Comparing Meridian Stratagem and UVMR Research Studio forecasts side-by-side exposed the exact CapEx variance our investment committee needed before committing $40M.',
    author: 'Sabine Hartmann',
    role: 'Director of Fab Planning',
    company: 'Vanguard Semi Europe (Mock)',
    sector: 'Semiconductors',
    initials: 'SH',
    accent: '#ffb020',
    rating: 5,
  },
  {
    id: 't-3',
    quote:
      'Joining UVMR as a vetted publisher expanded our Fortune 500 enterprise enterprise-license reach across Europe and APAC without adding direct sales overhead.',
    author: 'Karan Malhotra',
    role: 'Managing Partner',
    company: 'Meridian Stratagem Intelligence',
    sector: 'Publisher Partner',
    initials: 'KM',
    accent: '#00e5ff',
    rating: 5,
  },
];

const ROW_TWO: TestimonialItem[] = [
  {
    id: 't-4',
    quote:
      'The structured `<dl>` telemetry and Excel databooks from UVMR Research Studio dropped straight into our internal LCOE grid-storage models.',
    author: 'Erik Lindholm',
    role: 'Head of Storage Origination',
    company: 'Nordic Grid Partners (Mock)',
    sector: 'Energy & BESS',
    initials: 'EL',
    accent: '#ff2e4c',
    rating: 5,
  },
  {
    id: 't-5',
    quote:
      'Having one unified enterprise licensing desk with transparent Single, Multi-User, and Global Intranet tiers streamlined legal procurement across 14 country offices.',
    author: 'Dr. Hannah Brooks',
    role: 'Managing Principal',
    company: 'Helios BioVentures (Mock)',
    sector: 'Biopharma & ADC',
    initials: 'HB',
    accent: '#10b981',
    rating: 5,
  },
  {
    id: 't-6',
    quote:
      'UVMR’s 4-stage methodology vetting guarantees that every syndicated dossier on the marketplace holds up to institutional boardroom scrutiny.',
    author: 'David Chen',
    role: 'Managing Analyst',
    company: 'Nexus Silicon Research',
    sector: 'Publisher Partner',
    initials: 'DC',
    accent: '#ffb020',
    rating: 5,
  },
];

const TestimonialCard: React.FC<{ item: TestimonialItem }> = ({ item }) => (
  <MagicCard liquidGlass className="w-[330px] sm:w-[390px] shrink-0 p-5 sm:p-6 flex flex-col justify-between gap-4">
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-0.5 text-[var(--text-secondary)]" aria-label={`${item.rating} out of 5 stars`}>
          {Array.from({ length: item.rating }).map((_, i) => (
            <Star key={i} className="w-3.5 h-3.5 fill-current" />
          ))}
        </div>
        <span className="text-[0.65rem] font-mono-telemetry px-2 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
          {item.sector}
        </span>
      </div>

      <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
        “{item.quote}”
      </p>
    </div>

    <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] font-display font-bold text-xs flex items-center justify-center shrink-0">
        {item.initials}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold text-[var(--text-primary)] truncate">{item.author}</p>
        <p className="text-[0.68rem] text-[var(--text-muted)] truncate">
          {item.role} &bull; {item.company}
        </p>
      </div>
    </div>
  </MagicCard>
);

export const TestimonialsSection: React.FC = () => {
  const [paused, setPaused] = useState(false);

  return (
    <section
      aria-label="Institutional client and publisher testimonials"
      className="py-16 sm:py-24 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] relative overflow-hidden"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Top Bento Header + Spotlight Quote + Trust Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
            <div>
              <StatusBadge tone="neutral">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-crimson)]" />
                <HyperText text="VERIFIED CLIENT & PARTNER VOICES" className="text-[0.68rem]" />
              </StatusBadge>
              <h2 className="mt-3 text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] leading-tight">
                Trusted by <span className="font-editorial italic font-normal text-[var(--text-secondary)]">Strategy Teams</span> &amp;{' '}
                <AuroraText>Global Publishers</AuroraText>
              </h2>
              <p className="mt-2.5 text-sm text-[var(--text-muted)] leading-relaxed">
                Phase 1 simulated institutional endorsements reflecting enterprise procurement velocity and multi-publisher
                methodology trust.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <MagicCard className="p-3.5">
                <span className="text-[0.65rem] uppercase tracking-wider text-[var(--text-muted)] block">
                  Privacy SLA
                </span>
                <NumberTicker value={99.4} decimals={1} suffix="%" className="text-xl font-bold text-[var(--accent-emerald)]" />
              </MagicCard>
              <MagicCard className="p-3.5">
                <span className="text-[0.65rem] uppercase tracking-wider text-[var(--text-muted)] block">
                  Avg Rating
                </span>
                <NumberTicker value={4.9} decimals={1} suffix="/5" className="text-xl font-bold text-[var(--text-primary)]" />
              </MagicCard>
              <MagicCard className="p-3.5">
                <span className="text-[0.65rem] uppercase tracking-wider text-[var(--text-muted)] block">
                  Publishers
                </span>
                <NumberTicker value={120} suffix="+" className="text-xl font-bold text-[var(--text-primary)]" />
              </MagicCard>
            </div>
          </div>

          <div className="lg:col-span-7">
            <BorderBeam className="h-full shadow-[var(--shadow-lg)]">
              <div className="p-6 sm:p-8 h-full flex flex-col justify-between gap-6 uvmr-liquid-glass rounded-2xl">
                <div className="flex items-center justify-between">
                  <Quote className="w-8 h-8 text-[var(--text-muted)] opacity-75" />
                  <span className="text-[0.68rem] font-mono-telemetry px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)] font-bold">
                    FEATURED ENTERPRISE CASE (MOCK)
                  </span>
                </div>

                <blockquote className="text-lg sm:text-2xl font-editorial text-[var(--text-primary)] leading-snug">
                  “Consolidating third-party syndicated studies alongside UVMR Research Studio’s bottom-up econometric
                  models gave our investment committee a single auditable source of truth across 15 industries.”
                </blockquote>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--border-subtle)]">
                  <div>
                    <p className="text-sm font-display font-bold text-[var(--text-primary)]">
                      Global Head of Corporate Development
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Fortune 500 Industrial &amp; Mobility Group (Simulated Phase 1 Endorsement)
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    className="px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[var(--accent-emerald)]"
                  >
                    {paused ? <Play className="w-3.5 h-3.5 text-[var(--accent-emerald)]" /> : <Pause className="w-3.5 h-3.5 text-[var(--accent-amber)]" />}
                    <span>{paused ? 'Resume Marquee' : 'Pause Marquee'}</span>
                  </button>
                </div>
              </div>
            </BorderBeam>
          </div>
        </div>

        {/* Two-Way Opposing Infinite Marquee Carousels */}
        <div className="space-y-4">
          <MarqueeRow direction="left" durationSec={44} paused={paused}>
            {ROW_ONE.map((item) => (
              <TestimonialCard key={item.id} item={item} />
            ))}
          </MarqueeRow>
          <MarqueeRow direction="right" durationSec={48} paused={paused}>
            {ROW_TWO.map((item) => (
              <TestimonialCard key={item.id} item={item} />
            ))}
          </MarqueeRow>
        </div>
      </div>
    </section>
  );
};
