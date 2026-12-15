import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Award, CheckCircle2, Globe2, MapPin, Search, ShieldCheck } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import { cn } from '../../utils/format';
import { Breadcrumbs, EmptyState, StatusBadge } from '../../components/ui/UiPrimitives';
import { ReportCard } from '../../components/marketplace/ReportCard';
import { SeoHead } from '../../components/seo/SeoHead';

export const PublishersDirectoryPage: React.FC = () => {
  const { state } = usePlatform();
  const [q, setQ] = useState('');
  const [industryFilter, setIndustryFilter] = useState('all');

  const verifiedPublishers = useMemo(() => {
    const query = q.trim().toLowerCase();
    return state.publishers.filter((p) => {
      if (p.verificationStatus !== 'verified') return false;
      if (industryFilter !== 'all' && !p.industryIds.includes(industryFilter)) return false;
      if (query && !`${p.name} ${p.tagline} ${p.headquarters}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [state.publishers, q, industryFilter]);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <SeoHead
        title="Vetted Global Research Publishers Directory | UVMR Group"
        description="Explore verified independent market research houses and UVMR Research Studio vetted under our 4-stage methodology protocol."
        canonical="https://uvmrgroup.com/publishers"
      />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Publishers Directory' }]} />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent-crimson)]">
            4-Stage Vetted Partners
          </span>
          <h1 className="mt-1 text-2xl sm:text-4xl font-display font-bold text-[var(--text-primary)] tracking-tight">
            Global Publisher Directory
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)] max-w-2xl">
            Every publisher on UVMR Group passes institutional integrity, primary methodology, granularity, and reseller
            rights verification.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search publishers..."
              className="uvmr-input !pl-9 !min-h-[40px] !w-56 text-xs"
            />
          </div>
          <select
            value={industryFilter}
            onChange={(e) => setIndustryFilter(e.target.value)}
            aria-label="Filter publishers by industry specialty"
            className="uvmr-select !w-auto !min-h-[40px] text-xs"
          >
            <option value="all">All Industry Specialties</option>
            {state.industries.map((ind) => (
              <option key={ind.id} value={ind.id}>
                {ind.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {verifiedPublishers.map((pub) => {
          const pubReports = state.reports.filter(
            (r) => r.publisherId === pub.id && r.status === 'published'
          ).length;
          return (
            <article key={pub.id} className="uvmr-card uvmr-card-interactive p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'w-12 h-12 rounded-xl flex items-center justify-center font-display font-bold text-base shrink-0 border',
                        pub.isInternalStudio
                          ? 'bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)] border-[var(--accent-crimson)]/40'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-strong)]'
                      )}
                    >
                      {pub.monogram}
                    </div>
                    <div>
                      <h2 className="text-base font-display font-bold text-[var(--text-primary)]">{pub.name}</h2>
                      <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" /> {pub.headquarters}
                      </p>
                    </div>
                  </div>
                  <StatusBadge tone={pub.isInternalStudio ? 'crimson' : 'emerald'}>
                    {pub.isInternalStudio ? 'Internal Studio' : 'Verified'}
                  </StatusBadge>
                </div>

                <p className="text-xs font-semibold text-[var(--text-primary)]">{pub.tagline}</p>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-3">{pub.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {pub.regions.map((r) => (
                    <span
                      key={r}
                      className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[0.65rem] text-[var(--text-muted)]"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <span className="font-mono-telemetry text-[var(--text-muted)]">
                  Est. {pub.foundedYear} &bull; {pub.legacyCatalogCount + pubReports} Reports
                </span>
                <Link
                  to={`/publishers/${pub.slug}`}
                  className="font-bold text-[var(--accent-crimson)] hover:underline inline-flex items-center gap-1"
                >
                  Storefront <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export const PublisherStorefrontPage: React.FC = () => {
  const { slug } = useParams();
  const { state } = usePlatform();
  const [search, setSearch] = useState('');

  const publisher = state.publishers.find((p) => p.slug === slug);

  if (!publisher) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title="Publisher Storefront Not Found"
          description="The requested publisher partner does not exist."
          action={
            <Link to="/publishers" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-semibold">
              View All Publishers
            </Link>
          }
        />
      </div>
    );
  }

  const pubReports = state.reports.filter(
    (r) =>
      r.publisherId === publisher.id &&
      r.status === 'published' &&
      (!search.trim() || r.title.toLowerCase().includes(search.trim().toLowerCase()))
  );

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <SeoHead
        title={`${publisher.name} â€” Verified Publisher Storefront | UVMR Group`}
        description={publisher.description}
        canonical={`https://uvmrgroup.com/publishers/${publisher.slug}`}
      />
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Publishers', to: '/publishers' },
          { label: publisher.name },
        ]}
      />

      {/* Storefront Hero Banner */}
      <section className="uvmr-card p-6 sm:p-8 bg-gradient-to-r from-[var(--bg-elevated)] via-[var(--bg-card)] to-[var(--bg-elevated)] space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              className={cn(
                'w-16 h-16 rounded-2xl flex items-center justify-center font-display font-bold text-xl shrink-0 border',
                publisher.isInternalStudio
                  ? 'bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)] border-[var(--accent-crimson)]/40'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-strong)]'
              )}
            >
              {publisher.monogram}
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone={publisher.isInternalStudio ? 'crimson' : 'emerald'}>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{publisher.isInternalStudio ? 'UVMR Research Studio' : '4-Stage Vetted Partner'}</span>
                </StatusBadge>
                <span className="text-xs font-mono-telemetry text-[var(--text-muted)]">
                  Founded {publisher.foundedYear} &bull; Rating {publisher.rating}/5.0
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">
                {publisher.name}
              </h1>
              <p className="text-sm text-[var(--text-secondary)] max-w-2xl">{publisher.description}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            <Link
              to="/custom-research"
              className="px-4 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold hover:bg-[var(--accent-crimson-hover)] text-center"
            >
              Request Custom Scope
            </Link>
            <Link
              to={`/reports?publisher=${publisher.id}`}
              className="px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-primary)] text-center"
            >
              View in Full Catalogue
            </Link>
          </div>
        </div>

        {/* Vetting & Metadata Bar */}
        <div className="pt-5 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <MapPin className="w-4 h-4 text-[var(--accent-crimson)]" />
            <span>HQ: {publisher.headquarters}</span>
          </div>
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <Globe2 className="w-4 h-4 text-[var(--text-muted)]" />
            <span>Regions: {publisher.regions.join(', ')}</span>
          </div>
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <Award className="w-4 h-4 text-[var(--accent-emerald)]" />
            <span>Legacy + Live Catalog: {publisher.legacyCatalogCount + pubReports.length} Reports</span>
          </div>
          <div className="flex items-center gap-2 text-[var(--accent-emerald)] font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Methodology Audited {publisher.vetting.auditedAt ?? '2026'}</span>
          </div>
        </div>
      </section>

      {/* Publisher Report Catalogue */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">
            Published Catalogue ({pubReports.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${publisher.name} reports...`}
              className="uvmr-input !pl-9 !min-h-[40px] text-xs"
            />
          </div>
        </div>

        {pubReports.length === 0 ? (
          <EmptyState
            title="No Live Reports Matching Filter"
            description="Adjust your search term or explore custom research requests with this partner."
          />
        ) : (
          <div className="space-y-4">
            {pubReports.map((rep) => (
              <ReportCard key={rep.id} report={rep} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
