import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, CheckCircle2, Clock, FileText, Search } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import { formatDateShort } from '../../utils/format';
import { fuzzyMatchScore } from '../../utils/fuzzySearch';
import { BorderBeam, ShimmerButton } from '../../components/magic/MagicSurfaces';
import { Breadcrumbs, EmptyState, StatusBadge } from '../../components/ui/UiPrimitives';
import { SeoHead } from '../../components/seo/SeoHead';
import { ArticleAuthorCard, EditorialContactSection } from '../../components/editorial/EditorialExtras';

export const InsightsListPage: React.FC = () => {
  const { state } = usePlatform();
  const [industryId, setIndustryId] = useState('all');
  const [q, setQ] = useState('');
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

  const industryNameById = useMemo(
    () => new Map(state.industries.map((ind) => [ind.id, ind.name])),
    [state.industries]
  );

  const items = useMemo(() => {
    const query = q.trim().toLowerCase();
    const base = state.insights.filter((ins) => {
      if (ins.status !== 'published') return false;
      if (industryId !== 'all' && ins.industryId !== industryId) return false;
      return true;
    });

    if (!query) return base;

    return base
      .map((ins) => {
        const indName = industryNameById.get(ins.industryId) ?? '';
        const score = fuzzyMatchScore(query, [
          ins.title,
          ins.excerpt,
          ins.author,
          indName,
          ins.monthYear,
          ...(ins.takeaways ?? []),
        ]);
        return { ins, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.ins);
  }, [state.insights, industryId, q, industryNameById]);

  const insightSuggestions = useMemo(() => {
    if (q.trim().length < 2) return [];
    return items.slice(0, 6);
  }, [items, q]);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <SeoHead
        title="Strategic Market Insights & Analysis | UVMR Group"
        description="Industry-wise analyst briefings, macro CapEx benchmarks, and simulated market telemetry across 15 verticals."
        canonical="https://uvmrgroup.com/insights"
      />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Insights' }]} />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent-crimson)]">
            LATEST MARKET INSIGHTS
          </span>
          <h1 className="mt-1 text-2xl sm:text-4xl font-display font-bold text-[var(--text-primary)] tracking-tight">
            Strategic Insights &amp; Analysis
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <div ref={searchBoxRef} className="relative flex-1 sm:flex-initial sm:w-[360px]">
            <BorderBeam roundedClass="rounded-xl" className="shadow-[var(--shadow-lg)]">
              <search>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSearchFocused(false);
                  }}
                  className="flex items-center gap-1 p-1 rounded-xl uvmr-liquid-glass-strong"
                >
                  <div className="relative flex-1 flex items-center">
                    <Search className="w-4 h-4 text-[var(--accent-emerald)] absolute left-3 pointer-events-none" />
                    <label htmlFor="insights-search" className="visually-hidden">
                      Search insights
                    </label>
                    <input
                      id="insights-search"
                      type="search"
                      value={q}
                      onFocus={() => setSearchFocused(true)}
                      onChange={(e) => {
                        setQ(e.target.value);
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
            {searchFocused && q.trim().length >= 2 && (
              <div
                role="region"
                aria-label="Insight search suggestions"
                className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-[300px] sm:w-[380px] bg-[#ffffff] [html[data-theme='dark']_&]:bg-[#0b1220] border border-[var(--border-strong)] rounded-2xl p-3.5 z-[90] space-y-2 shadow-[0_24px_60px_rgba(15,23,42,0.18)]"
              >
                <p className="text-[0.68rem] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[var(--accent-crimson)]" />
                  Matching Strategic Insights
                </p>
                {insightSuggestions.length > 0 ? (
                  <div className="space-y-1 max-h-[260px] overflow-y-auto pr-1">
                    {insightSuggestions.map((ins) => {
                      const indName = industryNameById.get(ins.industryId) || 'Cross-Sector';
                      return (
                        <Link
                          key={ins.id}
                          to={`/insights/${ins.slug}`}
                          onClick={() => setSearchFocused(false)}
                          className="block px-3 py-2 rounded-xl hover:bg-[var(--accent-emerald-soft)] transition-colors"
                        >
                          <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                            {ins.title}
                          </div>
                          <div className="text-[0.68rem] text-[var(--text-muted)] truncate">
                            {indName} &bull; {ins.monthYear}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-[var(--text-muted)] px-2 py-1.5">
                    No matching insights found for &ldquo;{q.trim()}&rdquo;.
                  </p>
                )}
              </div>
            )}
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

                <div className="pt-4 border-t border-[var(--border-subtle)] flex justify-end">
                  <span className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#C81E32] to-[#E54B5D] text-white text-xs font-bold shadow-[0_6px_18px_rgba(200,30,50,0.28)] hover:brightness-110 transition-all inline-flex items-center gap-1.5 shrink-0">
                    Read Insight <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <EditorialContactSection source="Insights" />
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
  const featuredImage = insight.image || ind?.image;
  const authorProfile = insight.authorId
    ? state.authors.find((a) => a.id === insight.authorId && a.active)
    : state.authors.find((a) => a.name.toLowerCase() === insight.author.toLowerCase() && a.active);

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
        </header>

        {/* Featured Image */}
        {featuredImage && (
          <figure className="uvmr-card overflow-hidden">
            <img
              src={featuredImage}
              alt={insight.title}
              className="w-full h-64 sm:h-80 object-cover"
            />
          </figure>
        )}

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

        {/* Author Section at Bottom */}
        <ArticleAuthorCard author={authorProfile} />
      </article>

      <EditorialContactSection source="Insights" articleTitle={insight.title} />
    </div>
  );
};

export const BlogsListPage: React.FC = () => {
  const { state } = usePlatform();
  const [industryId, setIndustryId] = useState('all');
  const [q, setQ] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const blogSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (blogSearchRef.current && !blogSearchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const industryNameById = useMemo(
    () => new Map(state.industries.map((ind) => [ind.id, ind.name])),
    [state.industries]
  );

  const items = useMemo(() => {
    const query = q.trim().toLowerCase();
    const base = state.blogs.filter((b) => {
      if (b.status !== 'published') return false;
      if (industryId !== 'all' && b.industryId !== industryId) return false;
      return true;
    });
    if (!query) return base;
    return base
      .map((b) => {
        const indName = industryNameById.get(b.industryId) ?? '';
        const score = fuzzyMatchScore(query, [b.title, b.excerpt, b.competitorFocus, indName, b.author]);
        return { b, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.b);
  }, [state.blogs, industryId, q, industryNameById]);

  const blogSuggestions = useMemo(() => {
    if (q.trim().length < 2) return [];
    return items.slice(0, 6);
  }, [items, q]);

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
            COMPETITIVE ANALYSIS
          </span>
          <h1 className="mt-1 text-2xl sm:text-4xl font-display font-bold text-[var(--text-primary)] tracking-tight">
            Blogs &amp; Market Competitors
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <div ref={blogSearchRef} className="relative flex-1 sm:flex-initial sm:w-[360px]">
            <BorderBeam roundedClass="rounded-xl" className="shadow-[var(--shadow-lg)]">
              <search>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSearchFocused(false);
                  }}
                  className="flex items-center gap-1 p-1 rounded-xl uvmr-liquid-glass-strong"
                >
                  <div className="relative flex-1 flex items-center">
                    <Search className="w-4 h-4 text-[var(--accent-emerald)] absolute left-3 pointer-events-none" />
                    <label htmlFor="blogs-search" className="visually-hidden">
                      Search blogs
                    </label>
                    <input
                      id="blogs-search"
                      type="search"
                      value={q}
                      onFocus={() => setSearchFocused(true)}
                      onChange={(e) => {
                        setQ(e.target.value);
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
            {searchFocused && q.trim().length >= 2 && (
              <div
                role="region"
                aria-label="Blog search suggestions"
                className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-[300px] sm:w-[380px] bg-[#ffffff] [html[data-theme='dark']_&]:bg-[#0b1220] border border-[var(--border-strong)] rounded-2xl p-3.5 z-[90] space-y-2 shadow-[0_24px_60px_rgba(15,23,42,0.18)]"
              >
                <p className="text-[0.68rem] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[var(--accent-crimson)]" />
                  Matching Blogs &amp; Competitors
                </p>
                {blogSuggestions.length > 0 ? (
                  <div className="space-y-1 max-h-[260px] overflow-y-auto pr-1">
                    {blogSuggestions.map((blog) => (
                      <Link
                        key={blog.id}
                        to={`/blogs/${blog.slug}`}
                        onClick={() => setSearchFocused(false)}
                        className="block px-3 py-2 rounded-xl hover:bg-[var(--accent-emerald-soft)] transition-colors"
                      >
                        <div className="text-xs font-semibold text-[var(--text-primary)] truncate">{blog.title}</div>
                        <div className="text-[0.68rem] text-[var(--text-muted)] truncate">
                          {blog.competitorFocus} &bull; {blog.readTime}
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[var(--text-muted)] px-2 py-1.5">
                    No matching blogs found for &ldquo;{q.trim()}&rdquo;.
                  </p>
                )}
              </div>
            )}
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
                  <div className="flex items-center justify-end">
                    <span className="text-xs font-mono-telemetry text-[var(--text-muted)]">{blog.readTime}</span>
                  </div>
                  <h2 className="text-lg font-display font-bold text-[var(--text-primary)] leading-snug">
                    <Link to={`/blogs/${blog.slug}`} className="hover:text-[var(--accent-crimson)]">
                      {blog.title}
                    </Link>
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{blog.excerpt}</p>
                </div>

                <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3 text-xs">
                  <span className="text-[var(--text-muted)]">{ind?.name} &bull; {formatDateShort(blog.publishedAt)}</span>
                  <Link
                    to={`/blogs/${blog.slug}`}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#C81E32] to-[#E54B5D] text-white text-xs font-bold shadow-[0_6px_18px_rgba(200,30,50,0.28)] hover:brightness-110 transition-all inline-flex items-center gap-1.5 shrink-0"
                  >
                    Read Blog <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <EditorialContactSection source="Blogs" />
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
  const featuredImage = blog.image || ind?.image;
  const authorProfile = blog.authorId
    ? state.authors.find((a) => a.id === blog.authorId && a.active)
    : state.authors.find((a) => a.name.toLowerCase() === blog.author.toLowerCase() && a.active);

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
        </header>

        {/* Featured Image */}
        {featuredImage && (
          <figure className="uvmr-card overflow-hidden">
            <img
              src={featuredImage}
              alt={blog.title}
              className="w-full h-64 sm:h-80 object-cover"
            />
          </figure>
        )}

        {/* Single Unified Content Box */}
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

        {/* Author Section at Bottom */}
        <ArticleAuthorCard author={authorProfile} />
      </article>

      <EditorialContactSection source="Blogs" articleTitle={blog.title} />
    </div>
  );
};
