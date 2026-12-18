import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  FileText,
  Pause,
  Play,
  Search,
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

  const reportSuggestions = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    if (q.length < 2) return [];

    const industryById = new Map(state.industries.map((i) => [i.id, i.name]));
    const publisherById = new Map(state.publishers.map((p) => [p.id, p.name]));

    return publishedReports
      .filter((r) => {
        const industryName = industryById.get(r.industryId) ?? '';
        const publisherName = publisherById.get(r.publisherId) ?? '';
        const hay = [
          r.title,
          r.subtitle,
          r.reportCode,
          r.geography,
          r.aeoBrief,
          r.seo?.metaTitle,
          r.seo?.metaDescription,
          industryName,
          publisherName,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => b.popularityScore - a.popularityScore)
      .slice(0, 6);
  }, [heroQuery, publishedReports, state.industries, state.publishers]);

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    const trimmed = heroQuery.trim();
    navigate(trimmed ? `/reports?q=${encodeURIComponent(trimmed)}` : '/reports');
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
        description="Explore verified syndicated research from 120+ vetted global publishers and proprietary UVMR Research Studio reports across 15 strategic industry verticals."
        canonical="https://uvmrgroup.com/"
        jsonLd={homeSchema}
      />

      {/* 1. BEAMED 3D HERO SECTION (THREE.JS WAVE + PARTICLES + RIPPLE + TEXT ANIMATIONS) */}
      <section className="relative z-20 overflow-x-clip border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        {/* Background Lattice & Particles Clipped Within Hero */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <HeroThreeField />
          <Particles quantity={48} className="opacity-75" />
        </div>

        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-10 sm:pb-16 lg:pt-10 lg:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Typography, Text Animations & Search Omnibar */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full uvmr-liquid-glass text-xs font-semibold text-[var(--text-primary)]">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-emerald)] uvmr-pulse-dot shadow-[0_0_10px_var(--accent-emerald)]" />
              <span className="font-mono-telemetry font-semibold text-[0.7rem] tracking-wider">
                UVMR GROUP // PUBLISHER PARTNER
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.7rem] font-display font-bold text-[var(--text-primary)] leading-[1.14] tracking-tight">
              Syndicated{' '}
              <WordRotate
                words={['Market Research', 'Industry Reports', 'Sector Forecasts', 'Market Intelligence']}
                className="font-editorial italic font-normal text-[var(--text-secondary)] px-1"
              />
              <br />
              from <AuroraText>Global Publishers</AuroraText>
            </h1>

            <p className="text-base sm:text-lg font-normal text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              Universal View Market Research Group (UVMR Group) partners with global research publishers to provide
              syndicated industry reports across 15 core verticals for corporate strategy and executive decisions.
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
                      <Search className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--accent-emerald)] absolute left-3 sm:left-3.5 pointer-events-none" />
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
                        placeholder="Search market research reports..."
                        className="w-full min-h-[48px] pl-10 sm:pl-11 pr-2 bg-transparent text-[0.8125rem] sm:text-sm md:text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                      />
                    </div>
                    <ShimmerButton type="submit" variant="crimson" className="shrink-0 !min-h-[48px] !px-6">
                      <span>Search Reports</span>
                      <ArrowRight className="w-4 h-4" />
                    </ShimmerButton>
                  </form>
                </search>
              </BorderBeam>

              {searchFocused && heroQuery.trim().length >= 2 && (
                <div
                  role="region"
                  aria-label="Search suggestions"
                  className="absolute left-0 right-0 mt-2.5 bg-[#ffffff] [html[data-theme='dark']_&]:bg-[#0b1220] border border-[var(--border-strong)] rounded-2xl p-4 z-[90] space-y-2 shadow-[0_24px_60px_rgba(15,23,42,0.18)]"
                >
                  <p className="text-[0.68rem] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[var(--accent-crimson)]" />
                    Matching Market Research Reports
                  </p>
                  {reportSuggestions.length > 0 ? (
                    <div className="space-y-1 max-h-[285px] overflow-y-auto pr-1">
                      {reportSuggestions.map((r) => (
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
                            <div className="text-[0.7rem] text-[var(--text-muted)] truncate">
                              {r.reportCode} &bull; {r.geography} &bull; {r.baseYearValue} &rarr; {r.forecastValue}
                            </div>
                          </div>
                          <span className="text-[0.7rem] font-mono-telemetry font-bold text-[var(--accent-emerald)] shrink-0">
                            {r.cagr}
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--text-muted)] px-2 py-2">
                      No matching reports found for &ldquo;{heroQuery.trim()}&rdquo;. Press Enter to view the full catalogue.
                    </p>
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
                  Indexed Reports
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

            {/* Primary Action Button */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <ShimmerButton to="/reports" variant="glass">
                <Compass className="w-4 h-4 text-[var(--text-secondary)]" />
                <span>Explore Catalogue</span>
              </ShimmerButton>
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

      {/* 2. MOVING REPORT CARDS STRIP */}
      <section aria-label="Featured market research reports" className="py-6 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <MarqueeRow direction="left" durationSec={38} paused={marqueePaused}>
          {publishedReports.slice(0, 10).map((r) => {
            const industry = state.industries.find((i) => i.id === r.industryId);
            const categoryImg = industry?.image || r.coverImage;
            return (
              <Link
                key={r.id}
                to={`/reports/${r.slug}`}
                className="uvmr-liquid-glass px-4 py-2.5 rounded-xl flex items-center gap-3 hover:border-[var(--border-strong)] transition-colors shrink-0"
              >
                <img
                  src={categoryImg}
                  alt={industry?.name || r.title}
                  loading="lazy"
                  className="w-8 h-8 rounded-lg object-cover shrink-0 border border-[var(--border-subtle)] bg-[var(--bg-subtle)]"
                />
                <div className="min-w-0">
                  <span className="text-xs font-display font-bold text-[var(--text-primary)] block max-w-[220px] truncate">
                    {r.title}
                  </span>
                  <span className="text-[0.65rem] text-[var(--text-muted)] flex items-center gap-1.5">
                    <span className="font-mono-telemetry font-semibold text-[var(--accent-crimson)]">
                      {r.reportCode}
                    </span>
                    <span>&bull;</span>
                    <span className="truncate max-w-[120px]">{industry?.name || r.geography}</span>
                    <span>&bull;</span>
                    <span className="font-mono-telemetry font-bold text-[var(--accent-emerald)]">{r.cagr}</span>
                  </span>
                </div>
              </Link>
            );
          })}
        </MarqueeRow>
      </section>

      {/* 3. INDUSTRIES WE COVER (INTERACTIVE LIQUID GLASS SECTOR TERMINAL) */}
      <IndustriesShowcaseSection />

      {/* 4. FEATURED HIGH-DEMAND DOSSIERS */}
      <section className="py-14 border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="mt-1 text-3xl font-display font-bold text-[var(--text-primary)]">
                High-Demand <AuroraText>Market Intelligence Reports</AuroraText>
              </h2>
            </div>
            <Link
              to="/reports"
              className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent-crimson)] transition-colors inline-flex items-center gap-1.5"
            >
              <span>View All Reports ({publishedReports.length})</span>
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
      <section id="insights" className="py-16 sm:py-20 bg-[var(--bg-canvas)] overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)]">
                Strategic Insights &amp;{' '}
                <span className="font-editorial italic font-normal text-[var(--text-secondary)]">Analysis</span>
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                Market analysis on industry trends, policy updates, and demand outlooks across 15 core industries.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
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
          </div>
        </div>

        {/* Track 1: Insights moving Left */}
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
                  <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-end">
                    <span className="text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1">
                      Read Insight <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              </MagicCard>
            );
          })}
        </MarqueeRow>

          {/* Clear Separation + Track 2: Blogs & Market Competitors moving Right */}
          <div id="blogs" className="pt-10 border-t border-[var(--border-subtle)] space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)]">
                  Blogs &amp;{' '}
                  <span className="font-editorial italic font-normal text-[var(--text-secondary)]">
                    Market Competitors
                  </span>
                </h2>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  Articles covering top companies, key suppliers, and market competition across each industry.
                </p>
              </div>
              <Link
                to="/blogs"
                className="px-4 py-2 rounded-xl uvmr-liquid-glass text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] shrink-0"
              >
                View All Blogs
              </Link>
            </div>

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
