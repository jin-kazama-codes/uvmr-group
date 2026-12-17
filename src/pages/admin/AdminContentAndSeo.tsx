import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Database,
  Edit3,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { Blog, Industry, Insight, PlatformUser, RedirectRule, SitemapBucket, UserRole } from '../../types/domain';
import { cn, slugify } from '../../utils/format';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { Pagination, StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { ThemeSelectorTriState } from '../../components/ui/ThemeToggle';
import { SeoHead } from '../../components/seo/SeoHead';

/* ======================== 16. INSIGHTS MANAGEMENT ======================== */
export const AdminInsightsPage: React.FC = () => {
  const { state, saveInsight, deleteInsight } = usePlatform();
  const { pushToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Insight | null>(null);
  const [bodyText, setBodyText] = useState('');

  const openNew = () => {
    const defaultInd = state.industries[0];
    const defaultAuthor = state.authors[0];
    setEditing({
      id: `ins-${Date.now()}`,
      slug: '',
      title: '',
      industryId: defaultInd?.id ?? 'ind-logistics',
      breadcrumb: '',
      category: defaultInd?.name ?? 'Market Intelligence',
      authorId: defaultAuthor?.id,
      image: defaultInd?.image ?? '',
      useIndustryImage: true,
      monthYear: 'Dec 2026',
      publishedAt: new Date().toISOString().slice(0, 10),
      author: defaultAuthor?.name ?? 'Dr. Meera Subramanian',
      authorRole: defaultAuthor?.designation ?? 'Principal Economist',
      readTime: '5 min read',
      telemetryMetric: '+18.4%',
      telemetryLabel: 'Market Shift',
      excerpt: '',
      takeaways: [],
      bodyParagraphs: [],
      relatedReportIds: [state.reports[0]?.id].filter(Boolean),
      status: 'published',
      seo: {
        metaTitle: '',
        metaDescription: '',
        metaKeywords: '',
        canonicalUrl: '',
        breadcrumbLabel: '',
        indexable: true,
        doFollow: true,
        sitemapBucket: 'sitemap-insights.xml',
        datasetTitle: '',
        datasetDescription: '',
        datasetVariables: [],
      },
    });
    setBodyText('');
    setModalOpen(true);
  };

  const openEdit = (ins: Insight) => {
    const ind = state.industries.find((i) => i.id === ins.industryId);
    setEditing({
      ...ins,
      breadcrumb: ins.breadcrumb ?? ins.seo.breadcrumbLabel ?? ins.title,
      category: ins.category ?? ind?.name ?? '',
      image: ins.image ?? ind?.image ?? '',
      seo: { ...ins.seo },
    });
    setBodyText(ins.bodyParagraphs.join('\n\n'));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const slug = slugify(editing.slug || editing.title);
    const ind = state.industries.find((i) => i.id === editing.industryId);
    const resolvedImage = editing.useIndustryImage ? ind?.image ?? editing.image : editing.image;
    saveInsight({
      ...editing,
      slug,
      image: resolvedImage,
      takeaways: editing.excerpt ? [editing.excerpt] : editing.takeaways,
      bodyParagraphs: bodyText.split('\n').map((s) => s.trim()).filter(Boolean),
      seo: {
        ...editing.seo,
        metaTitle: editing.seo.metaTitle || `${editing.title} | UVMR Insights`,
        metaDescription: editing.seo.metaDescription || editing.excerpt,
        canonicalUrl: editing.seo.canonicalUrl || `https://uvmrgroup.com/insights/${slug}`,
        breadcrumbLabel: editing.breadcrumb || editing.title,
      },
    });
    setModalOpen(false);
    setEditing(null);
    pushToast({ title: 'Insight Saved', description: 'Live synced to Homepage Insights & /insights.' });
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Insights Management | UVMR CMS" description="Publish and edit market insights." />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold">Market Insights Management</h1>
          <p className="text-xs text-[var(--text-muted)]">Publishing adds briefs directly to the Homepage slider and /insights.</p>
        </div>
        <button type="button" onClick={openNew} className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold inline-flex items-center gap-1.5">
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
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(ins)}
                        className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                      <a
                        href={`/insights/${ins.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] text-xs font-semibold hover:border-[var(--accent-emerald)] inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" /> Live View
                      </a>
                      <button
                        type="button"
                        onClick={() => deleteInsight(ins.id)}
                        className="p-1.5 text-[var(--text-muted)] hover:text-[var(--accent-crimson)]"
                        aria-label={`Delete ${ins.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ModalDialog
        open={modalOpen && Boolean(editing)}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing?.title ? `Edit Insight — ${editing.title}` : 'Publish New Market Insight'}
        maxWidthClass="max-w-3xl"
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Insight Title *</label>
                <input
                  required
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      title: e.target.value,
                      slug: editing.slug || slugify(e.target.value),
                    })
                  }
                  className="uvmr-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">URL Slug *</label>
                <input
                  required
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                  className="uvmr-input font-mono-telemetry text-xs"
                />
              </div>
            </div>

            {/* Navigation, Classification & Attribution */}
            <div className="p-4 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)] space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-crimson)]">
                Navigation, Classification &amp; Attribution
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Breadcrumb</label>
                  <input
                    value={editing.breadcrumb ?? ''}
                    onChange={(e) => setEditing({ ...editing, breadcrumb: e.target.value })}
                    className="uvmr-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <input
                    value={editing.category ?? ''}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="uvmr-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Industry Vertical</label>
                  <select
                    value={editing.industryId}
                    onChange={(e) => {
                      const nextInd = state.industries.find((i) => i.id === e.target.value);
                      setEditing({
                        ...editing,
                        industryId: e.target.value,
                        image: editing.useIndustryImage ? nextInd?.image ?? editing.image : editing.image,
                      });
                    }}
                    className="uvmr-select"
                  >
                    {state.industries.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Select Author</label>
                  <select
                    value={editing.authorId ?? ''}
                    onChange={(e) => {
                      const auth = state.authors.find((a) => a.id === e.target.value);
                      setEditing({
                        ...editing,
                        authorId: auth?.id,
                        author: auth?.name ?? editing.author,
                        authorRole: auth?.designation ?? editing.authorRole,
                      });
                    }}
                    className="uvmr-select"
                  >
                    <option value="">Custom / Default ({editing.author})</option>
                    {state.authors.map((a) => (
                      <option key={a.id} value={a.id}>{a.name} — {a.designation}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Image with Auto-Fetch from Industry */}
            <div className="p-4 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-emerald)]">Image</h3>
                <button
                  type="button"
                  onClick={() => {
                    const ind = state.industries.find((i) => i.id === editing.industryId);
                    if (ind) setEditing({ ...editing, image: ind.image, useIndustryImage: true });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] text-xs font-semibold"
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Auto-fetch from Industry
                </button>
              </div>
              <div className="flex items-center gap-3">
                {editing.image && (
                  <img src={editing.image} alt="" className="w-16 h-12 rounded-lg object-cover border border-[var(--border-subtle)] shrink-0" />
                )}
                <input
                  value={editing.image ?? ''}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value, useIndustryImage: false })}
                  placeholder="/assets/images/..."
                  className="uvmr-input text-xs flex-1"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Executive Abstract *</label>
              <textarea rows={2} required value={editing.excerpt} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} className="uvmr-textarea" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Full Insight Article Body *</label>
              <textarea rows={4} required value={bodyText} onChange={(e) => setBodyText(e.target.value)} className="uvmr-textarea" />
            </div>

            {/* SEO Settings & Dataset Catalogue */}
            <div className="p-4 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)] space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                SEO Settings &amp; Dataset Catalogue
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Meta Title</label>
                  <input
                    value={editing.seo.metaTitle}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, metaTitle: e.target.value } })}
                    className="uvmr-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Canonical URL</label>
                  <input
                    value={editing.seo.canonicalUrl}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, canonicalUrl: e.target.value } })}
                    className="uvmr-input text-xs font-mono-telemetry"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Meta Keywords</label>
                  <input
                    value={editing.seo.metaKeywords ?? ''}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, metaKeywords: e.target.value } })}
                    className="uvmr-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Meta Robots</label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        seo: { ...editing.seo, indexable: !editing.seo.indexable, doFollow: !editing.seo.indexable },
                      })
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] flex items-center justify-between text-xs font-semibold"
                  >
                    <span>{editing.seo.indexable ? 'index, follow' : 'noindex, nofollow'}</span>
                    <StatusBadge tone={editing.seo.indexable ? 'emerald' : 'amber'}>
                      {editing.seo.indexable ? 'Indexable' : 'No-Index'}
                    </StatusBadge>
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Meta Description</label>
                <textarea
                  rows={2}
                  value={editing.seo.metaDescription}
                  onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, metaDescription: e.target.value } })}
                  className="uvmr-textarea text-xs"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[var(--border-subtle)]">
                <div>
                  <label className="block text-xs font-semibold mb-1">Dataset Title (Dataset Catalogue)</label>
                  <input
                    value={editing.seo.datasetTitle ?? ''}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, datasetTitle: e.target.value } })}
                    className="uvmr-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Dataset Variables (comma-separated)</label>
                  <input
                    value={(editing.seo.datasetVariables ?? []).join(', ')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        seo: {
                          ...editing.seo,
                          datasetVariables: e.target.value.split(',').map((v) => v.trim()).filter(Boolean),
                        },
                      })
                    }
                    className="uvmr-input text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">Save Insight</button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};

