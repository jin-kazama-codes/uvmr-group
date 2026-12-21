import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  FileText,
  Layers,
} from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { Industry, MacroCluster } from '../../types/domain';
import { cn } from '../../utils/format';
import { AuroraText, NumberTicker } from '../magic/TextAnimations';
import { BorderBeam, MagicCard, ShimmerButton } from '../magic/MagicSurfaces';
import { StatusBadge } from '../ui/UiPrimitives';

interface ClusterStyleMeta {
  label: string;
  shortTag: string;
  dotClass: string;
  pillClass: string;
}

const CLUSTER_META: Record<MacroCluster, ClusterStyleMeta> = {
  tech: {
    label: 'Tech & Mobility',
    shortTag: 'TECH / MOBILITY',
    dotClass: 'bg-[var(--text-muted)]',
    pillClass: 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
  },
  infra: {
    label: 'Infrastructure & BFSI',
    shortTag: 'INFRA / BFSI',
    dotClass: 'bg-[var(--text-muted)]',
    pillClass: 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
  },
  industry: {
    label: 'Industrial & Logistics',
    shortTag: 'INDUSTRIAL / 3PL',
    dotClass: 'bg-[var(--text-muted)]',
    pillClass: 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
  },
  consumer: {
    label: 'Health & Consumer',
    shortTag: 'HEALTH / CONSUMER',
    dotClass: 'bg-[var(--text-muted)]',
    pillClass: 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
  },
};

const CLUSTER_TABS: Array<{ key: 'all' | MacroCluster; label: string }> = [
  { key: 'all', label: 'All Sectors (15)' },
  { key: 'tech', label: 'Tech & Mobility' },
  { key: 'infra', label: 'Infrastructure & BFSI' },
  { key: 'industry', label: 'Industrial & Logistics' },
  { key: 'consumer', label: 'Health & Consumer' },
];

