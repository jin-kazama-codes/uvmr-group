import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FileText, Filter, LayoutGrid, LayoutList, RotateCcw, Search } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { GeographyRegion } from '../../types/domain';
import { cn } from '../../utils/format';
import { fuzzyMatchScore } from '../../utils/fuzzySearch';
import { Breadcrumbs, EmptyState, Pagination } from '../../components/ui/UiPrimitives';
import { ReportCard } from '../../components/marketplace/ReportCard';
import { SeoHead } from '../../components/seo/SeoHead';

const GEOGRAPHIES: GeographyRegion[] = [
  'Global',
  'North America',
  'Europe',
  'Asia-Pacific',
  'India',
  'Middle East & Africa',
  'Latin America',
];

export const ReportsCatalogPage: React.FC = () => {
  const { state } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') ?? '';
  const initialIndustry = searchParams.get('industry') ?? searchParams.get('sector') ?? 'all';
  const initialPub = searchParams.get('publisher') ?? 'all';

  const [query, setQuery] = useState(initialQuery);
  const [industrySlug, setIndustrySlug] = useState(initialIndustry);
  const [geography, setGeography] = useState<string>('all');
  const [publisherId, setPublisherId] = useState<string>(initialPub);
  const [sortBy, setSortBy] = useState<'relevance' | 'newest' | 'popularity' | 'price_asc' | 'price_desc'>('relevance');
  const [viewMode, setViewMode] = useState<'cards' | 'compact'>('cards');
  const [page, setPage] = useState(1);
  const pageSize = 6;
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

  const urlSearchQuery = searchParams.get('q') ?? '';
  useEffect(() => {
    setQuery(urlSearchQuery);
    setPage(1);
  }, [urlSearchQuery]);

  const publishedReports = useMemo(
    () => state.reports.filter((r) => r.status === 'published'),
    [state.reports]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const targetInd = state.industries.find((i) => i.slug === industrySlug);
    const industryById = new Map(state.industries.map((i) => [i.id, i.name]));
    const publisherById = new Map(state.publishers.map((p) => [p.id, p.name]));

    let list = publishedReports
      .map((r) => {
        if (targetInd && r.industryId !== targetInd.id) return { r, score: 0 };
        if (geography !== 'all' && r.geography !== geography && !r.regions.includes(geography as GeographyRegion)) {
          return { r, score: 0 };
        }
        if (publisherId !== 'all' && r.publisherId !== publisherId) return { r, score: 0 };
        if (q) {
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
          return { r, score };
        }
        return { r, score: 1 };
      })
      .filter((entry) => entry.score > 0);

    list = [...list].sort((a, b) => {
      if (sortBy === 'newest') return b.r.publishedAt.localeCompare(a.r.publishedAt);
      if (sortBy === 'popularity') return b.r.popularityScore - a.r.popularityScore;
      if (sortBy === 'price_asc') return a.r.pricing.single - b.r.pricing.single;
      if (sortBy === 'price_desc') return b.r.pricing.single - a.r.pricing.single;
      if (q && b.score !== a.score) return b.score - a.score;
      return b.r.popularityScore - a.r.popularityScore;
    });

    return list.map((entry) => entry.r);
  }, [publishedReports, query, industrySlug, geography, publisherId, sortBy, state.industries, state.publishers]);

  const reportSuggestions = useMemo(() => {
    if (query.trim().length < 2) return [];
    return filtered.slice(0, 6);
  }, [filtered, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const resetFilters = () => {
    setQuery('');
    setIndustrySlug('all');
    setGeography('all');
    setPublisherId('all');
    setSortBy('relevance');
    setPage(1);
    setSearchParams({});
  };

  const activeIndustryObj = state.industries.find((i) => i.slug === industrySlug);
  const hasSearchQuery = Boolean(urlSearchQuery.trim());

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <SeoHead
        title={`${activeIndustryObj ? `${activeIndustryObj.name} ` : ''}Market Research Reports Catalogue | UVMR Group`}
        description="Filter syndicated market research reports and UVMR Research Studio reports across 15 industries, global geographies, and vetted publishers."
        canonical="https://uvmrgroup.com/reports"
        robots={hasSearchQuery ? 'noindex, follow' : 'index, follow'}
      />

      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Reports', to: '/reports' },
          ...(activeIndustryObj ? [{ label: activeIndustryObj.name }] : []),
        ]}
      />

      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent-crimson)]">
            UVMR GROUP REPORT CATALOGUE
          </span>
          <h1 className="mt-1 text-2xl sm:text-4xl font-display font-bold text-[var(--text-primary)] tracking-tight">
            {activeIndustryObj ? `${activeIndustryObj.name} Reports` : 'Market Research Reports'}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)] max-w-2xl">
            Browse syndicated market research reports from partner publishers covering global and regional markets
            across 15 core industries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-label="Editorial card view"
              className={cn(
                'p-1.5 rounded-lg transition-colors',
                viewMode === 'cards' ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
              )}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compact')}
              aria-label="Compact list view"
              className={cn(
                'p-1.5 rounded-lg transition-colors',
                viewMode === 'compact' ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
              )}
            >
              <LayoutList className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Filters Sidebar + Report List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Filter Sidebar */}
        <aside className="lg:col-span-3 uvmr-card p-5 space-y-5 lg:sticky lg:top-20">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
              <Filter className="w-4 h-4 text-[var(--accent-crimson)]" />
              Refine Catalogue
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[var(--accent-crimson)] hover:underline inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Search */}
          <div ref={searchBoxRef} className="relative">
            <label htmlFor="cat-search" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
              Keyword / Report ID
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="cat-search"
                type="search"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                  setSearchFocused(true);
                }}
                className="uvmr-input !pl-9 !min-h-[40px] text-xs"
              />
            </div>
            {searchFocused && query.trim().length >= 2 && (
              <div
                role="region"
                aria-label="Report search suggestions"
                className="absolute left-0 right-0 mt-1.5 bg-[#ffffff] [html[data-theme='dark']_&]:bg-[#0b1220] border border-[var(--border-strong)] rounded-xl p-2.5 z-[90] space-y-1 shadow-[0_20px_50px_rgba(15,23,42,0.18)]"
              >
                {reportSuggestions.length > 0 ? (
                  reportSuggestions.map((r) => (
                    <Link
                      key={r.id}
                      to={`/reports/${r.slug}`}
                      onClick={() => setSearchFocused(false)}
                      className="flex items-start gap-2 px-2.5 py-2 rounded-lg hover:bg-[var(--accent-emerald-soft)] transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-[var(--accent-crimson)] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--text-primary)] truncate">{r.title}</div>
                        <div className="text-[0.65rem] text-[var(--text-muted)] truncate">{r.reportCode}</div>
                      </div>
                    </Link>
                  ))
                ) : (
                  <p className="text-[0.7rem] text-[var(--text-muted)] px-2 py-1">No matching reports found.</p>
                )}
              </div>
            )}
          </div>

          {/* Industry Filter */}
          <div>
            <label htmlFor="cat-industry" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
              Industry Vertical
            </label>
            <select
              id="cat-industry"
              value={industrySlug}
              onChange={(e) => {
                setIndustrySlug(e.target.value);
                setPage(1);
              }}
              className="uvmr-select !min-h-[40px] text-xs"
            >
              <option value="all">All 15 Industries</option>
              {state.industries.map((ind) => (
                <option key={ind.id} value={ind.slug}>
                  {ind.name}
                </option>
              ))}
            </select>
          </div>

          {/* Geography Filter */}
          <div>
            <label htmlFor="cat-geo" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
              Geography
            </label>
            <select
              id="cat-geo"
              value={geography}
              onChange={(e) => {
                setGeography(e.target.value);
                setPage(1);
              }}
              className="uvmr-select !min-h-[40px] text-xs"
            >
              <option value="all">All Regions</option>
              {GEOGRAPHIES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          {/* Publisher Filter */}
          <div>
            <label htmlFor="cat-pub" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
              Publisher Partner
            </label>
            <select
              id="cat-pub"
              value={publisherId}
              onChange={(e) => {
                setPublisherId(e.target.value);
                setPage(1);
              }}
              className="uvmr-select !min-h-[40px] text-xs"
            >
              <option value="all">All Vetted Publishers &amp; Studio</option>
              {state.publishers
                .filter((p) => p.verificationStatus === 'verified')
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
            </select>
          </div>
        </aside>

        {/* Right Results Column */}
        <div className="lg:col-span-9 space-y-4">
          {/* Sort & Count Bar */}
          <div className="uvmr-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Showing live catalog reports
            </p>

            <div className="flex items-center gap-2">
              <label htmlFor="cat-sort" className="text-xs text-[var(--text-muted)]">
                Sort by:
              </label>
              <select
                id="cat-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="uvmr-select !w-auto !min-h-[36px] !py-1 text-xs font-semibold"
              >
                <option value="relevance">Relevance</option>
                <option value="popularity">Most Popular</option>
                <option value="newest">Newest Releases</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Report Cards */}
          {paged.length === 0 ? (
            <EmptyState
              title="No matching reports found"
              description="Try clearing filters or submit a Custom Research scoping brief for our analysts."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-semibold"
                >
                  Clear All Filters
                </button>
              }
            />
          ) : (
            <div className={cn(viewMode === 'compact' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4')}>
              {paged.map((report) => (
                <ReportCard key={report.id} report={report} compact={viewMode === 'compact'} />
              ))}
            </div>
          )}

          <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>
    </div>
  );
};