/* ======================== 17. BLOG MANAGEMENT ======================== */
export const AdminBlogsPage: React.FC = () => {
  const { state, saveBlog, deleteBlog } = usePlatform();
  const { pushToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Blog | null>(null);
  const [bodyText, setBodyText] = useState('');

  const openNew = () => {
    const defaultInd = state.industries[0];
    const defaultAuthor = state.authors[0];
    setEditing({
      id: `blog-${Date.now()}`,
      slug: '',
      title: '',
      industryId: defaultInd?.id ?? 'ind-technology',
      breadcrumb: '',
      category: defaultInd?.name ?? 'Competitive Strategy',
      authorId: defaultAuthor?.id,
      image: defaultInd?.image ?? '',
      useIndustryImage: true,
      competitorFocus: 'Tier-1 Ecosystem Leaders',
      publishedAt: new Date().toISOString().slice(0, 10),
      author: defaultAuthor?.name ?? 'Elena Vance',
      authorRole: defaultAuthor?.designation ?? 'Competitive Strategy Desk',
      readTime: '6 min read',
      excerpt: '',
      sections: [],
      relatedReportIds: [state.reports[0]?.id].filter(Boolean),
      status: 'published',
      seo: {
        metaTitle: '',
        metaDescription: '',
        metaKeywords: '',
        canonicalUrl: '',
        breadcrumbLabel: '',
        indexable: true,
        doFollow: true,
        sitemapBucket: 'sitemap-blogs.xml',
        datasetTitle: '',
        datasetDescription: '',
        datasetVariables: [],
      },
    });
    setBodyText('');
    setModalOpen(true);
  };

  const openEdit = (b: Blog) => {
    const ind = state.industries.find((i) => i.id === b.industryId);
    setEditing({
      ...b,
      breadcrumb: b.breadcrumb ?? b.seo.breadcrumbLabel ?? b.title,
      category: b.category ?? ind?.name ?? '',
      image: b.image ?? ind?.image ?? '',
      seo: { ...b.seo },
    });
    setBodyText(b.sections.flatMap((s) => s.paragraphs).join('\n\n'));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const slug = slugify(editing.slug || editing.title);
    const ind = state.industries.find((i) => i.id === editing.industryId);
    const resolvedImage = editing.useIndustryImage ? ind?.image ?? editing.image : editing.image;
    saveBlog({
      ...editing,
      slug,
      image: resolvedImage,
      sections: [{ heading: 'Competitive Landscape Analysis', paragraphs: bodyText.split('\n').map((s) => s.trim()).filter(Boolean) }],
      seo: {
        ...editing.seo,
        metaTitle: editing.seo.metaTitle || `${editing.title} | UVMR Blogs`,
        metaDescription: editing.seo.metaDescription || editing.excerpt,
        canonicalUrl: editing.seo.canonicalUrl || `https://uvmrgroup.com/blogs/${slug}`,
        breadcrumbLabel: editing.breadcrumb || editing.title,
      },
    });
    setModalOpen(false);
    setEditing(null);
    pushToast({ title: 'Strategic Blog Saved', description: 'Live synced to Homepage Blogs & /blogs.' });
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Blog Management | UVMR CMS" description="Publish competitor teardowns and strategic blogs." />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Strategic Blog Management</h1>
        <button type="button" onClick={openNew} className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold inline-flex items-center gap-1.5">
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
              <th className="!text-right">Actions</th>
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
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(b)}
                        className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                      <a
                        href={`/blogs/${b.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] text-xs font-semibold hover:border-[var(--accent-emerald)] inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" /> Live View
                      </a>
                      <button
                        type="button"
                        onClick={() => deleteBlog(b.id)}
                        className="p-1.5 text-[var(--text-muted)] hover:text-[var(--accent-crimson)]"
                        aria-label={`Delete ${b.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ModalDialog
        open={modalOpen && Boolean(editing)}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing?.title ? `Edit Blog — ${editing.title}` : 'Author Strategic Blog Article'}
        maxWidthClass="max-w-3xl"
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Blog Title *</label>
                <input
                  required
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      title: e.target.value,
                      slug: editing.slug || slugify(e.target.value),
                    })
                  }
                  className="uvmr-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">URL Slug *</label>
                <input
                  required
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                  className="uvmr-input font-mono-telemetry text-xs"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)] space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-crimson)]">
                Navigation, Classification &amp; Attribution
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Breadcrumb</label>
                  <input
                    value={editing.breadcrumb ?? ''}
                    onChange={(e) => setEditing({ ...editing, breadcrumb: e.target.value })}
                    className="uvmr-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <input
                    value={editing.category ?? ''}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="uvmr-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Industry</label>
                  <select
                    value={editing.industryId}
                    onChange={(e) => {
                      const nextInd = state.industries.find((i) => i.id === e.target.value);
                      setEditing({
                        ...editing,
                        industryId: e.target.value,
                        image: editing.useIndustryImage ? nextInd?.image ?? editing.image : editing.image,
                      });
                    }}
                    className="uvmr-select"
                  >
                    {state.industries.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Select Author</label>
                  <select
                    value={editing.authorId ?? ''}
                    onChange={(e) => {
                      const auth = state.authors.find((a) => a.id === e.target.value);
                      setEditing({
                        ...editing,
                        authorId: auth?.id,
                        author: auth?.name ?? editing.author,
                        authorRole: auth?.designation ?? editing.authorRole,
                      });
                    }}
                    className="uvmr-select"
                  >
                    <option value="">Custom / Default ({editing.author})</option>
                    {state.authors.map((a) => (
                      <option key={a.id} value={a.id}>{a.name} — {a.designation}</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Competitor Focus</label>
                  <input
                    value={editing.competitorFocus}
                    onChange={(e) => setEditing({ ...editing, competitorFocus: e.target.value })}
                    className="uvmr-input"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-emerald)]">Image</h3>
                <button
                  type="button"
                  onClick={() => {
                    const ind = state.industries.find((i) => i.id === editing.industryId);
                    if (ind) setEditing({ ...editing, image: ind.image, useIndustryImage: true });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] text-xs font-semibold"
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Auto-fetch from Industry
                </button>
              </div>
              <div className="flex items-center gap-3">
                {editing.image && (
                  <img src={editing.image} alt="" className="w-16 h-12 rounded-lg object-cover border border-[var(--border-subtle)] shrink-0" />
                )}
                <input
                  value={editing.image ?? ''}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value, useIndustryImage: false })}
                  placeholder="/assets/images/..."
                  className="uvmr-input text-xs flex-1"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Summary Excerpt *</label>
              <textarea rows={2} required value={editing.excerpt} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} className="uvmr-textarea" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Full Article Body *</label>
              <textarea rows={4} required value={bodyText} onChange={(e) => setBodyText(e.target.value)} className="uvmr-textarea" />
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)] space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                SEO Settings &amp; Dataset Catalogue
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Meta Title</label>
                  <input
                    value={editing.seo.metaTitle}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, metaTitle: e.target.value } })}
                    className="uvmr-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Canonical URL</label>
                  <input
                    value={editing.seo.canonicalUrl}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, canonicalUrl: e.target.value } })}
                    className="uvmr-input text-xs font-mono-telemetry"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Meta Keywords</label>
                  <input
                    value={editing.seo.metaKeywords ?? ''}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, metaKeywords: e.target.value } })}
                    className="uvmr-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Meta Robots</label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        seo: { ...editing.seo, indexable: !editing.seo.indexable, doFollow: !editing.seo.indexable },
                      })
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] flex items-center justify-between text-xs font-semibold"
                  >
                    <span>{editing.seo.indexable ? 'index, follow' : 'noindex, nofollow'}</span>
                    <StatusBadge tone={editing.seo.indexable ? 'emerald' : 'amber'}>
                      {editing.seo.indexable ? 'Indexable' : 'No-Index'}
                    </StatusBadge>
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Meta Description</label>
                <textarea
                  rows={2}
                  value={editing.seo.metaDescription}
                  onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, metaDescription: e.target.value } })}
                  className="uvmr-textarea text-xs"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[var(--border-subtle)]">
                <div>
                  <label className="block text-xs font-semibold mb-1">Dataset Title (Dataset Catalogue)</label>
                  <input
                    value={editing.seo.datasetTitle ?? ''}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, datasetTitle: e.target.value } })}
                    className="uvmr-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Dataset Variables (comma-separated)</label>
                  <input
                    value={(editing.seo.datasetVariables ?? []).join(', ')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        seo: {
                          ...editing.seo,
                          datasetVariables: e.target.value.split(',').map((v) => v.trim()).filter(Boolean),
                        },
                      })
                    }
                    className="uvmr-input text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-xs">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">Save Blog</button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};