export const IndustriesShowcaseSection: React.FC = () => {
  const { state } = usePlatform();
  const [clusterFilter, setClusterFilter] = useState<'all' | MacroCluster>('all');
  const [selectedId, setSelectedId] = useState<string>(() => state.industries[2]?.id ?? state.industries[0]?.id ?? '');
  const [isHovering, setIsHovering] = useState(false);

  const reportCountByIndustry = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const report of state.reports) {
      if (report.status === 'published') {
        counts[report.industryId] = (counts[report.industryId] ?? 0) + 1;
      }
    }
    return counts;
  }, [state.reports]);

  const filteredIndustries = useMemo(
    () =>
      clusterFilter === 'all'
        ? state.industries
        : state.industries.filter((ind) => ind.cluster === clusterFilter),
    [state.industries, clusterFilter]
  );

  const activeIndustry: Industry | undefined = useMemo(() => {
    const exactMatch = state.industries.find((ind) => ind.id === selectedId);
    if (exactMatch && (clusterFilter === 'all' || exactMatch.cluster === clusterFilter)) {
      return exactMatch;
    }
    return filteredIndustries[0] ?? state.industries[0];
  }, [state.industries, filteredIndustries, selectedId, clusterFilter]);

  const handleClusterSelect = (nextCluster: 'all' | MacroCluster) => {
    setClusterFilter(nextCluster);
    if (nextCluster !== 'all') {
      const firstInCluster = state.industries.find((ind) => ind.cluster === nextCluster);
      if (firstInCluster) {
        setSelectedId(firstInCluster.id);
      }
    }
  };

  const handleStepSpotlight = (direction: -1 | 1) => {
    if (!filteredIndustries.length || !activeIndustry) return;
    const currentIndex = filteredIndustries.findIndex((i) => i.id === activeIndustry.id);
    const safeIndex = currentIndex >= 0 ? currentIndex : 0;
    const nextIndex = (safeIndex + direction + filteredIndustries.length) % filteredIndustries.length;
    setSelectedId(filteredIndustries[nextIndex].id);
  };

  useEffect(() => {
    if (isHovering || filteredIndustries.length <= 1) return;
    const timer = window.setInterval(() => {
      setSelectedId((prevId) => {
        const currentIndex = filteredIndustries.findIndex((i) => i.id === prevId);
        const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % filteredIndustries.length : 0;
        return filteredIndustries[nextIndex].id;
      });
    }, 3500);
    return () => window.clearInterval(timer);
  }, [isHovering, filteredIndustries]);

  if (!activeIndustry) return null;

  const activeClusterMeta = CLUSTER_META[activeIndustry.cluster];
  const activePosition = Math.max(
    1,
    filteredIndustries.findIndex((i) => i.id === activeIndustry.id) + 1
  );
  const activeLiveReports = reportCountByIndustry[activeIndustry.id] ?? 0;
  const activeTotalReports = activeIndustry.baselineReportsCount + activeLiveReports;
  const activeSectorReports = useMemo(
    () =>
      state.reports
        .filter((r) => r.status === 'published' && r.industryId === activeIndustry.id)
        .slice(0, 2),
    [state.reports, activeIndustry.id]
  );

  return (
    <section
      id="industries"
      aria-labelledby="industries-heading"
      className="relative py-20 sm:py-24 overflow-x-clip bg-[var(--bg-canvas)] border-t border-[var(--border-subtle)]"
    >
      {/* Ambient Terminal Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 w-[520px] h-[520px] rounded-full blur-3xl opacity-25"
        style={{
          background: 'radial-gradient(circle, var(--accent-navy-soft) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header + Single-Row Macro Cluster Tab Strip */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <StatusBadge tone="neutral">
              <span className="font-mono-telemetry text-[0.68rem]">15 CORE INDUSTRY VERTICALS</span>
            </StatusBadge>
            <h2
              id="industries-heading"
              className="mt-2.5 text-3xl sm:text-4xl font-display font-bold tracking-tight text-[var(--text-primary)]"
            >
              Industries{' '}
              <AuroraText className="font-editorial italic font-normal pr-1">We Cover</AuroraText>
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Browse syndicated market research reports across 15 core industries to evaluate sector coverage and
              identify relevant studies.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
            <div
              role="tablist"
              aria-label="Macro industry clusters"
              className="flex flex-nowrap items-center gap-1.5 p-1.5 rounded-2xl uvmr-liquid-glass overflow-x-auto max-w-full"
            >
              {CLUSTER_TABS.map((tab) => {
                const isSelected = clusterFilter === tab.key;
                const dotCls =
                  tab.key === 'all'
                    ? 'bg-[var(--accent-emerald)] shadow-[0_0_8px_var(--accent-emerald)]'
                    : CLUSTER_META[tab.key].dotClass;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleClusterSelect(tab.key)}
                    className={cn(
                      'relative flex-none whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-semibold transition-all inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-amber)]',
                      isSelected
                        ? 'bg-[var(--accent-crimson)] text-white shadow-[var(--shadow-crimson)] after:content-[""] after:absolute after:inset-x-3 after:bottom-1 after:h-[2px] after:rounded-full after:bg-white/90'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]/70'
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn('w-1.5 h-1.5 rounded-full shrink-0', isSelected ? 'bg-white' : dotCls)}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Interactive Split Architecture: Live Sector Spotlight (Left) + Liquid Glass Matrix (Right) */}
        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          {/* LEFT: LIVE SECTOR SPOTLIGHT TERMINAL */}
          <div className="lg:col-span-5 flex flex-col lg:sticky lg:top-24">
            <BorderBeam roundedClass="rounded-3xl" className="shadow-[var(--shadow-lg)]">
              <MagicCard liquidGlass className="rounded-[23px] p-5 sm:p-6">
                <div className="flex flex-col gap-3.5">
                  {/* Top Spotlight Control Bar */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[0.65rem] font-mono-telemetry font-bold tracking-wider uppercase shrink-0',
                          activeClusterMeta.pillClass
                        )}
                      >
                        <span className={cn('w-1.5 h-1.5 rounded-full animate-pulse', activeClusterMeta.dotClass)} />
                        {activeClusterMeta.shortTag}
                      </span>
                      <span className="text-[0.7rem] font-mono-telemetry text-[var(--text-muted)] whitespace-nowrap">
                        SECTOR {String(activePosition).padStart(2, '0')} / {String(filteredIndustries.length).padStart(2, '0')}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStepSpotlight(-1)}
                        aria-label="Inspect previous sector"
                        className="w-10 h-10 rounded-xl uvmr-liquid-glass flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-crimson)]"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStepSpotlight(1)}
                        aria-label="Inspect next sector"
                        className="w-10 h-10 rounded-xl uvmr-liquid-glass flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-crimson)]"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Single Framed High-Contrast Media Aperture */}
                  <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[#060c1a] shrink-0">
                    <img
                      src={activeIndustry.image}
                      alt={activeIndustry.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(4,9,20,0.22) 0%, rgba(4,9,20,0.12) 45%, rgba(4,9,20,0.92) 100%)',
                      }}
                    />
                    {/* Terminal Reticles */}
                    <span
                      aria-hidden="true"
                      className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-white/45 rounded-tl"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-white/45 rounded-br"
                    />
                  </div>

                  {/* Editorial Content & Live Telemetry */}
                  <div className="space-y-3.5">
                    <div>
                      <h3 className="text-2xl font-display font-bold text-[var(--text-primary)] leading-tight">
                        {activeIndustry.name}
                      </h3>
                      <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                        {activeIndustry.description}
                      </p>
                    </div>

                    {/* Reports Count Box */}
                    <div className="uvmr-liquid-glass rounded-xl p-3 border border-[var(--border-subtle)] flex items-center justify-between">
                      <div className="text-[0.62rem] font-mono-telemetry uppercase tracking-wider text-[var(--text-muted)]">
                        Reports
                      </div>
                      <div className="text-base font-display font-bold text-[var(--text-primary)]">
                        <NumberTicker value={activeTotalReports} />
                      </div>
                    </div>

                    {/* Sub-theme Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {activeIndustry.themes.slice(0, 4).map((theme) => (
                        <span
                          key={theme}
                          className="px-2.5 py-1 rounded-lg text-[0.7rem] font-medium bg-[var(--bg-subtle)]/80 text-[var(--text-secondary)] border border-[var(--border-subtle)]"
                        >
                          {theme}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Indexed Coverage / Live Reports Preview */}
                  <div className="flex flex-col gap-2">
                    <div className="text-[0.64rem] font-mono-telemetry uppercase tracking-wider text-[var(--text-muted)]">
                      {activeSectorReports.length > 0 ? 'Featured Reports' : 'Sector Research Scope'}
                    </div>
                    {activeSectorReports.length > 0 ? (
                      <div className="space-y-2">
                        {activeSectorReports.map((rep) => (
                          <Link
                            key={rep.id}
                            to={`/reports/${rep.slug}`}
                            className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl uvmr-liquid-glass border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors"
                          >
                            <span className="inline-flex items-center gap-2 min-w-0">
                              <FileText className="w-3.5 h-3.5 text-[var(--accent-crimson)] shrink-0" />
                              <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                                {rep.title}
                              </span>
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="px-3.5 py-3 rounded-xl uvmr-liquid-glass border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] leading-relaxed">
                        {activeIndustry.itemListDescription}
                      </div>
                    )}
                  </div>

                  {/* Pinned Bottom Action */}
                  <div className="pt-3 border-t border-[var(--border-subtle)]/80">
                    <ShimmerButton
                      to={`/reports?industry=${activeIndustry.slug}`}
                      variant="crimson"
                      className="w-full py-3.5 px-5 text-sm font-semibold justify-center"
                    >
                      Explore {activeTotalReports} Sector Reports
                      <ArrowRight className="w-4 h-4" />
                    </ShimmerButton>
                  </div>
                </div>
              </MagicCard>
            </BorderBeam>
          </div>

          {/* RIGHT: 15 LIQUID GLASS BENTO SECTOR NODES */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              {/* <p className="inline-flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <Layers className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                <span>Hover or focus a sector node to preview benchmarks Â· Click to browse its reports</span>
              </p> */}
              <Link
                to="/industries"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-crimson)] transition-colors"
              >
                View Full 15-Industry Directory
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 flex-1">
              {state.industries.map((ind) => {
                const matchesCluster = clusterFilter === 'all' || ind.cluster === clusterFilter;
                const isActive = activeIndustry.id === ind.id;
                const liveCount = reportCountByIndustry[ind.id] ?? 0;
                const totalCount = ind.baselineReportsCount + liveCount;
                const meta = CLUSTER_META[ind.cluster];

                return (
                  <MagicCard
                    key={ind.id}
                    liquidGlass
                    className={cn(
                      'relative rounded-2xl transition-all duration-300',
                      matchesCluster
                        ? 'opacity-100 scale-100 hover:-translate-y-0.5'
                        : 'opacity-25 saturate-0 blur-[1px] scale-[0.98]',
                      isActive &&
                      'ring-1 ring-[var(--accent-crimson)]/55 border-[var(--border-strong)] bg-[var(--bg-subtle)]/55 shadow-[var(--shadow-md)]'
                    )}
                  >
                    {/* Non-color active structural indicator bar */}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full bg-[var(--accent-crimson)]"
                      />
                    )}

                    <Link
                      to={`/reports?industry=${ind.slug}`}
                      onMouseEnter={() => setSelectedId(ind.id)}
                      onFocus={() => setSelectedId(ind.id)}
                      aria-current={isActive ? 'true' : undefined}
                      className="flex flex-col justify-between gap-3 h-full p-3.5 pl-4 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent-crimson)] rounded-2xl"
                    >
                      {/* Top Micro Thumbnail + Velocity Pill */}
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="w-10 h-10 rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[#070d1c] shrink-0">
                          <img
                            src={ind.image}
                            alt=""
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>

                        <div className="flex items-center justify-end text-right min-w-0">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] font-mono-telemetry text-[0.68rem] font-semibold">
                            <span aria-hidden="true" className={cn('w-1.5 h-1.5 rounded-full shrink-0', meta.dotClass)} />
                            {totalCount} Reports
                          </span>
                        </div>
                      </div>

                      {/* Industry Title & Focus Tag */}
                      <div className="min-w-0">
                        <h3 className="text-[0.9rem] font-display font-bold text-[var(--text-primary)] leading-snug line-clamp-2 transition-colors">
                          {ind.name}
                        </h3>
                        <p className="mt-0.5 text-[0.7rem] text-[var(--text-muted)] truncate">
                          {ind.themes.slice(0, 2).join(' · ')}
                        </p>
                      </div>

                      {/* Footer Telemetry */}
                      <div className="pt-2 border-t border-[var(--border-subtle)]/75 flex items-center justify-end gap-2">
                        <span className="inline-flex items-center gap-1 text-[0.7rem] font-semibold text-[var(--text-muted)] group-hover:text-[var(--accent-emerald)] transition-colors">
                          {isActive ? 'Inspecting' : 'Open'}
                          <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </span>
                      </div>
                    </Link>
                  </MagicCard>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
