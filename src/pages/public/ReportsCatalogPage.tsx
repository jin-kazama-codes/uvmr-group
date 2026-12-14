import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Filter, LayoutGrid, LayoutList, RotateCcw, Scale, Search, Sparkles } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { GeographyRegion, ReportType } from '../../types/domain';
import { cn, formatCurrencyFromUsd } from '../../utils/format';
import { Breadcrumbs, EmptyState, Pagination } from '../../components/ui/UiPrimitives';
import { ModalDialog } from '../../components/ui/ModalDialog';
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

const REPORT_TYPES: ReportType[] = [
  'Syndicated Market Report',
  'UVMR Original Research',
  'Dataset & Forecast Model',
  'Industry Benchmark',
];

export const ReportsCatalogPage: React.FC = () => {
  const { state, toggleCompareReport } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') ?? '';
  const initialIndustry = searchParams.get('industry') ?? searchParams.get('sector') ?? 'all';
  const initialPub = searchParams.get('publisher') ?? 'all';

  const [query, setQuery] = useState(initialQuery);
  const [industrySlug, setIndustrySlug] = useState(initialIndustry);
  const [geography, setGeography] = useState<string>('all');
  const [reportType, setReportType] = useState<string>('all');
  const [publisherId, setPublisherId] = useState<string>(initialPub);
  const [sortBy, setSortBy] = useState<'relevance' | 'newest' | 'popularity' | 'price_asc' | 'price_desc'>('relevance');
  const [viewMode, setViewMode] = useState<'cards' | 'compact'>('cards');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [compareOpen, setCompareOpen] = useState(false);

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

    let list = publishedReports.filter((r) => {
      if (targetInd && r.industryId !== targetInd.id) return false;
      if (geography !== 'all' && r.geography !== geography && !r.regions.includes(geography as GeographyRegion)) {
        return false;
      }
      if (reportType !== 'all' && r.reportType !== reportType) return false;
      if (publisherId !== 'all' && r.publisherId !== publisherId) return false;
      if (q) {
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
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'newest') return b.publishedAt.localeCompare(a.publishedAt);
      if (sortBy === 'popularity') return b.popularityScore - a.popularityScore;
      if (sortBy === 'price_asc') return a.pricing.single - b.pricing.single;
      if (sortBy === 'price_desc') return b.pricing.single - a.pricing.single;
      return b.popularityScore - a.popularityScore;
    });

    return list;
  }, [publishedReports, query, industrySlug, geography, reportType, publisherId, sortBy, state.industries, state.publishers]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const resetFilters = () => {
    setQuery('');
    setIndustrySlug('all');
    setGeography('all');
    setReportType('all');
    setPublisherId('all');
    setSortBy('relevance');
    setPage(1);
    setSearchParams({});
  };

  const compareReports = useMemo(
    () => state.reports.filter((r) => state.compareReportIds.includes(r.id)),
    [state.reports, state.compareReportIds]
  );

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
          { label: 'Reports Catalogue', to: '/reports' },
          ...(activeIndustryObj ? [{ label: activeIndustryObj.name }] : []),
        ]}
      />

      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent-crimson)]">
            UVMR Marketplace Catalogue
          </span>
          <h1 className="mt-1 text-2xl sm:text-4xl font-display font-bold text-[var(--text-primary)] tracking-tight">
            {activeIndustryObj ? `${activeIndustryObj.name} Reports` : 'Syndicated & Proprietary Market Reports'}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)] max-w-2xl">
            Multi-publisher market sizing reports with transparent licensing, AEO structured briefs, and Phase 1 mock
            forecast datasets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {compareReports.length > 0 && (
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="px-4 py-2 rounded-xl uvmr-liquid-glass border-[var(--border-strong)] text-xs font-display font-semibold text-[var(--text-primary)] hover:border-[var(--accent-crimson)] inline-flex items-center gap-2 transition-colors"
            >
              <Scale className="w-4 h-4 text-[var(--accent-crimson)]" />
              <span>Compare ({compareReports.length}/3)</span>
            </button>
          )}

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
          <div>
            <label htmlFor="cat-search" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
              Keyword / Report ID
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="cat-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. Logistics, UVMR-101, BESS..."
                className="uvmr-input !pl-9 !min-h-[40px] text-xs"
              />
            </div>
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

          {/* Report Type Filter */}
          <div>
            <label htmlFor="cat-type" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
              Report Format / Type
            </label>
            <select
              id="cat-type"
              value={reportType}
              onChange={(e) => {
                setReportType(e.target.value);
                setPage(1);
              }}
              className="uvmr-select !min-h-[40px] text-xs"
            >
              <option value="all">All Report Types</option>
              {REPORT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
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

          <div className="p-3.5 rounded-xl bg-[var(--accent-crimson-soft)] border border-[var(--accent-crimson)]/25 space-y-2">
            <p className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-crimson)]" />
              Need Custom Granularity?
            </p>
            <p className="text-[0.7rem] text-[var(--text-secondary)]">
              UVMR Research Studio builds custom TAM models and country breakdowns in 2â€“4 weeks.
            </p>
            <Link to="/custom-research" className="inline-block text-xs font-bold text-[var(--accent-crimson)] hover:underline">
              Scope Custom Study &rarr;
            </Link>
          </div>
        </aside>

        {/* Right Results Column */}
        <div className="lg:col-span-9 space-y-4">
          {/* Sort & Count Bar */}
          <div className="uvmr-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Showing <strong className="text-[var(--text-primary)]">{filtered.length}</strong> live catalog reports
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

          {/* Load more + Pagination */}
          {filtered.length > paged.length && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setPageSize((s) => s + 6)}
                className="px-5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-crimson)]"
              >
                Load More Reports ({filtered.length - paged.length} remaining)
              </button>
            </div>
          )}

          <Pagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>

      {/* Compare Dialog */}
      <ModalDialog
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Side-by-Side Report Comparison"
        subtitle={`Comparing ${compareReports.length} shortlisted market reports`}
        maxWidthClass="max-w-4xl"
      >
        {compareReports.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">Select reports using the Compare button to evaluate them side by side.</p>
        ) : (
          <div className="uvmr-table-region">
            <table className="uvmr-table">
              <thead>
                <tr>
                  <th>Parameter</th>
                  {compareReports.map((r) => (
                    <th key={r.id}>
                      <div className="flex items-center justify-between gap-2">
                        <span>{r.reportCode}</span>
                        <button
                          type="button"
                          onClick={() => toggleCompareReport(r.id)}
                          className="text-[0.65rem] text-[var(--accent-crimson)] underline"
                        >
                          Remove
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>Title</th>
                  {compareReports.map((r) => (
                    <td key={r.id} className="font-semibold text-[var(--text-primary)]">
                      <Link to={`/reports/${r.slug}`} onClick={() => setCompareOpen(false)} className="hover:underline">
                        {r.title}
                      </Link>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Base Value</th>
                  {compareReports.map((r) => (
                    <td key={r.id} className="font-mono-telemetry">
                      {r.baseYearValue} ({r.baseYear})
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Forecast Value</th>
                  {compareReports.map((r) => (
                    <td key={r.id} className="font-mono-telemetry">
                      {r.forecastValue} ({r.forecastYear})
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>CAGR (Mock)</th>
                  {compareReports.map((r) => (
                    <td key={r.id} className="font-mono-telemetry font-bold text-[var(--accent-emerald)]">
                      {r.cagr}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Single / Enterprise</th>
                  {compareReports.map((r) => (
                    <td key={r.id} className="font-mono-telemetry">
                      {formatCurrencyFromUsd(r.pricing.single, state.currency)} /{' '}
                      {formatCurrencyFromUsd(r.pricing.enterprise, state.currency)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};