/* ======================== 18. INDUSTRY MANAGEMENT ======================== */
export const AdminIndustriesPage: React.FC = () => {
  const { state, saveIndustry, deleteIndustry } = usePlatform();
  const { pushToast } = useToast();
  const [editing, setEditing] = useState<Industry | null>(null);

  const openNew = () => {
    setEditing({
      id: `ind-${Date.now()}`,
      name: '',
      slug: '',
      breadcrumb: '',
      cluster: 'tech',
      clusterLabel: 'Tech & Mobility',
      image: '/assets/images/technology-media.jpg',
      description: '',
      themes: [],
      itemListDescription: '',
      marketSizeHighlight: '',
      cagrHighlight: '',
      featured: false,
      baselineReportsCount: 0,
      seo: {
        metaTitle: '',
        metaDescription: '',
        metaKeywords: '',
        canonicalUrl: '',
        breadcrumbLabel: '',
        indexable: true,
        doFollow: true,
        sitemapBucket: 'sitemap.xml',
      },
    });
  };

  const openEdit = (ind: Industry) => {
    setEditing({
      ...ind,
      breadcrumb: ind.breadcrumb ?? ind.name,
      seo: ind.seo ?? {
        metaTitle: `${ind.name} Market Reports | UVMR Group`,
        metaDescription: ind.description,
        metaKeywords: '',
        canonicalUrl: `https://uvmrgroup.com/industries/${ind.slug}`,
        breadcrumbLabel: ind.name,
        indexable: true,
        doFollow: true,
        sitemapBucket: 'sitemap.xml',
      },
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditing((prev) => (prev ? { ...prev, image: reader.result as string } : prev));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const slug = slugify(editing.slug || editing.name);
    saveIndustry({
      ...editing,
      slug,
      breadcrumb: editing.breadcrumb || editing.name,
      seo: {
        ...(editing.seo ?? {
          metaTitle: `${editing.name} | UVMR Group`,
          metaDescription: editing.description,
          canonicalUrl: `https://uvmrgroup.com/industries/${slug}`,
          breadcrumbLabel: editing.breadcrumb || editing.name,
          indexable: true,
          doFollow: true,
          sitemapBucket: 'sitemap.xml',
        }),
        canonicalUrl: editing.seo?.canonicalUrl || `https://uvmrgroup.com/industries/${slug}`,
        breadcrumbLabel: editing.breadcrumb || editing.name,
      },
    });
    pushToast({ title: 'Industry Saved', description: `${editing.name} updated.` });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Industry Management | UVMR CMS" description="Manage sector taxonomy." />
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-display font-bold">Industry Verticals Management</h1>
        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Industry
        </button>
      </div>

      <div className="uvmr-table-region">
        <table className="uvmr-table">
          <thead>
            <tr>
              <th>Sector</th>
              <th>URL Slug</th>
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
                <td className="font-mono-telemetry text-xs text-[var(--text-muted)]">/{ind.slug}</td>
                <td className="font-mono-telemetry">{state.reports.filter((r) => r.industryId === ind.id).length}</td>
                <td className="text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(ind)}
                      className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const linked = state.reports.filter((r) => r.industryId === ind.id).length;
                        if (linked > 0) {
                          pushToast({
                            title: 'Cannot Delete Industry',
                            description: `${ind.name} has ${linked} linked report(s).`,
                            variant: 'error',
                          });
                          return;
                        }
                        deleteIndustry(ind.id);
                        pushToast({ title: 'Industry Deleted', description: `${ind.name} removed.` });
                      }}
                      className="p-1.5 text-[var(--text-muted)] hover:text-[var(--accent-crimson)]"
                      aria-label={`Delete ${ind.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalDialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.name ? `Edit Industry — ${editing.name}` : 'Add Industry'}
        maxWidthClass="max-w-2xl"
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="p-4 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)] space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-crimson)]">
                Core &amp; Navigation
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Industry Name *</label>
                  <input
                    required
                    value={editing.name}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        name: e.target.value,
                        slug: editing.slug || slugify(e.target.value),
                      })
                    }
                    className="uvmr-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">URL Slug *</label>
                  <input
                    required
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                    className="uvmr-input font-mono-telemetry text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Breadcrumb</label>
                  <input
                    value={editing.breadcrumb ?? ''}
                    onChange={(e) => setEditing({ ...editing, breadcrumb: e.target.value })}
                    className="uvmr-input"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Industry Image Upload</label>
                <div className="flex items-center gap-3">
                  {editing.image && (
                    <img src={editing.image} alt="" className="w-14 h-10 rounded-lg object-cover border border-[var(--border-subtle)]" />
                  )}
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> Upload Image
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)] space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-emerald)]">SEO Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Meta Title</label>
                  <input
                    value={editing.seo?.metaTitle ?? ''}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo!, metaTitle: e.target.value } })}
                    className="uvmr-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Canonical URL</label>
                  <input
                    value={editing.seo?.canonicalUrl ?? ''}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo!, canonicalUrl: e.target.value } })}
                    className="uvmr-input text-xs font-mono-telemetry"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Meta Keywords</label>
                  <input
                    value={editing.seo?.metaKeywords ?? ''}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo!, metaKeywords: e.target.value } })}
                    className="uvmr-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Meta Robots</label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        seo: { ...editing.seo!, indexable: !editing.seo?.indexable, doFollow: !editing.seo?.indexable },
                      })
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] flex items-center justify-between text-xs font-semibold"
                  >
                    <span>{editing.seo?.indexable ? 'index, follow' : 'noindex, nofollow'}</span>
                    <StatusBadge tone={editing.seo?.indexable ? 'emerald' : 'amber'}>
                      {editing.seo?.indexable ? 'Indexable' : 'No-Index'}
                    </StatusBadge>
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Meta Description</label>
                <textarea
                  rows={2}
                  value={editing.seo?.metaDescription ?? ''}
                  onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo!, metaDescription: e.target.value } })}
                  className="uvmr-textarea text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-xl border text-xs">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">Save Industry</button>
            </div>
          </form>
        )}
      </ModalDialog>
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
          Manage structured dataset metadata emitted inside each report’s JSON-LD for Google Dataset Search &amp; Phase 2 AI indexing.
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
  const {
    state,
    addCustomSitemapUrl,
    bulkAddSitemapUrls,
    deleteCustomSitemapUrl,
    bulkDeleteSitemapUrls,
    saveReport,
    saveInsight,
    saveBlog,
    saveRedirect,
    deleteRedirect,
    updateSettings,
  } = usePlatform();
  const { pushToast } = useToast();

  const [activeBucket, setActiveBucket] = useState<SitemapBucket>('global-reports.xml');
  const [newLoc, setNewLoc] = useState('https://uvmrgroup.com/custom-landing');
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [newSrc, setNewSrc] = useState('');
  const [newTgt, setNewTgt] = useState('');
  const [robots, setRobots] = useState(state.settings.robotsTxt);
  const [llms, setLlms] = useState(state.settings.llmsTxt);

  const reportByUrl = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of state.reports) {
      const canonical = r.seo.canonicalUrl || `https://uvmrgroup.com/reports/${r.slug}`;
      map.set(canonical.toLowerCase(), r.title);
      map.set(`/reports/${r.slug}`.toLowerCase(), r.title);
    }
    return map;
  }, [state.reports]);

  const generatedUrlsForBucket = useMemo(() => {
    const custom = state.customSitemapUrls
      .filter((u) => u.bucket === activeBucket)
      .map((u) => ({
        id: u.id,
        loc: u.loc,
        reportTitle: reportByUrl.get(u.loc.toLowerCase()) ?? 'Custom / Static Page',
        lastmod: u.lastmod,
        priority: u.priority,
        source: 'Manual' as const,
      }));

    const autoReports = state.reports
      .filter(
        (r) =>
          r.status === 'published' &&
          r.seo.indexable &&
          (activeBucket === 'sitemap-reports.xml' || r.seo.sitemapBucket === activeBucket)
      )
      .map((r) => ({
        id: r.id,
        loc: r.seo.canonicalUrl || `https://uvmrgroup.com/reports/${r.slug}`,
        reportTitle: r.title,
        lastmod: r.updatedAt,
        priority: '0.9',
        source: 'Auto (Report)' as const,
      }));

    const autoInsights =
      activeBucket === 'sitemap-insights.xml'
        ? state.insights
            .filter((i) => i.status === 'published' && i.seo.indexable)
            .map((i) => ({
              id: i.id,
              loc: i.seo.canonicalUrl || `https://uvmrgroup.com/insights/${i.slug}`,
              reportTitle: i.title,
              lastmod: i.publishedAt,
              priority: '0.8',
              source: 'Auto (Insight)' as const,
            }))
        : [];

    const autoBlogs =
      activeBucket === 'sitemap-blogs.xml'
        ? state.blogs
            .filter((b) => b.status === 'published' && b.seo.indexable)
            .map((b) => ({
              id: b.id,
              loc: b.seo.canonicalUrl || `https://uvmrgroup.com/blogs/${b.slug}`,
              reportTitle: b.title,
              lastmod: b.publishedAt,
              priority: '0.8',
              source: 'Auto (Blog)' as const,
            }))
        : [];

    return [...custom, ...autoReports, ...autoInsights, ...autoBlogs];
  }, [activeBucket, state.customSitemapUrls, state.reports, state.insights, state.blogs, reportByUrl]);

  const filteredUrls = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return generatedUrlsForBucket;
    return generatedUrlsForBucket.filter(
      (u) => u.loc.toLowerCase().includes(q) || u.reportTitle.toLowerCase().includes(q)
    );
  }, [generatedUrlsForBucket, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredUrls.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedUrls = filteredUrls.slice((safePage - 1) * pageSize, safePage * pageSize);

  const rawXmlPreview = useMemo(() => {
    const entries = generatedUrlsForBucket
      .map(
        (u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`;
  }, [generatedUrlsForBucket]);

  const handleBulkAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const existingSet = new Set(generatedUrlsForBucket.map((u) => u.loc.toLowerCase()));
    const noindexOr404Set = new Set(
      state.reports.filter((r) => !r.seo.indexable).map((r) => (r.seo.canonicalUrl || `https://uvmrgroup.com/reports/${r.slug}`).toLowerCase())
    );
    const today = new Date().toISOString().slice(0, 10);
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const validToAdd: { loc: string; bucket: SitemapBucket; priority: string; changefreq: 'weekly'; lastmod: string }[] = [];
    let skipped = 0;

    for (const rawUrl of lines) {
      const lower = rawUrl.toLowerCase();
      const isValidHttp = /^https?:\/\/.+/i.test(rawUrl);
      const is404OrNoindex = lower.includes('/404') || noindexOr404Set.has(lower);
      if (!isValidHttp || is404OrNoindex || existingSet.has(lower)) {
        skipped++;
        continue;
      }
      existingSet.add(lower);
      validToAdd.push({
        loc: rawUrl,
        bucket: activeBucket,
        priority: '0.85',
        changefreq: 'weekly',
        lastmod: today,
      });
    }

    if (validToAdd.length > 0) {
      bulkAddSitemapUrls(validToAdd);
    }
    setBulkOpen(false);
    setBulkText('');
    pushToast({
      title: 'Bulk Sitemap Import Complete',
      description: `Added ${validToAdd.length} valid URL(s). Skipped ${skipped} duplicate/invalid/noindex URL(s).`,
    });
  };

  return (
    <div className="space-y-8">
      <SeoHead title="SEO & Sitemap Manager | UVMR Admin CMS" description="Dynamic XML sitemaps, robots.txt, llms.txt & 301 redirects." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <StatusBadge tone="neutral">AEO / GEO / AI Crawler Control</StatusBadge>
          <h1 className="mt-1 text-2xl font-display font-bold">SEO &amp; Sitemap Manager</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Manage all 6 dynamic XML sitemap files (last updated: {state.sitemapLastmod}), robots.txt, llms.txt, and 301 redirects.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setBulkOpen(true)}
          className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Bulk Add URLs
        </button>
      </div>

      {/* 1. Dynamic XML Sitemap Buckets */}
      <div className="uvmr-card p-6 space-y-5">
        <h2 className="text-base font-display font-bold">Dynamic XML Sitemap Files</h2>
        <div className="flex flex-wrap gap-2">
          {SITEMAP_FILES.map((file) => (
            <button
              key={file}
              type="button"
              onClick={() => {
                setActiveBucket(file);
                setSelectedIds([]);
                setPage(1);
              }}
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

        {/* Add Custom URL + Search + Bulk Delete */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const lower = newLoc.trim().toLowerCase();
              if (generatedUrlsForBucket.some((u) => u.loc.toLowerCase() === lower)) {
                pushToast({ title: 'Duplicate URL Skipped', description: 'URL already exists in this sitemap.', variant: 'error' });
                return;
              }
              addCustomSitemapUrl({
                loc: newLoc.trim(),
                bucket: activeBucket,
                priority: '0.85',
                changefreq: 'weekly',
                lastmod: new Date().toISOString().slice(0, 10),
              });
              pushToast({ title: 'URL Added to Sitemap', description: `${newLoc} → ${activeBucket}` });
            }}
            className="lg:col-span-7 flex flex-col sm:flex-row gap-2"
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

          <div className="lg:col-span-5 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by URL or Report Title..."
                className="uvmr-input !min-h-[38px] !pl-9 text-xs"
              />
            </div>
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const manualIds: string[] = [];
                  for (const id of selectedIds) {
                    const entry = generatedUrlsForBucket.find((u) => u.id === id);
                    if (!entry) continue;
                    if (entry.source === 'Manual') {
                      manualIds.push(id);
                    } else if (entry.source === 'Auto (Report)') {
                      const rep = state.reports.find((r) => r.id === id);
                      if (rep) saveReport({ ...rep, seo: { ...rep.seo, indexable: false } });
                    } else if (entry.source === 'Auto (Insight)') {
                      const ins = state.insights.find((i) => i.id === id);
                      if (ins) saveInsight({ ...ins, seo: { ...ins.seo, indexable: false } });
                    } else if (entry.source === 'Auto (Blog)') {
                      const bl = state.blogs.find((b) => b.id === id);
                      if (bl) saveBlog({ ...bl, seo: { ...bl.seo, indexable: false } });
                    }
                  }
                  if (manualIds.length > 0) bulkDeleteSitemapUrls(manualIds);
                  setSelectedIds([]);
                  pushToast({ title: 'Bulk Deleted', description: `Removed ${selectedIds.length} URL(s) from sitemap and updated lastmod.` });
                }}
                className="px-3 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold shrink-0"
              >
                Bulk Delete ({selectedIds.length})
              </button>
            )}
          </div>
        </div>

        {/* Sitemap URLs Table */}
        <div className="uvmr-table-region">
          <table className="uvmr-table">
            <thead>
              <tr>
                <th className="w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all URLs on page"
                    checked={
                      pagedUrls.length > 0 &&
                      pagedUrls.every((u) => selectedIds.includes(u.id))
                    }
                    onChange={(e) => {
                      const pageIds = pagedUrls.map((u) => u.id);
                      setSelectedIds(e.target.checked ? pageIds : []);
                    }}
                  />
                </th>
                <th>URL</th>
                <th>Report Title</th>
                <th>Status</th>
                <th className="!text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pagedUrls.map((u) => (
                <tr key={u.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(u.id)}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked ? [...prev, u.id] : prev.filter((x) => x !== u.id)
                        )
                      }
                      aria-label={`Select ${u.loc}`}
                    />
                  </td>
                  <td className="font-mono-telemetry text-xs max-w-[300px] truncate">{u.loc}</td>
                  <td className="text-xs font-medium text-[var(--text-primary)] max-w-[260px] truncate">{u.reportTitle}</td>
                  <td>
                    <StatusBadge tone="emerald">Live in Sitemap</StatusBadge>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() => {
                        if (u.source === 'Manual') {
                          deleteCustomSitemapUrl(u.id);
                        } else if (u.source === 'Auto (Report)') {
                          const rep = state.reports.find((r) => r.id === u.id);
                          if (rep) saveReport({ ...rep, seo: { ...rep.seo, indexable: false } });
                        } else if (u.source === 'Auto (Insight)') {
                          const ins = state.insights.find((i) => i.id === u.id);
                          if (ins) saveInsight({ ...ins, seo: { ...ins.seo, indexable: false } });
                        } else if (u.source === 'Auto (Blog)') {
                          const bl = state.blogs.find((b) => b.id === u.id);
                          if (bl) saveBlog({ ...bl, seo: { ...bl.seo, indexable: false } });
                        }
                        setSelectedIds((prev) => prev.filter((x) => x !== u.id));
                        pushToast({ title: 'URL Removed', description: 'Sitemap XML & lastmod updated.' });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] text-xs font-semibold text-[var(--accent-crimson)] hover:bg-[var(--accent-crimson-soft)]"
                      aria-label={`Delete ${u.loc}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pagination
          page={safePage}
          totalPages={totalPages}
          onPageChange={setPage}
          pageSize={pageSize}
          pageSizeOptions={[25, 50, 100]}
          onPageSizeChange={(n) => {
            setPageSize(n);
            setPage(1);
          }}
        />

        <pre className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[0.7rem] font-mono-telemetry max-h-60 overflow-auto text-[var(--text-secondary)]">
          {rawXmlPreview}
        </pre>
      </div>

      <ModalDialog open={bulkOpen} onClose={() => setBulkOpen(false)} title={`Bulk Add URLs to ${activeBucket}`}>
        <form onSubmit={handleBulkAdd} className="space-y-4">
          <p className="text-xs text-[var(--text-muted)]">
            Paste one URL per line. Duplicates, invalid URLs, 404 routes, and noindex pages are automatically skipped.
          </p>
          <textarea
            rows={7}
            required
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={'https://uvmrgroup.com/reports/sample-report-1\nhttps://uvmrgroup.com/reports/sample-report-2'}
            className="uvmr-textarea font-mono-telemetry text-xs"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setBulkOpen(false)} className="px-4 py-2 rounded-xl border text-xs">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">
              Validate &amp; Add URLs
            </button>
          </div>
        </form>
      </ModalDialog>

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
            pushToast({ title: '301 Redirect Added', description: `${newSrc} → ${newTgt}` });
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
  const [editingUser, setEditingUser] = useState<PlatformUser | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const openInvite = () => {
    setNewPassword('');
    setEditingUser({
      id: `usr-${Date.now()}`,
      name: '',
      email: '',
      role: 'Research Analyst',
      organization: 'UVMR Group',
      status: 'Active',
      lastLogin: 'Pending first login',
      accessLevel: 'Edit',
      moduleAccess: { cms: true, crm: false },
    });
    setOpen(true);
  };

  const openManage = (u: PlatformUser) => {
    setNewPassword('');
    setEditingUser({
      ...u,
      accessLevel: u.accessLevel ?? 'Edit',
      moduleAccess: u.moduleAccess ?? { cms: true, crm: true },
    });
    setOpen(true);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    saveUser({
      ...editingUser,
      passwordHash: newPassword.trim() ? `••••••••` : editingUser.passwordHash ?? '••••••••',
    });
    pushToast({ title: 'User Permissions Saved', description: `${editingUser.name} (${editingUser.accessLevel})` });
    setOpen(false);
    setEditingUser(null);
    setNewPassword('');
  };

  return (
    <div className="space-y-6">
      <SeoHead title="User & Role Management | UVMR Admin" description="RBAC access governance." />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">User &amp; Role Management (RBAC)</h1>
        <button type="button" onClick={openInvite} className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">
          + Invite Platform User
        </button>
      </div>

      <div className="uvmr-table-region">
        <table className="uvmr-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Access Level</th>
              <th>Modules</th>
              <th>Last Login</th>
              <th>Status</th>
              <th className="!text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {state.users.map((u: PlatformUser) => {
              const modCms = u.moduleAccess?.cms ?? true;
              const modCrm = u.moduleAccess?.crm ?? true;
              return (
                <tr key={u.id}>
                  <th className="font-semibold text-[var(--text-primary)]">{u.name}</th>
                  <td className="text-xs">{u.email}</td>
                  <td><StatusBadge tone="neutral">{u.accessLevel ?? 'Edit'}</StatusBadge></td>
                  <td className="text-xs font-semibold text-[var(--text-secondary)]">
                    {[modCms ? 'CMS' : null, modCrm ? 'CRM' : null].filter(Boolean).join(' + ') || 'None'}
                  </td>
                  <td className="font-mono-telemetry text-xs">{u.lastLogin}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => {
                        const nextStatus = u.status === 'Active' ? 'Inactive' : 'Active';
                        saveUser({ ...u, status: nextStatus });
                        pushToast({ title: 'User Status Updated', description: `${u.name} → ${nextStatus}` });
                      }}
                    >
                      <StatusBadge tone={u.status === 'Active' ? 'emerald' : 'crimson'}>{u.status}</StatusBadge>
                    </button>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() => openManage(u)}
                      className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" /> Manage
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ModalDialog
        open={open && Boolean(editingUser)}
        onClose={() => {
          setOpen(false);
          setEditingUser(null);
        }}
        title={editingUser?.name ? `Manage User — ${editingUser.name}` : 'Invite Platform User'}
      >
        {editingUser && (
          <form onSubmit={handleSaveUser} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">User Name *</label>
                <input
                  required
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  className="uvmr-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  className="uvmr-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Reset / Update Password (hidden for security)
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password to reset (leave blank to keep current)"
                className="uvmr-input"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Access Level</label>
                <select
                  value={editingUser.accessLevel ?? 'Edit'}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, accessLevel: e.target.value as 'Edit' | 'View' })
                  }
                  className="uvmr-select"
                >
                  <option value="Edit">Edit</option>
                  <option value="View">View</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Role</label>
                <select
                  value={editingUser.role}
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as UserRole })}
                  className="uvmr-select"
                >
                  <option>Super Admin</option>
                  <option>Editorial Lead</option>
                  <option>Research Analyst</option>
                  <option>CRM Sales Manager</option>
                </select>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)]/60 border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="text-[var(--text-muted)]">Module Access:</span>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingUser.moduleAccess?.cms ?? true}
                    onChange={(e) =>
                      setEditingUser({
                        ...editingUser,
                        moduleAccess: { cms: e.target.checked, crm: editingUser.moduleAccess?.crm ?? true },
                      })
                    }
                  />
                  <span>CMS</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingUser.moduleAccess?.crm ?? true}
                    onChange={(e) =>
                      setEditingUser({
                        ...editingUser,
                        moduleAccess: { cms: editingUser.moduleAccess?.cms ?? true, crm: e.target.checked },
                      })
                    }
                  />
                  <span>CRM</span>
                </label>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingUser.status === 'Active'}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, status: e.target.checked ? 'Active' : 'Inactive' })
                  }
                />
                <span>Active Account</span>
              </label>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setEditingUser(null);
                }}
                className="px-4 py-2 rounded-xl border text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">
                Save Credentials &amp; Permissions
              </button>
            </div>
          </form>
        )}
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
