import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Building2, FileText, Layers, Search, TrendingUp } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import { cn } from '../../utils/format';
import { fuzzyMatchScore } from '../../utils/fuzzySearch';
import { Breadcrumbs, EmptyState, StatusBadge } from '../../components/ui/UiPrimitives';
import { ReportCard } from '../../components/marketplace/ReportCard';
import { SeoHead } from '../../components/seo/SeoHead';

type ResultTab = 'all' | 'reports' | 'insights' | 'blogs' | 'industries' | 'publishers';

export const SearchResultsPage: React.FC = () => {
  const { state } = usePlatform();
  const [params, setParams] = useSearchParams();
  const qParam = params.get('q') ?? '';
  const [inputVal, setInputVal] = useState(qParam);
  const [tab, setTab] = useState<ResultTab>('all');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const q = qParam.trim().toLowerCase();

  const results = useMemo(() => {
    const reports = state.reports
      .filter((r) => r.status === 'published')
      .map((r) => ({
        item: r,
        score: q ? fuzzyMatchScore(q, [r.title, r.subtitle, r.reportCode, r.geography, r.aeoBrief]) : 1,
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item);

    const insights = state.insights
      .filter((i) => i.status === 'published')
      .map((i) => ({
        item: i,
        score: q ? fuzzyMatchScore(q, [i.title, i.excerpt, i.author]) : 1,
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item);

    const blogs = state.blogs
      .filter((b) => b.status === 'published')
      .map((b) => ({
        item: b,
        score: q ? fuzzyMatchScore(q, [b.title, b.excerpt, b.competitorFocus]) : 1,
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item);

    const industries = state.industries
      .map((ind) => ({
        item: ind,
        score: q ? fuzzyMatchScore(q, [ind.name, ind.description, ...ind.themes]) : 1,
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item);

    const publishers = state.publishers
      .filter((p) => p.verificationStatus === 'verified')
      .map((p) => ({
        item: p,
        score: q ? fuzzyMatchScore(q, [p.name, p.tagline, p.headquarters]) : 1,
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item);

    return { reports, insights, blogs, industries, publishers };
  }, [q, state]);

  const liveSuggestions = useMemo(() => {
    const liveQ = inputVal.trim().toLowerCase();
    if (liveQ.length < 2) return [];
    return state.reports
      .filter((r) => r.status === 'published')
      .map((r) => ({
        r,
        score: fuzzyMatchScore(liveQ, [r.title, r.subtitle, r.reportCode, r.geography, r.aeoBrief]),
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((x) => x.r);
  }, [inputVal, state.reports]);

  const totalMatches =
    results.reports.length +
    results.insights.length +
    results.blogs.length +
    results.industries.length +
    results.publishers.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setParams(inputVal.trim() ? { q: inputVal.trim() } : {});
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <SeoHead
        title={`Search Results${qParam ? `: ${qParam}` : ''} | UVMR Group`}
        description="Cross-platform search across UVMR syndicated market reports, strategic insights, blogs, industries, and vetted publishers."
      />

      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Search Results' }]} />

      <div className="uvmr-card p-6 space-y-4">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">
          Global Intelligence Search
        </h1>
        <search>
          <div ref={searchBoxRef} className="relative max-w-2xl">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={inputVal}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setInputVal(e.target.value);
                    setSearchFocused(true);
                  }}
                  className="uvmr-input !pl-10"
                />
              </div>
              <button
                type="submit"
                className="px-6 min-h-[44px] rounded-xl bg-[var(--accent-crimson)] text-white text-sm font-semibold hover:bg-[var(--accent-crimson-hover)]"
              >
                Search Index
              </button>
            </form>
            {searchFocused && inputVal.trim().length >= 2 && (
              <div
                role="region"
                aria-label="Search suggestions"
                className="absolute left-0 right-0 mt-2 bg-[#ffffff] [html[data-theme='dark']_&]:bg-[#0b1220] border border-[var(--border-strong)] rounded-2xl p-3.5 z-[90] space-y-1.5 shadow-[0_24px_60px_rgba(15,23,42,0.18)]"
              >
                {liveSuggestions.length > 0 ? (
                  liveSuggestions.map((r) => (
                    <Link
                      key={r.id}
                      to={`/reports/${r.slug}`}
                      onClick={() => setSearchFocused(false)}
                      className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-[var(--accent-emerald-soft)] transition-colors"
                    >
                      <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
                        {r.title}
                      </span>
                      <span className="text-[0.68rem] font-mono-telemetry text-[var(--accent-crimson)] shrink-0">
                        {r.reportCode}
                      </span>
                    </Link>
                  ))
                ) : (
                  <p className="text-xs text-[var(--text-muted)] px-2 py-1">No matching reports found.</p>
                )}
              </div>
            )}
          </div>
        </search>

        <div className="flex flex-wrap gap-2 pt-1">
          {[
            { id: 'all', label: `All Results (${totalMatches})` },
            { id: 'reports', label: `Reports (${results.reports.length})` },
            { id: 'insights', label: `Insights (${results.insights.length})` },
            { id: 'blogs', label: `Blogs (${results.blogs.length})` },
            { id: 'industries', label: `Industries (${results.industries.length})` },
            { id: 'publishers', label: `Publishers (${results.publishers.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as ResultTab)}
              className={cn(
                'px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors',
                tab === t.id
                  ? 'bg-[var(--accent-crimson)] text-white border-[var(--accent-crimson)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {totalMatches === 0 ? (
        <EmptyState
          title={`No intelligence found for "${qParam}"`}
          description="Try broader terms (e.g. Logistics, Semiconductor, BESS, AI) or commission custom scope research."
          action={
            <Link
              to="/custom-research"
              className="px-5 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-semibold"
            >
              Request Custom Research Study
            </Link>
          }
        />
      ) : (
        <div className="space-y-8">
          {(tab === 'all' || tab === 'reports') && results.reports.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-display font-bold flex items-center gap-2">
                <FileText className="w-5 h-5 text-[var(--accent-crimson)]" />
                Market Research Reports ({results.reports.length})
              </h2>
              <div className="space-y-4">
                {results.reports.map((r) => (
                  <ReportCard key={r.id} report={r} />
                ))}
              </div>
            </section>
          )}

          {(tab === 'all' || tab === 'insights') && results.insights.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-display font-bold flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[var(--accent-emerald)]" />
                Strategic Insights ({results.insights.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.insights.map((ins) => (
                  <Link key={ins.id} to={`/insights/${ins.slug}`} className="uvmr-card uvmr-card-interactive p-5 space-y-2">
                    <div className="flex justify-between text-xs">
                      <StatusBadge tone="neutral">{ins.monthYear}</StatusBadge>
                      <span className="font-mono-telemetry font-bold text-[var(--accent-crimson)]">{ins.telemetryMetric}</span>
                    </div>
                    <h3 className="font-display font-bold text-sm text-[var(--text-primary)]">{ins.title}</h3>
                    <p className="text-xs text-[var(--text-muted)] line-clamp-2">{ins.excerpt}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(tab === 'all' || tab === 'blogs') && results.blogs.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-display font-bold flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[var(--text-muted)]" />
                Competitor Blogs ({results.blogs.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.blogs.map((b) => (
                  <Link key={b.id} to={`/blogs/${b.slug}`} className="uvmr-card uvmr-card-interactive p-5 space-y-2">
                    <StatusBadge tone="neutral">{b.competitorFocus}</StatusBadge>
                    <h3 className="font-display font-bold text-sm text-[var(--text-primary)]">{b.title}</h3>
                    <p className="text-xs text-[var(--text-muted)] line-clamp-2">{b.excerpt}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(tab === 'all' || tab === 'industries') && results.industries.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-display font-bold flex items-center gap-2">
                <Layers className="w-5 h-5 text-[var(--accent-emerald)]" />
                Industry Verticals ({results.industries.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.industries.map((ind) => (
                  <Link
                    key={ind.id}
                    to={`/industries/${ind.slug}`}
                    className="uvmr-card uvmr-card-interactive p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <h3 className="font-display font-bold text-sm text-[var(--text-primary)]">{ind.name}</h3>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">{ind.clusterLabel}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(tab === 'all' || tab === 'publishers') && results.publishers.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-display font-bold flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[var(--accent-crimson)]" />
                Vetted Publishers ({results.publishers.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.publishers.map((p) => (
                  <Link key={p.id} to={`/publishers/${p.slug}`} className="uvmr-card uvmr-card-interactive p-5 space-y-2">
                    <h3 className="font-display font-bold text-sm text-[var(--text-primary)]">{p.name}</h3>
                    <p className="text-xs text-[var(--text-muted)]">{p.tagline}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
