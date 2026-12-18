import React, { useState } from 'react';
import { Pause, Play, Quote, ShieldCheck, Star } from 'lucide-react';
import type { TestimonialItem } from '../../types/domain';
import { usePlatform } from '../../store/PlatformStore';
import { AuroraText } from '../magic/TextAnimations';
import { BorderBeam, MagicCard } from '../magic/MagicSurfaces';
import { MarqueeRow } from '../magic/DualMarquee';
import { StatusBadge } from '../ui/UiPrimitives';

const BLOCKED_MOCK_PATTERN = /uvmr research studio|dossier|marketplace|<dl>|\(mock\)|simulated/i;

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
        &ldquo;{item.quote}&rdquo;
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
  const { state } = usePlatform();
  const [paused, setPaused] = useState(false);

  const verifiedTestimonials = (state.testimonials ?? []).filter(
    (item) =>
      item.active &&
      item.quote.trim().length > 0 &&
      !BLOCKED_MOCK_PATTERN.test(`${item.quote} ${item.company} ${item.role}`)
  );

  // Keep this entire section hidden until real verified quotes are added in the CMS
  if (verifiedTestimonials.length === 0) {
    return null;
  }

  const spotlight = verifiedTestimonials[0];
  const half = Math.ceil(verifiedTestimonials.length / 2);
  const rowOne = verifiedTestimonials.slice(0, half);
  const rowTwo = verifiedTestimonials.slice(half).length > 0 ? verifiedTestimonials.slice(half) : rowOne;

  return (
    <section
      aria-label="Client and publisher feedback"
      className="py-16 sm:py-24 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] relative overflow-hidden"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center space-y-3">
            <div>
              <StatusBadge tone="neutral">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-crimson)]" />
                <span className="font-mono-telemetry text-[0.68rem]">CLIENT &amp; PARTNER FEEDBACK</span>
              </StatusBadge>
              <h2 className="mt-3 text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] leading-tight">
                Trusted by{' '}
                <span className="font-editorial italic font-normal text-[var(--text-secondary)]">Corporate Teams</span>{' '}
                &amp; <AuroraText>Publisher Partners</AuroraText>
              </h2>
              <p className="mt-2.5 text-sm text-[var(--text-muted)] leading-relaxed">
                Feedback from corporate buyers and global research publishers working with UVMR Group.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <BorderBeam className="h-full shadow-[var(--shadow-lg)]">
              <div className="p-6 sm:p-8 h-full flex flex-col justify-between gap-6 uvmr-liquid-glass rounded-2xl">
                <div className="flex items-center justify-between">
                  <Quote className="w-8 h-8 text-[var(--text-muted)] opacity-75" />
                </div>

                <blockquote className="text-lg sm:text-2xl font-editorial text-[var(--text-primary)] leading-snug">
                  &ldquo;{spotlight.quote}&rdquo;
                </blockquote>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--border-subtle)]">
                  <div>
                    <p className="text-sm font-display font-bold text-[var(--text-primary)]">{spotlight.author}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {spotlight.role} &bull; {spotlight.company}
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

        <div className="space-y-4">
          <MarqueeRow direction="left" durationSec={38} paused={paused}>
            {rowOne.map((item) => (
              <TestimonialCard key={item.id} item={item} />
            ))}
          </MarqueeRow>
          <MarqueeRow direction="right" durationSec={42} paused={paused}>
            {rowTwo.map((item) => (
              <TestimonialCard key={item.id} item={item} />
            ))}
          </MarqueeRow>
        </div>
      </div>
    </section>
  );
};
