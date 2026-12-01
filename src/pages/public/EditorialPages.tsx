import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, CheckCircle2, Clock, Search, TrendingUp, User } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import { formatDateShort } from '../../utils/format';
import { Breadcrumbs, EmptyState, StatusBadge } from '../../components/ui/UiPrimitives';
import { SeoHead } from '../../components/seo/SeoHead';

export const InsightsListPage: React.FC = () => {
  const { state } = usePlatform();
  const [industryId, setIndustryId] = useState('all');
  const [q, setQ] = useState('');

  const items = useMemo(() => {
    const query = q.trim().toLowerCase();
    return state.insights.filter((ins) => {
      if (ins.status !== 'published') return false;
      if (industryId !== 'all' && ins.industryId !== industryId) return false;
      if (query && !`${ins.title} ${ins.excerpt} ${ins.author}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [state.insights, industryId, q]);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <SeoHead
        title="Strategic Market Insights & Analysis | UVMR Group"
        description="Industry-wise analyst briefings, macro CapEx benchmarks, and simulated market telemetry across 15 verticals."
        canonical="https://uvmrgroup.com/insights"
      />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Strategic Insights' }]} />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent-crimson)]">
            Executive Intelligence Briefs
          </span>
          <h1 className="mt-1 text-2xl sm:text-4xl font-display font-bold text-[var(--text-primary)] tracking-tight">
            Strategic Insights &amp; Analysis
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)] max-w-2xl">
            Concise monthly briefings synthesizing CapEx flows, supply-chain decoupling, and regulatory inflection points.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter insights..."
              className="uvmr-input !pl-9 !min-h-[40px] !w-56 text-xs"
            />
          </div>
          <select
            value={industryId}
            onChange={(e) => setIndustryId(e.target.value)}
            aria-label="Filter insights by industry"
            className="uvmr-select !w-auto !min-h-[40px] text-xs"
          >
            <option value="all">All Industries</option>
            {state.industries.map((ind) => (
              <option key={ind.id} value={ind.id}>
                {ind.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState title="No Insights Found" description="Try clearing the industry filter or search query." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((ins) => {
            const ind = state.industries.find((i) => i.id === ins.industryId);
            return (
              <Link
                key={ins.id}
                to={`/insights/${ins.slug}`}
                className="uvmr-card uvmr-card-interactive p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge tone="neutral">{ind?.name || 'Cross-Sector'}</StatusBadge>
                    <span className="text-xs font-mono-telemetry text-[var(--text-muted)]">{ins.monthYear}</span>
                  </div>
                  <h2 className="text-lg font-display font-bold text-[var(--text-primary)] leading-snug">
                    {ins.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{ins.excerpt}</p>
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)] flex items-end justify-between gap-3">
                  <div>
                    <span className="text-lg font-mono-telemetry font-bold text-[var(--accent-crimson)] block">
                      {ins.telemetryMetric}
                    </span>
                    <span className="text-[0.68rem] text-[var(--text-muted)]">{ins.telemetryLabel}</span>
                  </div>
                  <span className="text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1 shrink-0">
                    Read <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const InsightDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { state } = usePlatform();
  const insight = state.insights.find((i) => i.slug === slug);

  if (!insight) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title="Insight Not Found"
          description="The requested market insight could not be located."
          action={
            <Link to="/insights" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-semibold">
              Back to Insights
            </Link>
          }
        />
      </div>
    );
  }

  const ind = state.industries.find((i) => i.id === insight.industryId);
  const relatedReports = state.reports.filter((r) => insight.relatedReportIds.includes(r.id));

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: insight.title,
    datePublished: insight.publishedAt,
    author: { '@type': 'Person', name: insight.author },
    publisher: { '@type': 'Organization', name: 'UVMR Group' },
    description: insight.excerpt,
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <SeoHead
        title={insight.seo.metaTitle || `${insight.title} | UVMR Insights`}
        description={insight.seo.metaDescription || insight.excerpt}
        canonical={insight.seo.canonicalUrl}
        jsonLd={schema}
      />

      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Insights', to: '/insights' },
          { label: insight.seo.breadcrumbLabel || insight.title },
        ]}
      />

      <article className="space-y-8">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge tone="neutral">{ind?.name || 'Strategy'}</StatusBadge>
            <span className="text-xs font-mono-telemetry text-[var(--text-muted)] inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> {insight.monthYear}
            </span>
            <span className="text-xs text-[var(--text-muted)] inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {insight.readTime}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-display font-bold text-[var(--text-primary)] leading-tight tracking-tight">
            {insight.title}
          </h1>

          <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <User className="w-3.5 h-3.5 text-[var(--accent-crimson)]" /> {insight.author}
            </span>
            <span>&bull;</span>
            <span className="text-[var(--text-muted)]">{insight.authorRole}</span>
          </div>
        </header>

        {/* Telemetry Highlight Box */}
        <div className="uvmr-liquid-glass rounded-2xl p-6 border-l-4 border-l-[var(--accent-crimson)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[0.68rem] font-bold uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[var(--accent-emerald)]" /> Telemetric Highlight (Phase 1 Mock)
            </span>
            <p className="text-sm font-semibold text-[var(--text-primary)] mt-1">{insight.telemetryLabel}</p>
          </div>
          <span className="text-3xl font-display font-bold font-mono-telemetry text-[var(--accent-emerald)]">
            {insight.telemetryMetric}
          </span>
        </div>

        {/* Key Takeaways */}
        <div className="uvmr-card p-6 space-y-3 bg-[var(--bg-subtle)]">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Key Strategic Takeaways
          </h2>
          <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
            {insight.takeaways.map((t, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--accent-emerald)] shrink-0 mt-0.5" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="uvmr-card p-6 sm:p-8 space-y-5 text-base text-[var(--text-secondary)] leading-relaxed">
          {insight.bodyParagraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        {relatedReports.length > 0 && (
          <section className="space-y-4 pt-4 border-t border-[var(--border-subtle)]">
            <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">
              Referenced Market Dossiers
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {relatedReports.map((r) => (
                <Link key={r.id} to={`/reports/${r.slug}`} className="uvmr-card uvmr-card-interactive p-5 space-y-2">
                  <span className="text-xs font-mono-telemetry font-bold text-[var(--accent-crimson)]">{r.reportCode}</span>
                  <h3 className="font-display font-bold text-sm text-[var(--text-primary)]">{r.title}</h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {r.baseYearValue} &rarr; {r.forecastValue} ({r.cagr} CAGR)
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
};

export const BlogsListPage: React.FC = () => {
  const { state } = usePlatform();
  const [industryId, setIndustryId] = useState('all');
  const [q, setQ] = useState('');

  const items = useMemo(() => {
    const query = q.trim().toLowerCase();
    return state.blogs.filter((b) => {
      if (b.status !== 'published') return false;
      if (industryId !== 'all' && b.industryId !== industryId) return false;
      if (query && !`${b.title} ${b.excerpt} ${b.competitorFocus}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [state.blogs, industryId, q]);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <SeoHead
        title="Strategic Blogs & Market Competitors | UVMR Group"
        description="Long-form competitive teardowns, vendor benchmarks, and market positioning analysis across global industries."
        canonical="https://uvmrgroup.com/blogs"
      />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Blogs' }]} />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent-crimson)]">
            Competitive Teardowns
          </span>
          <h1 className="mt-1 text-2xl sm:text-4xl font-display font-bold text-[var(--text-primary)] tracking-tight">
            Blogs &amp; Market Competitors
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)] max-w-2xl">
            Deep dives into market leaders, hyperscalers, semiconductor foundries, and regional logistics giants.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search blogs..."
              className="uvmr-input !pl-9 !min-h-[40px] !w-56 text-xs"
            />
          </div>
          <select
            value={industryId}
            onChange={(e) => setIndustryId(e.target.value)}
            aria-label="Filter blogs by industry"
            className="uvmr-select !w-auto !min-h-[40px] text-xs"
          >
            <option value="all">All Industries</option>
            {state.industries.map((ind) => (
              <option key={ind.id} value={ind.id}>
                {ind.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState title="No Blogs Found" description="Try clearing the industry filter or search query." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((blog) => {
            const ind = state.industries.find((i) => i.id === blog.industryId);
            return (
              <article key={blog.id} className="uvmr-card uvmr-card-interactive p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge tone="neutral">{blog.competitorFocus}</StatusBadge>
                    <span className="text-xs font-mono-telemetry text-[var(--text-muted)]">{blog.readTime}</span>
                  </div>
                  <h2 className="text-lg font-display font-bold text-[var(--text-primary)] leading-snug">
                    <Link to={`/blogs/${blog.slug}`} className="hover:text-[var(--accent-crimson)]">
                      {blog.title}
                    </Link>
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{blog.excerpt}</p>
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                  <span className="text-[var(--text-muted)]">{ind?.name} &bull; {formatDateShort(blog.publishedAt)}</span>
                  <Link
                    to={`/blogs/${blog.slug}`}
                    className="font-bold text-[var(--accent-crimson)] hover:underline inline-flex items-center gap-1"
                  >
                    Read Blog <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { state } = usePlatform();
  const blog = state.blogs.find((b) => b.slug === slug);

  if (!blog) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title="Blog Article Not Found"
          description="The requested blog post could not be located."
          action={
            <Link to="/blogs" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-semibold">
              Back to Blogs
            </Link>
          }
        />
      </div>
    );
  }

  const ind = state.industries.find((i) => i.id === blog.industryId);
  const relatedReports = state.reports.filter((r) => blog.relatedReportIds.includes(r.id));

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    datePublished: blog.publishedAt,
    author: { '@type': 'Person', name: blog.author },
    publisher: { '@type': 'Organization', name: 'UVMR Group' },
    description: blog.excerpt,
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <SeoHead
        title={blog.seo.metaTitle || `${blog.title} | UVMR Blogs`}
        description={blog.seo.metaDescription || blog.excerpt}
        canonical={blog.seo.canonicalUrl}
        jsonLd={schema}
      />

      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Blogs', to: '/blogs' },
          { label: blog.seo.breadcrumbLabel || blog.title },
        ]}
      />

      <article className="space-y-8">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge tone="neutral">{blog.competitorFocus}</StatusBadge>
            {ind && <StatusBadge tone="neutral">{ind.name}</StatusBadge>}
            <span className="text-xs text-[var(--text-muted)] inline-flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" /> {blog.readTime}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-display font-bold text-[var(--text-primary)] leading-tight tracking-tight">
            {blog.title}
          </h1>

          <p className="text-xs text-[var(--text-muted)]">
            By <strong className="text-[var(--text-primary)]">{blog.author}</strong> ({blog.authorRole}) &bull; Published{' '}
            {formatDateShort(blog.publishedAt)}
          </p>
        </header>

        <div className="uvmr-card p-6 sm:p-8 space-y-6">
          {blog.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2.5">
              <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">{sec.heading}</h2>
              {sec.paragraphs.map((p, i) => (
                <p key={i} className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        {blog.comparisonRows && blog.comparisonRows.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">
              Competitive Benchmarking Matrix (Phase 1 Mock)
            </h2>
            <div className="uvmr-table-region">
              <table className="uvmr-table">
                <thead>
                  <tr>
                    <th>Competitor Cohort</th>
                    <th>Market Positioning</th>
                    <th>CapEx Focus</th>
                    <th className="!text-right">Simulated Share</th>
                  </tr>
                </thead>
                <tbody>
                  {blog.comparisonRows.map((row) => (
                    <tr key={row.company}>
                      <th className="font-semibold text-[var(--text-primary)]">{row.company}</th>
                      <td>{row.positioning}</td>
                      <td>{row.capexFocus}</td>
                      <td className="text-right font-mono-telemetry font-bold text-[var(--accent-crimson)]">
                        {row.shareEstimate}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {relatedReports.length > 0 && (
          <section className="space-y-4 pt-4 border-t border-[var(--border-subtle)]">
            <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">Companion Research Reports</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {relatedReports.map((r) => (
                <Link key={r.id} to={`/reports/${r.slug}`} className="uvmr-card uvmr-card-interactive p-5 space-y-1.5">
                  <span className="text-xs font-mono-telemetry font-bold text-[var(--accent-crimson)]">{r.reportCode}</span>
                  <h3 className="text-sm font-display font-bold text-[var(--text-primary)]">{r.title}</h3>
                  <p className="text-xs text-[var(--text-muted)]">View full 8-chapter dossier &rarr;</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
};
