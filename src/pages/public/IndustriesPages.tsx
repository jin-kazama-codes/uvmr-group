import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, FileText, Search } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { MacroCluster } from '../../types/domain';
import { cn } from '../../utils/format';
import { fuzzyMatchScore } from '../../utils/fuzzySearch';
import { BorderBeam, ShimmerButton } from '../../components/magic/MagicSurfaces';
import { Breadcrumbs } from '../../components/ui/UiPrimitives';
import { SeoHead } from '../../components/seo/SeoHead';

export const IndustriesDirectoryPage: React.FC = () => {
  const { state } = usePlatform();
  const navigate = useNavigate();
  const [cluster, setCluster] = useState<'all' | MacroCluster>('all');
  const [reportQuery, setReportQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const publishedReports = useMemo(
    () => state.reports.filter((r) => r.status === 'published'),
    [state.reports]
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
    const q = reportQuery.trim().toLowerCase();
    if (q.length < 2) return [];

    const industryById = new Map(state.industries.map((i) => [i.id, i.name]));
    const publisherById = new Map(state.publishers.map((p) => [p.id, p.name]));

    return publishedReports
      .map((r) => {
        const industryName = industryById.get(r.industryId) ?? '';
        const publisherName = publisherById.get(r.publisherId) ?? '';
        const score = fuzzyMatchScore(q, [
          r.title,
          r.subtitle,
          r.reportCode,
          r.geography,
          r.aeoBrief,
          r.seo?.metaTitle,
          r.seo?.metaDescription,
          industryName,
          publisherName,
        ]);
        return { report: r, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || b.report.popularityScore - a.report.popularityScore)
      .slice(0, 6)
      .map((item) => item.report);
  }, [reportQuery, publishedReports, state.industries, state.publishers]);

  const visibleIndustries = useMemo(
    () => state.industries.filter((ind) => cluster === 'all' || ind.cluster === cluster),
    [state.industries, cluster]
  );

  const handleReportSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    const q = reportQuery.trim();
    navigate(q ? `/reports?q=${encodeURIComponent(q)}` : '/reports');
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <SeoHead
        title="15 Strategic Industry Verticals Directory | UVMR Group"
        description="Browse all 15 strategic market research sectors covered by UVMR Group across global publishers and proprietary research."
        canonical="https://uvmrgroup.com/industries"
      />

      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Industries' }]} />

      <div className="flex flex-col gap-5 pb-6 border-b border-[var(--border-subtle)]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent-crimson)]">
              Industries We Cover
            </span>
            <h1 className="mt-1 text-2xl sm:text-4xl font-display font-bold text-[var(--text-primary)] tracking-tight">
              15 Strategic Industries
            </h1>
          </div>

          <div ref={searchBoxRef} className="relative w-full lg:w-[440px] shrink-0">
            <BorderBeam roundedClass="rounded-xl" className="shadow-[var(--shadow-lg)]">
              <search>
                <form
                  onSubmit={handleReportSearch}
                  className="flex items-center gap-1 p-1 rounded-xl uvmr-liquid-glass-strong"
                >
                  <div className="relative flex-1 flex items-center">
                    <Search className="w-4 h-4 text-[var(--accent-emerald)] absolute left-3 pointer-events-none" />
                    <label htmlFor="industries-global-search" className="visually-hidden">
                      Search reports
                    </label>
                    <input
                      id="industries-global-search"
                      type="search"
                      value={reportQuery}
                      onFocus={() => setSearchFocused(true)}
                      onChange={(e) => {
                        setReportQuery(e.target.value);
                        setSearchFocused(true);
                      }}
                      className="w-full h-[34px] min-h-[34px] pl-9 pr-2 bg-transparent text-xs sm:text-sm text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                  <ShimmerButton type="submit" variant="crimson" className="shrink-0 !h-[34px] !min-h-[34px] !py-1 !px-4 text-xs">
                    <span>Search</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </ShimmerButton>
                </form>
              </search>
            </BorderBeam>

            {searchFocused && reportQuery.trim().length >= 2 && (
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
                    No matching reports found for &ldquo;{reportQuery.trim()}&rdquo;. Press Enter to view the full catalogue.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All Verticals (15)' },
            { id: 'tech', label: 'Tech & Mobility' },
            { id: 'infra', label: 'Infrastructure & BFSI' },
            { id: 'industry', label: 'Industrial & Logistics' },
            { id: 'consumer', label: 'Health & Consumer' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setCluster(btn.id as 'all' | MacroCluster)}
              className={cn(
                'px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors',
                cluster === btn.id
                  ? 'bg-[var(--accent-crimson)] text-white border-[var(--accent-crimson)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
              )}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleIndustries.map((ind) => {
          const liveReports = state.reports.filter(
            (r) => r.industryId === ind.id && r.status === 'published'
          ).length;
          return (
            <article key={ind.id} className="uvmr-card uvmr-card-interactive overflow-hidden flex flex-col">
              <div className="relative h-48 overflow-hidden">
                <img src={ind.image} alt={ind.name} className="w-full h-full object-cover" loading="lazy" />
                <div
                  className="absolute inset-0"
                  style={{
                    background: 'linear-gradient(180deg, rgba(6,12,24,0.2) 0%, rgba(6,12,24,0.88) 100%)',
                  }}
                />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                  <div>
                    <span className="text-[0.65rem] font-mono-telemetry uppercase tracking-wider text-cyan-300">
                      {ind.clusterLabel}
                    </span>
                    <h2 className="text-lg font-display font-bold text-white">{ind.name}</h2>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-black/60 text-white text-[0.7rem] font-mono-telemetry">
                    {ind.baselineReportsCount + liveReports} Reports
                  </span>
                </div>
              </div>

              <div className="p-5">
                <Link
                  to={`/reports?industry=${ind.slug}`}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#C81E32] to-[#E54B5D] text-white text-sm font-bold shadow-[0_6px_18px_rgba(200,30,50,0.28)] hover:brightness-110 transition-all flex items-center justify-center gap-2"
                >
                  <span>Reports</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
