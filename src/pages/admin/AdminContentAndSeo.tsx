import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Database,
  Globe,
  Layers,
  Lightbulb,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { Blog, Insight, PlatformUser, RedirectRule, SitemapBucket, UserRole } from '../../types/domain';
import { cn, slugify } from '../../utils/format';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { ThemeSelectorTriState } from '../../components/ui/ThemeToggle';
import { SeoHead } from '../../components/seo/SeoHead';

/* ======================== 16. INSIGHTS MANAGEMENT ======================== */
export const AdminInsightsPage: React.FC = () => {
  const { state, saveInsight, deleteInsight } = usePlatform();
  const { pushToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [industryId, setIndustryId] = useState(state.industries[0]?.id ?? 'ind-logistics');
  const [author, setAuthor] = useState('Dr. Meera Subramanian');
  const [telemetryMetric, setTelemetryMetric] = useState('+18.4%');
  const [telemetryLabel, setTelemetryLabel] = useState('Simulated Year-on-Year CapEx Shift');
  const [excerpt, setExcerpt] = useState('');
  const [body, setBody] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = slugify(title);
    const ins: Insight = {
      id: `ins-${Date.now()}`,
      slug,
      title,
      industryId,
      monthYear: 'Dec 2026',
      publishedAt: new Date().toISOString().slice(0, 10),
      author,
      authorRole: 'Senior Market Analyst',
      readTime: '5 min read',
      telemetryMetric,
      telemetryLabel,
      excerpt,
      takeaways: [excerpt],
      bodyParagraphs: body.split('\n').filter(Boolean),
      relatedReportIds: [state.reports[0]?.id].filter(Boolean),
      status: 'published',
      seo: {
        metaTitle: `${title} | UVMR Insights`,
        metaDescription: excerpt,
        canonicalUrl: `https://uvmrgroup.com/insights/${slug}`,
        breadcrumbLabel: title,
        indexable: true,
        doFollow: true,
        sitemapBucket: 'sitemap-insights.xml',
      },
    };
    saveInsight(ins);
    setModalOpen(false);
    setTitle('');
    setExcerpt('');
    setBody('');
    pushToast({ title: 'Insight Published', description: 'Live synced to Homepage Insights slider & /insights.' });
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Insights Management | UVMR CMS" description="Publish and edit market insights." />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold">Market Insights Management</h1>
          <p className="text-xs text-[var(--text-muted)]">Publishing adds briefs directly to the Homepage slider and /insights.</p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold inline-flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Publish Market Insight
        </button>
      </div>

      <div className="uvmr-table-region">
        <table className="uvmr-table">
          <thead>
            <tr>
              <th>Insight Title</th>
              <th>Industry</th>
              <th>Metric</th>
              <th>Date</th>
              <th>Status</th>
              <th className="!text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {state.insights.map((ins) => {
              const ind = state.industries.find((i) => i.id === ins.industryId);
              return (
                <tr key={ins.id}>
                  <th className="font-semibold text-[var(--text-primary)]">
                    <Link to={`/insights/${ins.slug}`} className="hover:underline">{ins.title}</Link>
                  </th>
                  <td>{ind?.name}</td>
                  <td className="font-mono-telemetry font-bold text-[var(--accent-crimson)]">{ins.telemetryMetric}</td>
                  <td className="text-xs">{ins.monthYear}</td>
                  <td><StatusBadge tone="emerald">{ins.status}</StatusBadge></td>
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() => deleteInsight(ins.id)}
                      className="p-1.5 text-[var(--text-muted)] hover:text-[var(--accent-crimson)]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ModalDialog open={modalOpen} onClose={() => setModalOpen(false)} title="Publish New Market Insight">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Insight Title *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="uvmr-input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Industry Vertical</label>
              <select value={industryId} onChange={(e) => setIndustryId(e.target.value)} className="uvmr-select">
                {state.industries.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Author</label>
              <input value={author} onChange={(e) => setAuthor(e.target.value)} className="uvmr-input" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Telemetry Highlight Metric</label>
              <input value={telemetryMetric} onChange={(e) => setTelemetryMetric(e.target.value)} className="uvmr-input font-mono-telemetry" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Metric Label</label>
              <input value={telemetryLabel} onChange={(e) => setTelemetryLabel(e.target.value)} className="uvmr-input" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Executive Abstract *</label>
            <textarea rows={2} required value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className="uvmr-textarea" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Full Insight Article Body *</label>
            <textarea rows={4} required value={body} onChange={(e) => setBody(e.target.value)} className="uvmr-textarea" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">Publish Live</button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};

/* ======================== 17. BLOG MANAGEMENT ======================== */
export const AdminBlogsPage: React.FC = () => {
  const { state, saveBlog, deleteBlog } = usePlatform();
  const { pushToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [industryId, setIndustryId] = useState(state.industries[0]?.id ?? 'ind-technology');
  const [competitorFocus, setCompetitorFocus] = useState('Tier-1 Ecosystem Leaders');
  const [author, setAuthor] = useState('David Chen');
  const [excerpt, setExcerpt] = useState('');
  const [body, setBody] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = slugify(title);
    const blog: Blog = {
      id: `blog-${Date.now()}`,
      slug,
      title,
      industryId,
      competitorFocus,
      publishedAt: new Date().toISOString().slice(0, 10),
      author,
      authorRole: 'Competitive Strategy Desk',
      readTime: '6 min read',
      excerpt,
      sections: [{ heading: 'Competitive Landscape Analysis', paragraphs: body.split('\n').filter(Boolean) }],
      relatedReportIds: [state.reports[0]?.id].filter(Boolean),
      status: 'published',
      seo: {
        metaTitle: `${title} | UVMR Blogs`,
        metaDescription: excerpt,
        canonicalUrl: `https://uvmrgroup.com/blogs/${slug}`,
        breadcrumbLabel: title,
        indexable: true,
        doFollow: true,
        sitemapBucket: 'sitemap-blogs.xml',
      },
    };
    saveBlog(blog);
    setModalOpen(false);
    setTitle('');
    setExcerpt('');
    setBody('');
    pushToast({ title: 'Strategic Blog Published', description: 'Live synced to Homepage Blogs slider & /blogs.' });
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Blog Management | UVMR CMS" description="Publish competitor teardowns and strategic blogs." />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Strategic Blog Management</h1>
        <button type="button" onClick={() => setModalOpen(true)} className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold inline-flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Write Strategic Blog
        </button>
      </div>

      <div className="uvmr-table-region">
        <table className="uvmr-table">
          <thead>
            <tr>
              <th>Blog Title</th>
              <th>Competitor Focus</th>
              <th>Industry</th>
              <th>Date</th>
              <th className="!text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {state.blogs.map((b) => {
              const ind = state.industries.find((i) => i.id === b.industryId);
              return (
                <tr key={b.id}>
                  <th className="font-semibold text-[var(--text-primary)]">
                    <Link to={`/blogs/${b.slug}`} className="hover:underline">{b.title}</Link>
                  </th>
                  <td><StatusBadge tone="amber">{b.competitorFocus}</StatusBadge></td>
                  <td>{ind?.name}</td>
                  <td className="font-mono-telemetry text-xs">{b.publishedAt}</td>
                  <td className="text-right">
                    <button type="button" onClick={() => deleteBlog(b.id)} className="p-1.5 text-[var(--text-muted)] hover:text-[var(--accent-crimson)]">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ModalDialog open={modalOpen} onClose={() => setModalOpen(false)} title="Author Strategic Blog Article">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Blog Title *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="uvmr-input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Industry</label>
              <select value={industryId} onChange={(e) => setIndustryId(e.target.value)} className="uvmr-select">
                {state.industries.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Competitor Focus</label>
              <input value={competitorFocus} onChange={(e) => setCompetitorFocus(e.target.value)} className="uvmr-input" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Author</label>
            <input value={author} onChange={(e) => setAuthor(e.target.value)} className="uvmr-input" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Summary Excerpt *</label>
            <textarea rows={2} required value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className="uvmr-textarea" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Full Article Body *</label>
            <textarea rows={4} required value={body} onChange={(e) => setBody(e.target.value)} className="uvmr-textarea" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">Publish Blog</button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};

/* ======================== 18. INDUSTRY MANAGEMENT ======================== */
export const AdminIndustriesPage: React.FC = () => {
  const { state, saveIndustry } = usePlatform();
  const { pushToast } = useToast();

  return (
    <div className="space-y-6">
      <SeoHead title="Industry Management (15 Verticals) | UVMR CMS" description="Manage sector taxonomy." />
      <h1 className="text-2xl font-display font-bold">Industry Verticals Management (15 Global Sectors)</h1>

      <div className="uvmr-table-region">
        <table className="uvmr-table">
          <thead>
            <tr>
              <th>Sector</th>
              <th>Macro Cluster</th>
              <th>Mock Benchmark</th>
              <th>CAGR</th>
              <th>Live Reports</th>
              <th className="!text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {state.industries.map((ind) => (
              <tr key={ind.id}>
                <th className="font-semibold text-[var(--text-primary)]">
                  <Link to={`/industries/${ind.slug}`} className="hover:underline flex items-center gap-2">
                    <img src={ind.image} alt="" className="w-8 h-6 rounded object-cover" />
                    <span>{ind.name}</span>
                  </Link>
                </th>
                <td><StatusBadge tone="neutral">{ind.clusterLabel}</StatusBadge></td>
                <td className="font-mono-telemetry">{ind.marketSizeHighlight}</td>
                <td className="font-mono-telemetry font-bold text-[var(--accent-emerald)]">{ind.cagrHighlight}</td>
                <td className="font-mono-telemetry">{state.reports.filter((r) => r.industryId === ind.id).length}</td>
                <td className="text-right">
                  <button
                    type="button"
                    onClick={() => {
                      saveIndustry({ ...ind, featured: !ind.featured });
                      pushToast({ title: 'Sector Toggled', description: `${ind.name} updated.` });
                    }}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold"
                  >
                    {ind.featured ? 'Featured âœ“' : 'Standard'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ======================== 19. DATASET CATALOGUE MANAGEMENT ======================== */
export const AdminDatasetsPage: React.FC = () => {
  const { state, saveReport } = usePlatform();
  const { pushToast } = useToast();

  return (
    <div className="space-y-6">
      <SeoHead title="Dataset Catalogue Management | UVMR CMS" description="Manage Google Dataset Search schemas." />
      <div>
        <h1 className="text-2xl font-display font-bold">Dataset Catalogue &amp; Google Dataset Schema Manager</h1>
        <p className="text-xs text-[var(--text-muted)]">
          Manage structured dataset metadata emitted inside each reportâ€™s JSON-LD for Google Dataset Search &amp; Phase 2 AI indexing.
        </p>
      </div>

      <div className="space-y-3">
        {state.reports.map((r) => (
          <div key={r.id} className="uvmr-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono-telemetry font-bold text-xs text-[var(--accent-crimson)]">{r.reportCode}</span>
                <StatusBadge tone="neutral">{r.intelligenceMeta.structuredGranularity}</StatusBadge>
                <StatusBadge tone="emerald">AI Schema {r.intelligenceMeta.schemaVersion}</StatusBadge>
              </div>
              <span className="text-xs font-mono-telemetry text-[var(--text-muted)]">
                {r.marketStats.length} time-series points
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                defaultValue={r.seo.datasetTitle || `${r.title} Dataset`}
                onBlur={(e) => saveReport({ ...r, seo: { ...r.seo, datasetTitle: e.target.value } })}
                className="uvmr-input !min-h-[38px] text-xs font-semibold"
              />
              <input
                defaultValue={r.seo.datasetDescription || r.aeoBrief}
                onBlur={(e) => saveReport({ ...r, seo: { ...r.seo, datasetDescription: e.target.value } })}
                className="uvmr-input !min-h-[38px] text-xs"
              />
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-[var(--text-muted)]">Variables: {(r.seo.datasetVariables || []).join(', ')}</span>
              <button
                type="button"
                onClick={() => pushToast({ title: 'Dataset Schema Saved', description: `${r.reportCode} metadata updated.` })}
                className="text-xs font-bold text-[var(--accent-crimson)] hover:underline"
              >
                Sync Schema
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ======================== 20. SEO & SITEMAP MANAGER ======================== */
const SITEMAP_FILES: SitemapBucket[] = [
  'sitemap.xml',
  'sitemap-reports.xml',
  'global-reports.xml',
  'regional-reports.xml',
  'sitemap-blogs.xml',
  'sitemap-insights.xml',
];

export const AdminSeoSitemapPage: React.FC = () => {
  const { state, addCustomSitemapUrl, deleteCustomSitemapUrl, saveRedirect, deleteRedirect, updateSettings } =
    usePlatform();
  const { pushToast } = useToast();

  const [activeBucket, setActiveBucket] = useState<SitemapBucket>('global-reports.xml');
  const [newLoc, setNewLoc] = useState('https://uvmrgroup.com/custom-landing');
  const [newSrc, setNewSrc] = useState('');
  const [newTgt, setNewTgt] = useState('');
  const [robots, setRobots] = useState(state.settings.robotsTxt);
  const [llms, setLlms] = useState(state.settings.llmsTxt);

  const generatedUrlsForBucket = useMemo(() => {
    const custom = state.customSitemapUrls.filter((u) => u.bucket === activeBucket).map((u) => ({
      id: u.id,
      loc: u.loc,
      lastmod: u.lastmod,
      priority: u.priority,
      source: 'Manual',
    }));

    const autoReports = state.reports
      .filter((r) => r.status === 'published' && (activeBucket === 'sitemap-reports.xml' || r.seo.sitemapBucket === activeBucket))
      .map((r) => ({
        id: r.id,
        loc: r.seo.canonicalUrl || `https://uvmrgroup.com/reports/${r.slug}`,
        lastmod: r.updatedAt,
        priority: '0.9',
        source: 'Auto (Report)',
      }));

    const autoInsights =
      activeBucket === 'sitemap-insights.xml'
        ? state.insights.map((i) => ({
            id: i.id,
            loc: `https://uvmrgroup.com/insights/${i.slug}`,
            lastmod: i.publishedAt,
            priority: '0.8',
            source: 'Auto (Insight)',
          }))
        : [];

    const autoBlogs =
      activeBucket === 'sitemap-blogs.xml'
        ? state.blogs.map((b) => ({
            id: b.id,
            loc: `https://uvmrgroup.com/blogs/${b.slug}`,
            lastmod: b.publishedAt,
            priority: '0.8',
            source: 'Auto (Blog)',
          }))
        : [];

    return [...custom, ...autoReports, ...autoInsights, ...autoBlogs];
  }, [activeBucket, state]);

  const rawXmlPreview = useMemo(() => {
    const entries = generatedUrlsForBucket
      .map(
        (u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`;
  }, [generatedUrlsForBucket]);

  return (
    <div className="space-y-8">
      <SeoHead title="SEO & Sitemap Manager | UVMR Admin CMS" description="Dynamic XML sitemaps, robots.txt, llms.txt & 301 redirects." />
      <div>
        <StatusBadge tone="neutral">AEO / GEO / AI Crawler Control</StatusBadge>
        <h1 className="mt-1 text-2xl font-display font-bold">SEO &amp; Sitemap Manager</h1>
        <p className="text-xs text-[var(--text-muted)]">
          Manage all 6 dynamic XML sitemap files, robots.txt, llms.txt, and 301 redirects.
        </p>
      </div>

      {/* 1. Dynamic XML Sitemap Buckets */}
      <div className="uvmr-card p-6 space-y-5">
        <h2 className="text-base font-display font-bold">Dynamic XML Sitemap Files</h2>
        <div className="flex flex-wrap gap-2">
          {SITEMAP_FILES.map((file) => (
            <button
              key={file}
              type="button"
              onClick={() => setActiveBucket(file)}
              className={cn(
                'px-3 py-1.5 rounded-lg font-mono-telemetry text-xs font-bold border',
                activeBucket === file
                  ? 'bg-[var(--accent-crimson)] text-white border-[var(--accent-crimson)]'
                  : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              )}
            >
              {file}
            </button>
          ))}
        </div>

        {/* Add Custom URL */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addCustomSitemapUrl({
              loc: newLoc,
              bucket: activeBucket,
              priority: '0.85',
              changefreq: 'weekly',
              lastmod: new Date().toISOString().slice(0, 10),
            });
            pushToast({ title: 'URL Added to Sitemap', description: `${newLoc} â†’ ${activeBucket}` });
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            type="url"
            required
            value={newLoc}
            onChange={(e) => setNewLoc(e.target.value)}
            className="uvmr-input !min-h-[38px] font-mono-telemetry text-xs flex-1"
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold shrink-0">
            + Add URL to {activeBucket}
          </button>
        </form>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {generatedUrlsForBucket.map((u) => (
              <div key={u.id} className="p-2.5 rounded-lg bg-[var(--bg-subtle)] flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-mono-telemetry truncate text-[var(--text-primary)]">{u.loc}</p>
                  <span className="text-[0.65rem] text-[var(--text-muted)]">{u.source} &bull; {u.lastmod}</span>
                </div>
                {u.source === 'Manual' && (
                  <button
                    type="button"
                    onClick={() => deleteCustomSitemapUrl(u.id)}
                    className="text-[var(--accent-crimson)] text-xs font-semibold shrink-0"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          <pre className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[0.7rem] font-mono-telemetry max-h-72 overflow-auto text-[var(--text-secondary)]">
            {rawXmlPreview}
          </pre>
        </div>
      </div>

      {/* 2. robots.txt & llms.txt */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="uvmr-card p-5 space-y-3">
          <h2 className="text-sm font-display font-bold">robots.txt Bot Directives</h2>
          <textarea rows={10} value={robots} onChange={(e) => setRobots(e.target.value)} className="uvmr-textarea font-mono-telemetry text-xs" />
          <button
            type="button"
            onClick={() => {
              updateSettings({ robotsTxt: robots });
              pushToast({ title: 'robots.txt Updated', description: 'Crawler rules saved.' });
            }}
            className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold"
          >
            Save robots.txt
          </button>
        </div>

        <div className="uvmr-card p-5 space-y-3">
          <h2 className="text-sm font-display font-bold">llms.txt AI Discovery Manifest</h2>
          <textarea rows={10} value={llms} onChange={(e) => setLlms(e.target.value)} className="uvmr-textarea font-mono-telemetry text-xs" />
          <button
            type="button"
            onClick={() => {
              updateSettings({ llmsTxt: llms });
              pushToast({ title: 'llms.txt Updated', description: 'AI crawler manifest saved.' });
            }}
            className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold"
          >
            Save llms.txt
          </button>
        </div>
      </div>

      {/* 3. 301 Redirect Manager */}
      <div className="uvmr-card p-6 space-y-4">
        <h2 className="text-base font-display font-bold">301 Redirect Manager</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newSrc || !newTgt) return;
            saveRedirect({
              id: `red-${Date.now()}`,
              sourcePath: newSrc,
              targetPath: newTgt,
              statusCode: 301,
              active: true,
              hits: 0,
            });
            setNewSrc('');
            setNewTgt('');
            pushToast({ title: '301 Redirect Added', description: `${newSrc} â†’ ${newTgt}` });
          }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-2"
        >
          <input value={newSrc} onChange={(e) => setNewSrc(e.target.value)} placeholder="/legacy-path.html" className="uvmr-input !min-h-[38px] text-xs font-mono-telemetry" />
          <input value={newTgt} onChange={(e) => setNewTgt(e.target.value)} placeholder="/new-clean-slug" className="uvmr-input !min-h-[38px] text-xs font-mono-telemetry" />
          <button type="submit" className="px-4 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">
            + Add 301 Redirect
          </button>
        </form>

        <div className="uvmr-table-region">
          <table className="uvmr-table">
            <thead>
              <tr>
                <th>Source Path</th>
                <th>Target Path</th>
                <th>Code</th>
                <th>Mock Hits</th>
                <th className="!text-right">Remove</th>
              </tr>
            </thead>
            <tbody>
              {state.redirects.map((r: RedirectRule) => (
                <tr key={r.id}>
                  <td className="font-mono-telemetry text-xs">{r.sourcePath}</td>
                  <td className="font-mono-telemetry text-xs text-[var(--accent-emerald)]">{r.targetPath}</td>
                  <td><StatusBadge tone="neutral">{r.statusCode}</StatusBadge></td>
                  <td className="font-mono-telemetry">{r.hits.toLocaleString()}</td>
                  <td className="text-right">
                    <button type="button" onClick={() => deleteRedirect(r.id)} className="text-[var(--accent-crimson)] text-xs font-semibold">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ======================== 21. USER & ROLE MANAGEMENT ======================== */
export const AdminUsersPage: React.FC = () => {
  const { state, saveUser } = usePlatform();
  const { pushToast } = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('Research Analyst');

  return (
    <div className="space-y-6">
      <SeoHead title="User & Role Management | UVMR Admin" description="RBAC access governance." />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">User &amp; Role Management (RBAC)</h1>
        <button type="button" onClick={() => setOpen(true)} className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">
          + Invite Platform User
        </button>
      </div>

      <div className="uvmr-table-region">
        <table className="uvmr-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Organization</th>
              <th>Last Login</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {state.users.map((u: PlatformUser) => (
              <tr key={u.id}>
                <th className="font-semibold text-[var(--text-primary)]">{u.name}</th>
                <td className="text-xs">{u.email}</td>
                <td><StatusBadge tone="neutral">{u.role}</StatusBadge></td>
                <td className="text-xs">{u.organization}</td>
                <td className="font-mono-telemetry text-xs">{u.lastLogin}</td>
                <td>
                  <button
                    type="button"
                    onClick={() => {
                      const nextStatus = u.status === 'Active' ? 'Suspended' : 'Active';
                      saveUser({ ...u, status: nextStatus });
                      pushToast({ title: 'User Updated', description: `${u.name} â†’ ${nextStatus}` });
                    }}
                  >
                    <StatusBadge tone={u.status === 'Active' ? 'emerald' : 'crimson'}>{u.status}</StatusBadge>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Invite Platform User">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveUser({
              id: `usr-${Date.now()}`,
              name,
              email,
              role,
              organization: 'UVMR Group',
              status: 'Active',
              lastLogin: 'Pending first login',
            });
            setOpen(false);
            setName('');
            setEmail('');
            pushToast({ title: 'User Invited', description: `${name} (${role})` });
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold mb-1">Full Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="uvmr-input" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Email *</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="uvmr-input" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value as UserRole)} className="uvmr-select">
              <option>Super Admin</option>
              <option>Editorial Lead</option>
              <option>Research Analyst</option>
              <option>CRM Sales Manager</option>
              <option>Publisher Partner</option>
              <option>Enterprise Customer</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border text-xs">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">Send Invite</button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};

/* ======================== 22. PLATFORM SETTINGS ======================== */
export const AdminSettingsPage: React.FC = () => {
  const { state, updateSettings, resetDemoData } = usePlatform();
  const { pushToast } = useToast();
  const [form, setForm] = useState(state.settings);

  return (
    <div className="space-y-6">
      <SeoHead title="Platform Settings | UVMR Admin" description="Tracking tags, SMTP triggers, security & theme." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-display font-bold">Platform Settings &amp; Integrations</h1>
        <button
          type="button"
          onClick={() => {
            resetDemoData();
            pushToast({ title: 'Demo Dataset Reset', description: 'Restored initial Phase 1 mock state.' });
          }}
          className="px-3.5 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[var(--accent-crimson)]"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Phase 1 Mock Data
        </button>
      </div>

      <div className="uvmr-card p-6 space-y-4">
        <h2 className="text-sm font-display font-bold">Admin Theme Preference</h2>
        <ThemeSelectorTriState />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateSettings(form);
          pushToast({ title: 'Platform Settings Saved', description: 'Analytics, SMTP & Cookie config updated.' });
        }}
        className="uvmr-card p-6 space-y-6"
      >
        <h2 className="text-base font-display font-bold">Telemetry, Tag Manager &amp; Verification Tags (Phase 1 Config)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Google Tag Manager ID</label>
            <input value={form.gtmContainerId} onChange={(e) => setForm({ ...form, gtmContainerId: e.target.value })} className="uvmr-input font-mono-telemetry text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Google Analytics 4 ID</label>
            <input value={form.ga4MeasurementId} onChange={(e) => setForm({ ...form, ga4MeasurementId: e.target.value })} className="uvmr-input font-mono-telemetry text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">GSC Verification Token</label>
            <input value={form.gscVerificationMeta} onChange={(e) => setForm({ ...form, gscVerificationMeta: e.target.value })} className="uvmr-input font-mono-telemetry text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Microsoft Clarity ID</label>
            <input value={form.clarityProjectId} onChange={(e) => setForm({ ...form, clarityProjectId: e.target.value })} className="uvmr-input font-mono-telemetry text-xs" />
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
          <h3 className="text-sm font-display font-bold">SMTP Automated Email Triggers</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {(Object.keys(form.smtpTriggers) as Array<keyof typeof form.smtpTriggers>).map((key) => (
              <label key={key} className="p-3 rounded-xl bg-[var(--bg-subtle)] flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.smtpTriggers[key]}
                  onChange={() =>
                    setForm({
                      ...form,
                      smtpTriggers: { ...form.smtpTriggers, [key]: !form.smtpTriggers[key] },
                    })
                  }
                />
                <span className="font-semibold capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={form.cookieBannerEnabled}
              onChange={(e) => setForm({ ...form, cookieBannerEnabled: e.target.checked })}
            />
            <span>Enable Public Cookie Consent Banner</span>
          </label>
          <textarea
            rows={2}
            value={form.cookieBannerText}
            onChange={(e) => setForm({ ...form, cookieBannerText: e.target.value })}
            className="uvmr-textarea text-xs"
          />
        </div>

        <div className="flex justify-end">
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold inline-flex items-center gap-1.5">
            <Save className="w-4 h-4" /> Save Platform Settings
          </button>
        </div>
      </form>
    </div>
  );
};

/* ======================== 23. AUDIT LOG ======================== */
export const AdminAuditLogPage: React.FC = () => {
  const { state } = usePlatform();

  const columns: ColumnDef<(typeof state.auditLog)[number]>[] = [
    { key: 'ts', header: 'Timestamp', render: (e) => <span className="font-mono-telemetry text-xs">{e.timestamp}</span> },
    { key: 'actor', header: 'Actor', render: (e) => <span className="font-semibold text-xs">{e.actor} ({e.role})</span> },
    {
      key: 'action',
      header: 'Action',
      render: (e) => (
        <StatusBadge tone={e.severity === 'warning' ? 'amber' : e.severity === 'critical' ? 'crimson' : 'cyan'}>
          {e.action}
        </StatusBadge>
      ),
    },
    { key: 'res', header: 'Resource', render: (e) => <span className="font-mono-telemetry text-xs">{e.resource}</span> },
    { key: 'det', header: 'Details', render: (e) => <span className="text-xs text-[var(--text-secondary)]">{e.details}</span> },
  ];

  return (
    <div className="space-y-6">
      <SeoHead title="Platform Audit Log | UVMR Admin" description="Security and operational audit trail." />
      <h1 className="text-2xl font-display font-bold">Security &amp; Activity Audit Log</h1>
      <DataTable
        caption="Platform audit log"
        data={state.auditLog}
        columns={columns}
        searchPlaceholder="Filter audit log by actor, action, resource..."
        searchFilter={(e, q) => `${e.actor} ${e.action} ${e.resource} ${e.details}`.toLowerCase().includes(q)}
      />
    </div>
  );
};
