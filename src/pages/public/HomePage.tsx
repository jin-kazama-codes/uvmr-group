import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Compass,
  FileText,
  Pause,
  Play,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import { cn } from '../../utils/format';
import { SeoHead } from '../../components/seo/SeoHead';
import { IntelligenceGlobe } from '../../components/visuals/IntelligenceGlobe';
import { HeroThreeField } from '../../components/visuals/HeroThreeField';
import { PlatformArchitectureSection } from '../../components/visuals/PlatformArchitectureSection';
import { TestimonialsSection } from '../../components/sections/TestimonialsSection';
import { IndustriesShowcaseSection } from '../../components/sections/IndustriesShowcaseSection';
import { AuroraText, HyperText, NumberTicker, WordRotate } from '../../components/magic/TextAnimations';
import { VideoText } from '../../components/magic/VideoText';
import { Particles } from '../../components/magic/AtmosphereEffects';
import { BorderBeam, MagicCard, ShimmerButton } from '../../components/magic/MagicSurfaces';
import { MarqueeRow } from '../../components/magic/DualMarquee';
import { StatusBadge } from '../../components/ui/UiPrimitives';

export const HomePage: React.FC = () => {
  const { state } = usePlatform();
  const navigate = useNavigate();

  const [heroQuery, setHeroQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [marqueePaused, setMarqueePaused] = useState(false);

  const searchBoxRef = useRef<HTMLDivElement>(null);

  const publishedReports = useMemo(
    () => state.reports.filter((r) => r.status === 'published'),
    [state.reports]
  );
  const publishedInsights = useMemo(
    () => state.insights.filter((i) => i.status === 'published'),
    [state.insights]
  );
  const publishedBlogs = useMemo(
    () => state.blogs.filter((b) => b.status === 'published'),
    [state.blogs]
  );

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const suggestions = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    if (!q) {
      return {
        reports: publishedReports.slice(0, 3),
        insights: publishedInsights.slice(0, 2),
        blogs: publishedBlogs.slice(0, 2),
      };
    }
    return {
      reports: publishedReports
        .filter(
          (r) =>
            r.title.toLowerCase().includes(q) ||
            r.reportCode.toLowerCase().includes(q) ||
            r.geography.toLowerCase().includes(q)
        )
        .slice(0, 4),
      insights: publishedInsights.filter((i) => i.title.toLowerCase().includes(q)).slice(0, 2),
      blogs: publishedBlogs.filter((b) => b.title.toLowerCase().includes(q)).slice(0, 2),
    };
  }, [heroQuery, publishedReports, publishedInsights, publishedBlogs]);

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    navigate(`/search?q=${encodeURIComponent(heroQuery.trim())}`);
  };

  const homeSchema = useMemo(
    () => [
      {
        '@type': 'Organization',
        '@id': 'https://uvmrgroup.com/#organization',
        name: 'UVMR Group',
        url: 'https://uvmrgroup.com/',
        description:
          'Institutional B2B market research marketplace and original research platform consolidating vetted global publishers across 15 strategic verticals.',
      },
      {
        '@type': 'WebSite',
        '@id': 'https://uvmrgroup.com/#website',
        name: 'UVMR Group',
        url: 'https://uvmrgroup.com/',
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://uvmrgroup.com/search?q={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
    ],
    []
  );

  return (
    <>
      <SeoHead
        title="UVMR Group — Global Market Intelligence Marketplace & Research Studio"
        description="Explore verified syndicated research from 120+ vetted global publishers and proprietary UVMR Research Studio dossiers across 15 strategic industry verticals."
        canonical="https://uvmrgroup.com/"
        jsonLd={homeSchema}
      />

      {/* 1. BEAMED 3D HERO SECTION (THREE.JS WAVE + PARTICLES + RIPPLE + TEXT ANIMATIONS) */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        {/* Three.js 3D Background Lattice */}
        <HeroThreeField />
        {/* Interactive Canvas Particles */}
        <Particles quantity={48} className="opacity-75" />

        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Typography, Text Animations & Search Omnibar */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full uvmr-liquid-glass text-xs font-semibold text-[var(--text-primary)]">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-emerald)] uvmr-pulse-dot shadow-[0_0_10px_var(--accent-emerald)]" />
              <HyperText text="UVMR MARKETPLACE // STUDIO 2026" className="text-[0.7rem] tracking-wider" />
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.7rem] font-display font-bold text-[var(--text-primary)] leading-[1.05] tracking-tight">
              Precision{' '}
              <WordRotate
                words={['Market Sizing', 'Supply Chains', 'Sovereign AI', 'Capital Flows']}
                className="font-editorial italic font-normal text-[var(--text-secondary)] px-1"
              />
              <br />
              for <AuroraText>Institutional Intelligence</AuroraText>
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              Unifying syndicated research from{' '}
              <strong className="text-[var(--text-primary)]">120+ vetted global publishers</strong> with proprietary{' '}
              <strong className="text-[var(--text-primary)]">UVMR Research Studio</strong> econometric models across 15
              strategic industry verticals.
            </p>

            {/* BorderBeam Illuminated Real-Time Autocomplete Search */}
            <div ref={searchBoxRef} className="relative max-w-2xl">
              <BorderBeam roundedClass="rounded-2xl" className="shadow-[var(--shadow-lg)]">
                <search>
                  <form
                    onSubmit={handleHeroSearchSubmit}
                    className="flex flex-col sm:flex-row gap-2 p-2 rounded-2xl uvmr-liquid-glass-strong"
                  >
                    <div className="relative flex-1 flex items-center">
                      <Search className="w-5 h-5 text-[var(--accent-emerald)] absolute left-3.5 pointer-events-none" />
                      <label htmlFor="hero-global-search" className="visually-hidden">
                        Search reports, insights, blogs, or industry sectors
                      </label>
                      <input
                        id="hero-global-search"
                        type="search"
                        value={heroQuery}
                        onFocus={() => setSearchFocused(true)}
                        onChange={(e) => {
                          setHeroQuery(e.target.value);
                          setSearchFocused(true);
                        }}
                        placeholder="Search India Logistics, BESS, PCB, Sovereign AI, UVMR-101..."
                        className="w-full min-h-[48px] pl-11 pr-3 bg-transparent text-sm sm:text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                      />
                    </div>
                    <ShimmerButton type="submit" variant="crimson" className="shrink-0 !min-h-[48px] !px-6">
                      <span>Search Intelligence</span>
                      <ArrowRight className="w-4 h-4" />
                    </ShimmerButton>
                  </form>
                </search>
              </BorderBeam>

              {searchFocused && (
                <div
                  role="region"
                  aria-label="Search suggestions"
                  className="absolute left-0 right-0 mt-2.5 uvmr-liquid-glass-strong rounded-2xl p-4 z-50 space-y-4 max-h-[70dvh] overflow-y-auto shadow-[var(--shadow-lg)]"
                >
                  {suggestions.reports.length > 0 && (
                    <div>
                      <p className="text-[0.68rem] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[var(--accent-crimson)]" />
                        Market Research Reports
                      </p>
                      <div className="space-y-1">
                        {suggestions.reports.map((r) => (
                          <Link
                            key={r.id}
                            to={`/reports/${r.slug}`}
                            onClick={() => setSearchFocused(false)}
                            className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-[var(--accent-emerald-soft)] transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
                                {r.title}
                              </div>
                              <div className="text-[0.7rem] text-[var(--text-muted)]">
                                {r.reportCode} &bull; {r.geography} &bull; {r.baseYearValue} &rarr; {r.forecastValue}
                              </div>
                            </div>
                            <span className="text-[0.7rem] font-mono-telemetry font-bold text-[var(--accent-emerald)] shrink-0">
                              {r.cagr}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {(suggestions.insights.length > 0 || suggestions.blogs.length > 0) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--border-subtle)]">
                      {suggestions.insights.length > 0 && (
                        <div>
                          <p className="text-[0.68rem] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5 flex items-center gap-1">
                            <TrendingUp className="w-3 h-3 text-[var(--accent-emerald)]" /> Insights
                          </p>
                          {suggestions.insights.map((ins) => (
                            <Link
                              key={ins.id}
                              to={`/insights/${ins.slug}`}
                              onClick={() => setSearchFocused(false)}
                              className="block px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] truncate"
                            >
                              {ins.title}
                            </Link>
                          ))}
                        </div>
                      )}
                      {suggestions.blogs.length > 0 && (
                        <div>
                          <p className="text-[0.68rem] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5 flex items-center gap-1">
                            <BookOpen className="w-3 h-3 text-[var(--text-muted)]" /> Strategic Blogs
                          </p>
                          {suggestions.blogs.map((bl) => (
                            <Link
                              key={bl.id}
                              to={`/blogs/${bl.slug}`}
                              onClick={() => setSearchFocused(false)}
                              className="block px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] truncate"
                            >
                              {bl.title}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* NumberTicker KPI Cards */}
            <dl className="grid grid-cols-3 gap-3.5 pt-2 max-w-xl">
              <MagicCard liquidGlass className="p-4">
                <dt className="text-[0.66rem] uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                  Vetted Publishers
                </dt>
                <dd className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] mt-0.5">
                  <NumberTicker value={120} suffix="+" />
                </dd>
              </MagicCard>
              <MagicCard liquidGlass className="p-4">
                <dt className="text-[0.66rem] uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                  Indexed Dossiers
                </dt>
                <dd className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] mt-0.5">
                  <NumberTicker value={5200 + publishedReports.length} suffix="+" />
                </dd>
              </MagicCard>
              <MagicCard liquidGlass className="p-4">
                <dt className="text-[0.66rem] uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                  Global Verticals
                </dt>
                <dd className="text-2xl sm:text-3xl font-display font-bold text-[var(--accent-crimson)] mt-0.5">
                  <NumberTicker value={15} />
                </dd>
              </MagicCard>
            </dl>

            {/* Primary & Secondary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <ShimmerButton to="/reports" variant="glass">
                <Compass className="w-4 h-4 text-[var(--text-secondary)]" />
                <span>Explore Catalogue</span>
              </ShimmerButton>
              <ShimmerButton to="/publishers" variant="glass">
                <Building2 className="w-4 h-4 text-[var(--text-secondary)]" />
                <span>Vetted Publishers</span>
              </ShimmerButton>
              <Link
                to="/custom-research"
                className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[var(--accent-crimson)]" />
                <span>Commission Custom Study &rarr;</span>
              </Link>
            </div>
          </div>

          {/* Right: 3D Holographic Orbital Intelligence Nexus */}
          <div className="lg:col-span-5 relative flex items-center justify-center py-2">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[360px] h-[360px] rounded-full blur-3xl opacity-45"
              style={{
                background:
                  'radial-gradient(circle, var(--accent-emerald-soft) 0%, var(--accent-cyan-soft) 45%, transparent 74%)',
              }}
            />
            <div className="relative z-10 w-full">
              <IntelligenceGlobe />
            </div>
          </div>
        </div>
      </section>

      {/* 2. TWO-WAY MOVING TICKER STRIP (PUBLISHERS + MARKET SIGNALS) */}
      <section aria-label="Vetted global publishers and market coverage" className="py-8 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
        <MarqueeRow direction="left" durationSec={36} paused={marqueePaused}>
          {state.publishers
            .filter((p) => p.verificationStatus === 'verified')
            .map((p) => (
              <Link
                key={p.id}
                to={`/publishers/${p.slug}`}
                className="uvmr-liquid-glass px-4 py-2.5 rounded-xl flex items-center gap-3 hover:border-[var(--border-strong)] transition-colors shrink-0"
              >
                <span
                  className={cn(
                    'w-7 h-7 rounded-lg text-[0.7rem] font-bold flex items-center justify-center shrink-0 border',
                    p.isInternalStudio
                      ? 'bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)] border-[var(--accent-crimson)]/40'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-strong)]'
                  )}
                >
                  {p.monogram}
                </span>
                <div>
                  <span className="text-xs font-display font-bold text-[var(--text-primary)] block">{p.name}</span>
                  <span className="text-[0.65rem] text-[var(--text-muted)]">{p.headquarters}</span>
                </div>
              </Link>
            ))}
        </MarqueeRow>

        <MarqueeRow direction="right" durationSec={40} paused={marqueePaused}>
          {publishedReports.slice(0, 8).map((r) => (
            <Link
              key={r.id}
              to={`/reports/${r.slug}`}
              className="uvmr-card px-4 py-2 rounded-xl flex items-center gap-3 hover:border-[var(--accent-amber)] transition-colors shrink-0"
            >
              <span className="text-[0.68rem] font-mono-telemetry font-bold text-[var(--accent-crimson)]">
                {r.reportCode}
              </span>
              <span className="text-xs font-semibold text-[var(--text-primary)] max-w-[240px] truncate">{r.title}</span>
              <span className="text-[0.68rem] font-mono-telemetry font-bold text-[var(--accent-emerald)]">
                {r.cagr}
              </span>
            </Link>
          ))}
        </MarqueeRow>
      </section>

      {/* 3. INDUSTRIES WE COVER (INTERACTIVE LIQUID GLASS SECTOR TERMINAL) */}
      <IndustriesShowcaseSection />

      {/* 4. FEATURED HIGH-DEMAND DOSSIERS */}
      <section className="py-14 border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
                Flagship Marketplace &amp; Studio Dossiers
              </span>
              <h2 className="mt-1 text-3xl font-display font-bold text-[var(--text-primary)]">
                High-Demand <AuroraText>Market Intelligence</AuroraText>
              </h2>
            </div>
            <Link
              to="/reports"
              className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-crimson)] transition-colors inline-flex items-center gap-1.5"
            >
              <span>View Full Catalogue ({publishedReports.length} Live Dossiers)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {publishedReports.slice(0, 3).map((rep, idx) => {
              const ind = state.industries.find((i) => i.id === rep.industryId);
              const pub = state.publishers.find((p) => p.id === rep.publisherId);
              const inner = (
                <MagicCard liquidGlass className="p-6 h-full flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge tone={rep.ownership === 'uvmr_original' ? 'crimson' : 'neutral'}>
                        {rep.ownership === 'uvmr_original' ? 'UVMR Original' : pub?.name}
                      </StatusBadge>
                      <HyperText text={rep.reportCode} className="text-xs text-[var(--text-muted)]" />
                    </div>
                    <h3 className="text-base sm:text-lg font-display font-bold text-[var(--text-primary)] leading-snug">
                      <Link to={`/reports/${rep.slug}`} className="hover:text-[var(--accent-crimson)] transition-colors">
                        {rep.title}
                      </Link>
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] line-clamp-2">{rep.subtitle}</p>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                    <span className="text-[var(--text-secondary)] font-medium">{ind?.name}</span>
                    <Link
                      to={`/reports/${rep.slug}`}
                      className="font-mono-telemetry font-bold text-[var(--accent-emerald)] hover:underline"
                    >
                      {rep.cagr} CAGR &rarr;
                    </Link>
                  </div>
                </MagicCard>
              );

              return idx === 0 ? (
                <BorderBeam key={rep.id}>{inner}</BorderBeam>
              ) : (
                <div key={rep.id}>{inner}</div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. TWO-WAY MOVING INSIGHTS & COMPETITOR BLOGS CAROUSELS */}
      <section id="insights" className="py-16 sm:py-20 bg-[var(--bg-canvas)] space-y-12 overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <StatusBadge tone="neutral">
              <HyperText text="DUAL-TRACK INTELLIGENCE STREAM" className="text-[0.68rem]" />
            </StatusBadge>
            <h2 className="mt-2 text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)]">
              Strategic <span className="font-editorial italic font-normal text-[var(--text-secondary)]">Insights</span> &amp; Competitor Blogs
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMarqueePaused((p) => !p)}
              aria-label={marqueePaused ? 'Resume moving carousels' : 'Pause moving carousels'}
              className="px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              {marqueePaused ? <Play className="w-3.5 h-3.5 text-[var(--accent-emerald)]" /> : <Pause className="w-3.5 h-3.5 text-[var(--text-muted)]" />}
              <span>{marqueePaused ? 'Resume Tracks' : 'Pause Tracks'}</span>
            </button>
            <Link
              to="/insights"
              className="px-4 py-2 rounded-xl uvmr-liquid-glass text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              View All Insights
            </Link>
            <Link
              to="/blogs"
              className="px-4 py-2 rounded-xl uvmr-liquid-glass text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              View All Blogs
            </Link>
          </div>
        </div>

        {/* Track 1: Insights moving Left */}
        <div className="space-y-5">
          <MarqueeRow direction="left" durationSec={46} paused={marqueePaused}>
            {publishedInsights.map((ins) => {
              const ind = state.industries.find((i) => i.id === ins.industryId);
              return (
                <MagicCard key={ins.id} liquidGlass className="w-[330px] sm:w-[380px] shrink-0 p-6">
                  <Link to={`/insights/${ins.slug}`} className="h-full flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <StatusBadge tone="neutral">{ind?.name || 'Insight'}</StatusBadge>
                        <span className="font-mono-telemetry text-[var(--text-muted)]">{ins.monthYear}</span>
                      </div>
                      <h3 className="text-base font-display font-bold text-[var(--text-primary)] leading-snug">
                        {ins.title}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{ins.excerpt}</p>
                    </div>
                    <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                      <span className="text-base font-mono-telemetry font-bold text-[var(--accent-emerald)]">
                        {ins.telemetryMetric}
                      </span>
                      <span className="text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1">
                        Read Insight <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                </MagicCard>
              );
            })}
          </MarqueeRow>

          {/* Track 2: Competitor Blogs moving Right */}
          <div id="blogs">
            <MarqueeRow direction="right" durationSec={50} paused={marqueePaused}>
              {publishedBlogs.map((blog) => {
                const ind = state.industries.find((i) => i.id === blog.industryId);
                return (
                  <MagicCard key={blog.id} liquidGlass className="w-[330px] sm:w-[380px] shrink-0 p-6">
                    <Link to={`/blogs/${blog.slug}`} className="h-full flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <StatusBadge tone="neutral">{blog.competitorFocus}</StatusBadge>
                          <span className="font-mono-telemetry text-[var(--text-muted)]">{blog.readTime}</span>
                        </div>
                        <h3 className="text-base font-display font-bold text-[var(--text-primary)] leading-snug">
                          {blog.title}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{blog.excerpt}</p>
                      </div>
                      <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                        <span className="text-[var(--text-muted)] truncate">{ind?.name}</span>
                        <span className="font-bold text-[var(--accent-crimson)] inline-flex items-center gap-1 shrink-0">
                          Read Blog <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </Link>
                  </MagicCard>
                );
              })}
            </MarqueeRow>
          </div>
        </div>
      </section>

      {/* 6. INSTITUTIONAL TESTIMONIALS (BENTO + TWO-WAY MARQUEE) */}
      <TestimonialsSection />

      {/* 7. ANIMATED BEAM PLATFORM ARCHITECTURE & TRUST */}
      <PlatformArchitectureSection />
    </>
  );
};
