import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Globe2, Layers, Sparkles, TrendingUp } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { MacroCluster } from '../../types/domain';
import { cn } from '../../utils/format';
import { Breadcrumbs, EmptyState, StatusBadge } from '../../components/ui/UiPrimitives';
import { ReportCard } from '../../components/marketplace/ReportCard';
import { SeoHead } from '../../components/seo/SeoHead';

export const IndustriesDirectoryPage: React.FC = () => {
  const { state } = usePlatform();
  const [cluster, setCluster] = useState<'all' | MacroCluster>('all');

  const visibleIndustries = useMemo(
    () => state.industries.filter((ind) => cluster === 'all' || ind.cluster === cluster),
    [state.industries, cluster]
  );

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <SeoHead
        title="15 Strategic Industry Verticals Directory | UVMR Group"
        description="Browse all 15 strategic market research sectors covered by UVMR Group across global publishers and proprietary research."
        canonical="https://uvmrgroup.com/industries"
      />

      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Industry Directory' }]} />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent-crimson)]">
            Global Sector Taxonomy
          </span>
          <h1 className="mt-1 text-2xl sm:text-4xl font-display font-bold text-[var(--text-primary)] tracking-tight">
            15 Strategic Industry Verticals
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)] max-w-2xl">
            Every vertical unifies third-party syndicated publisher intelligence with UVMR Research Studio primary models.
          </p>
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
              <div className="relative h-44 overflow-hidden">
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

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{ind.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {ind.themes.map((th) => (
                      <span
                        key={th}
                        className="px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[0.68rem] text-[var(--text-muted)]"
                      >
                        {th}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                  <div className="text-xs font-mono-telemetry">
                    <span className="text-[var(--text-muted)]">Mock Index: </span>
                    <strong className="text-[var(--accent-emerald)]">{ind.cagrHighlight} CAGR</strong>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      to={`/reports?industry=${ind.slug}`}
                      className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      Reports
                    </Link>
                    <Link
                      to={`/industries/${ind.slug}`}
                      className="text-xs font-bold text-[var(--accent-crimson)] hover:underline inline-flex items-center gap-1"
                    >
                      Sector Hub <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export const IndustryDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { state } = usePlatform();

  const industry = state.industries.find((i) => i.slug === slug);

  if (!industry) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 py-12">
        <EmptyState
          title="Industry Vertical Not Found"
          description="The requested industry sector does not exist or has moved."
          action={
            <Link to="/industries" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-semibold">
              Back to Industry Directory
            </Link>
          }
        />
      </div>
    );
  }

  const sectorReports = state.reports.filter(
    (r) => r.industryId === industry.id && r.status === 'published'
  );
  const sectorInsights = state.insights.filter(
    (i) => i.industryId === industry.id && i.status === 'published'
  );
  const sectorBlogs = state.blogs.filter(
    (b) => b.industryId === industry.id && b.status === 'published'
  );

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${industry.name} Market Research Reports`,
    description: industry.itemListDescription,
    numberOfItems: sectorReports.length,
    itemListElement: sectorReports.map((r, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: r.title,
      url: `https://uvmrgroup.com/reports/${r.slug}`,
    })),
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <SeoHead
        title={`${industry.name} Market Research & Forecasts | UVMR Group`}
        description={industry.description}
        canonical={`https://uvmrgroup.com/industries/${industry.slug}`}
        jsonLd={schema}
      />

      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Industries', to: '/industries' },
          { label: industry.name },
        ]}
      />

      {/* Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-[var(--border-strong)] min-h-[270px] flex items-end p-6 sm:p-10">
        <img
          src={industry.image}
          alt={industry.name}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(6,12,24,0.92) 0%, rgba(6,12,24,0.78) 60%, rgba(6,12,24,0.55) 100%)',
          }}
        />
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="crimson">{industry.clusterLabel}</StatusBadge>
            <span className="text-xs font-mono-telemetry text-slate-200">
              {industry.baselineReportsCount + sectorReports.length} Indexed Reports
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-display font-bold text-white tracking-tight">{industry.name}</h1>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{industry.description}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {industry.themes.map((t) => (
              <span
                key={t}
                className="px-2.5 py-1 rounded-md bg-white/10 border border-white/20 text-xs text-slate-100"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Telemetry Highlights */}
      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="uvmr-card p-5">
          <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[var(--accent-crimson)]" /> Simulated Sector Benchmark
          </dt>
          <dd className="mt-1 text-2xl font-mono-telemetry font-bold text-[var(--text-primary)]">
            {industry.marketSizeHighlight}
          </dd>
        </div>
        <div className="uvmr-card p-5">
          <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-[var(--accent-emerald)]" /> Mock Sector Growth Pace
          </dt>
          <dd className="mt-1 text-2xl font-mono-telemetry font-bold text-[var(--accent-emerald)]">
            {industry.cagrHighlight} Avg CAGR
          </dd>
        </div>
        <div className="uvmr-card p-5">
          <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
            <Globe2 className="w-4 h-4 text-[var(--text-muted)]" /> Live Marketplace Dossiers
          </dt>
          <dd className="mt-1 text-2xl font-mono-telemetry font-bold text-[var(--text-primary)]">
            {sectorReports.length} Published
          </dd>
        </div>
      </dl>

      {/* Reports in this Industry */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl sm:text-2xl font-display font-bold text-[var(--text-primary)]">
            {industry.name} Research Dossiers
          </h2>
          <Link
            to={`/reports?industry=${industry.slug}`}
            className="text-xs font-semibold text-[var(--accent-crimson)] hover:underline"
          >
            Open with Full Catalogue Filters &rarr;
          </Link>
        </div>

        {sectorReports.length === 0 ? (
          <EmptyState
            title="Live Catalog Dossiers Coming Soon"
            description="Browse our full catalog or commission a custom research study in this sector."
            action={
              <Link
                to="/custom-research"
                className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" /> Request Custom Sector Study
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {sectorReports.map((rep) => (
              <ReportCard key={rep.id} report={rep} />
            ))}
          </div>
        )}
      </section>

      {/* Related Editorial Briefs */}
      {(sectorInsights.length > 0 || sectorBlogs.length > 0) && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[var(--border-subtle)]">
          <div className="space-y-3">
            <h3 className="text-base font-display font-bold text-[var(--text-primary)]">Related Insights</h3>
            {sectorInsights.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">Explore all insights on the Insights portal.</p>
            ) : (
              sectorInsights.map((ins) => (
                <Link
                  key={ins.id}
                  to={`/insights/${ins.slug}`}
                  className="uvmr-card uvmr-card-interactive p-4 block space-y-1"
                >
                  <div className="text-xs font-mono-telemetry text-[var(--text-muted)]">{ins.monthYear}</div>
                  <div className="text-sm font-display font-bold text-[var(--text-primary)]">{ins.title}</div>
                </Link>
              ))
            )}
          </div>
          <div className="space-y-3">
            <h3 className="text-base font-display font-bold text-[var(--text-primary)]">Competitor Blogs</h3>
            {sectorBlogs.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">Explore all competitive blogs on the Blogs portal.</p>
            ) : (
              sectorBlogs.map((bl) => (
                <Link
                  key={bl.id}
                  to={`/blogs/${bl.slug}`}
                  className="uvmr-card uvmr-card-interactive p-4 block space-y-1"
                >
                  <div className="text-xs font-mono-telemetry text-[var(--accent-crimson)]">{bl.competitorFocus}</div>
                  <div className="text-sm font-display font-bold text-[var(--text-primary)]">{bl.title}</div>
                </Link>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
};
