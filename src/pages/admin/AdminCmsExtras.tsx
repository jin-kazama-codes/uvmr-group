import React, { useMemo, useState } from 'react';
import { ExternalLink, FileEdit, Plus, Search, Trash2, Upload, UserPlus } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { AuthorProfile, StaticPageConfig } from '../../types/domain';
import { slugify } from '../../utils/format';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { RichTextEditor } from '../../components/ui/RichTextEditor';
import { StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import { SeoHead } from '../../components/seo/SeoHead';

/* ======================== 1. STATIC PAGES (11 DIRECT PAGES) ======================== */
export const AdminStaticPagesPage: React.FC = () => {
  const { state, saveStaticPage } = usePlatform();
  const { pushToast } = useToast();
  const [editing, setEditing] = useState<StaticPageConfig | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    saveStaticPage({
      ...editing,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    pushToast({ title: 'Static Page Updated', description: `Saved settings for ${editing.title}.` });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Static Pages | UVMR Admin CMS" description="Manage the 11 core static website pages." />
      <div>
        <h1 className="text-2xl font-display font-bold">Static Pages</h1>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          Manage SEO Settings, Social Sharing (OG Tags), and Content &amp; Navigation for all 11 static pages.
        </p>
      </div>

      <div className="uvmr-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="uvmr-table">
            <thead>
              <tr>
                <th>S. No.</th>
                <th>Page Name</th>
                <th>Route</th>
                <th>Meta Title</th>
                <th>Meta Robots</th>
                <th>Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {state.staticPages.map((p, idx) => (
                <tr key={p.id}>
                  <td className="font-mono-telemetry text-xs">{idx + 1}</td>
                  <td className="font-semibold text-xs text-[var(--text-primary)]">{p.title}</td>
                  <td className="font-mono-telemetry text-xs text-[var(--text-muted)]">{p.path}</td>
                  <td className="text-xs max-w-[280px] truncate">{p.seo.metaTitle}</td>
                  <td>
                    <StatusBadge tone={p.seo.indexable ? 'emerald' : 'amber'}>
                      {p.seo.indexable ? 'index, follow' : 'noindex, nofollow'}
                    </StatusBadge>
                  </td>
                  <td className="font-mono-telemetry text-xs text-[var(--text-muted)]">{p.updatedAt}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(JSON.parse(JSON.stringify(p)))}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] text-xs font-semibold hover:border-[var(--accent-crimson)]"
                      >
                        <FileEdit className="w-3.5 h-3.5" /> Edit
                      </button>
                      <a
                        href={p.path}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        aria-label={`View ${p.title}`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ModalDialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Edit Static Page — ${editing.title}` : 'Edit Static Page'}
        maxWidthClass="max-w-3xl"
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-6">
            {/* Group 1: SEO Settings */}
            <div className="space-y-3 p-4 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-crimson)]">
                1. SEO Settings
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Meta Title</label>
                  <input
                    type="text"
                    required
                    value={editing.seo.metaTitle}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, metaTitle: e.target.value } })}
                    className="uvmr-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Canonical URL</label>
                  <input
                    type="url"
                    value={editing.seo.canonicalUrl}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, canonicalUrl: e.target.value } })}
                    className="uvmr-input"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Meta Description</label>
                <textarea
                  rows={2}
                  value={editing.seo.metaDescription}
                  onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, metaDescription: e.target.value } })}
                  className="uvmr-textarea"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-xs font-semibold mb-1">Meta Keywords</label>
                  <input
                    type="text"
                    value={editing.seo.metaKeywords ?? ''}
                    onChange={(e) => setEditing({ ...editing, seo: { ...editing.seo, metaKeywords: e.target.value } })}
                    className="uvmr-input"
                    placeholder="keyword1, keyword2, keyword3"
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
            </div>

            {/* Group 2: Social Sharing (OG Tags) */}
            <div className="space-y-3 p-4 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-emerald)]">
                2. Social Sharing (OG Tags)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">OG Title</label>
                  <input
                    type="text"
                    value={editing.ogTitle ?? ''}
                    onChange={(e) => setEditing({ ...editing, ogTitle: e.target.value })}
                    className="uvmr-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">OG Image URL</label>
                  <input
                    type="text"
                    value={editing.ogImage ?? ''}
                    onChange={(e) => setEditing({ ...editing, ogImage: e.target.value })}
                    className="uvmr-input"
                    placeholder="/assets/images/uvmr-logo.png"
                  />
                </div>
              </div>
            </div>

            {/* Group 3: Content & Navigation */}
            <div className="space-y-3 p-4 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                3. Content &amp; Navigation
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Breadcrumb</label>
                  <input
                    type="text"
                    value={editing.breadcrumb}
                    onChange={(e) => setEditing({ ...editing, breadcrumb: e.target.value })}
                    className="uvmr-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">H1 Heading</label>
                  <input
                    type="text"
                    value={editing.h1Heading}
                    onChange={(e) => setEditing({ ...editing, h1Heading: e.target.value })}
                    className="uvmr-input"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Page Content</label>
                <RichTextEditor
                  value={editing.pageContent}
                  onChange={(html) => setEditing({ ...editing, pageContent: html })}
                  minHeightClass="min-h-[150px]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-semibold hover:bg-[var(--accent-crimson-hover)]"
              >
                Save Static Page
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};

/* ======================== 10. AUTHOR PROFILES ======================== */
export const AdminAuthorProfilesPage: React.FC = () => {
  const { state, saveAuthor, deleteAuthor } = usePlatform();
  const { pushToast } = useToast();

  const [search, setSearch] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AuthorProfile | null>(null);
  const [slugLocked, setSlugLocked] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.authors.filter(
      (a) =>
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.designation.toLowerCase().includes(q) ||
        a.company.toLowerCase().includes(q)
    );
  }, [state.authors, search]);

  const visibleAuthors = filtered.slice(0, entriesPerPage);

  const openNew = () => {
    setSlugLocked(false);
    setEditing({
      id: `auth-${Date.now()}`,
      name: '',
      slug: '',
      designation: '',
      company: 'UVMR Group',
      tagline: '',
      linkedInUrl: '',
      image: '/assets/images/uvmr-logo.png',
      aboutHtml: '<p></p>',
      metaTitle: '',
      metaDescription: '',
      active: true,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const openEdit = (author: AuthorProfile) => {
    setSlugLocked(true);
    setEditing({ ...author });
    setModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    if (file.size > 2 * 1024 * 1024) {
      pushToast({ title: 'Image too large', description: 'Please upload an image up to 2 MB.', variant: 'error' });
      return;
    }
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
    const plainAbout = editing.aboutHtml.replace(/<[^>]+>/g, '').trim();
    if (!editing.name.trim() || !editing.slug.trim() || !editing.designation.trim() || !plainAbout) {
      pushToast({
        title: 'Required fields missing',
        description: 'Author Name, Author URL, Designation, and About the Author are required.',
        variant: 'error',
      });
      return;
    }
    saveAuthor({
      ...editing,
      name: editing.name.trim(),
      slug: slugify(editing.slug),
      designation: editing.designation.trim(),
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    pushToast({ title: 'Author Profile Saved', description: `${editing.name} updated.` });
    setModalOpen(false);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Author Profiles | UVMR Admin CMS" description="Manage research authors and LinkedIn profiles." />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold">Author Profiles</h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Manage analyst profiles, rich bios, LinkedIn links, and SEO metadata.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-semibold hover:bg-[var(--accent-crimson-hover)]"
        >
          <UserPlus className="w-4 h-4" /> Add Author
        </button>
      </div>

      {/* Top Controls: Entries-per-page + Search Bar */}
      <div className="uvmr-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-[var(--text-muted)] font-semibold">Show</span>
          <select
            value={entriesPerPage}
            onChange={(e) => setEntriesPerPage(Number(e.target.value))}
            className="uvmr-select !w-auto !min-h-[36px] !py-1 text-xs font-semibold"
          >
            <option value={10}>10 Entries</option>
            <option value={25}>25 Entries</option>
            <option value={50}>50 Entries</option>
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or designation..."
            className="uvmr-input !min-h-[38px] !pl-9 text-xs"
          />
        </div>
      </div>

      {/* Author List Table */}
      <div className="uvmr-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="uvmr-table">
            <thead>
              <tr>
                <th>Serial No.</th>
                <th>Image</th>
                <th>Name</th>
                <th>Details</th>
                <th>Status</th>
                <th>Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleAuthors.map((a, idx) => (
                <tr key={a.id}>
                  <td className="font-mono-telemetry text-xs">{idx + 1}</td>
                  <td>
                    <img
                      src={a.image}
                      alt={a.name}
                      className="w-10 h-11 rounded-lg object-cover border border-[var(--border-subtle)] bg-[var(--bg-subtle)]"
                    />
                  </td>
                  <td>
                    <div className="text-xs">
                      <p className="font-bold text-[var(--text-primary)]">{a.name}</p>
                      <p className="font-mono-telemetry text-[0.68rem] text-[var(--text-muted)]">/{a.slug}</p>
                    </div>
                  </td>
                  <td>
                    <div className="text-xs">
                      <p className="font-semibold text-[var(--text-secondary)]">{a.designation}</p>
                      <p className="text-[0.68rem] text-[var(--text-muted)]">{a.company}</p>
                    </div>
                  </td>
                  <td>
                    <StatusBadge tone={a.active ? 'emerald' : 'neutral'}>
                      {a.active ? 'Active' : 'Inactive'}
                    </StatusBadge>
                  </td>
                  <td className="font-mono-telemetry text-xs text-[var(--text-muted)]">{a.updatedAt}</td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`/authors/${a.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2 py-1 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1"
                        title="View live profile"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => openEdit(a)}
                        className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] text-xs font-semibold hover:border-[var(--accent-crimson)] inline-flex items-center gap-1"
                      >
                        <FileEdit className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteAuthor(a.id);
                          pushToast({ title: 'Author Deleted', description: `${a.name} removed.` });
                        }}
                        className="p-1.5 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--accent-crimson)] hover:bg-[var(--accent-crimson-soft)]"
                        aria-label={`Delete ${a.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibleAuthors.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-xs text-[var(--text-muted)]">
                    No author profiles match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Author Modal Form */}
      <ModalDialog
        open={modalOpen && Boolean(editing)}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing?.name ? `Edit Author — ${editing.name}` : 'Add Author Profile'}
        maxWidthClass="max-w-3xl"
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-6">
            {/* Profile */}
            <div className="space-y-3 p-4 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-crimson)]">Profile</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Author Name *</label>
                  <input
                    type="text"
                    required
                    value={editing.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditing({
                        ...editing,
                        name: val,
                        slug: slugLocked ? editing.slug : slugify(val),
                      });
                    }}
                    className="uvmr-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Author URL *</label>
                  <input
                    type="text"
                    required
                    value={editing.slug}
                    onChange={(e) => {
                      setSlugLocked(true);
                      setEditing({ ...editing, slug: slugify(e.target.value) });
                    }}
                    className="uvmr-input font-mono-telemetry"
                    placeholder="author-name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Designation *</label>
                  <input
                    type="text"
                    required
                    value={editing.designation}
                    onChange={(e) => setEditing({ ...editing, designation: e.target.value })}
                    className="uvmr-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Company</label>
                  <input
                    type="text"
                    value={editing.company}
                    onChange={(e) => setEditing({ ...editing, company: e.target.value })}
                    className="uvmr-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Tagline</label>
                <textarea
                  rows={2}
                  value={editing.tagline}
                  onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                  className="uvmr-textarea"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-semibold mb-1">LinkedIn URL</label>
                  <input
                    type="url"
                    value={editing.linkedInUrl ?? ''}
                    onChange={(e) => setEditing({ ...editing, linkedInUrl: e.target.value })}
                    className="uvmr-input"
                    placeholder="https://www.linkedin.com/in/..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Author Image (.webp, .jpg, .jpeg, .png, max 2 MB, ~1:1.12)
                  </label>
                  <div className="flex items-center gap-3">
                    {editing.image && (
                      <img
                        src={editing.image}
                        alt="Current author"
                        className="w-11 h-12 rounded-lg object-cover border border-[var(--border-subtle)] shrink-0"
                      />
                    )}
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold cursor-pointer hover:border-[var(--accent-crimson)]">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept=".webp,.jpg,.jpeg,.png"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Introduction */}
            <div className="space-y-2 p-4 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-emerald)]">Introduction</h3>
              <label className="block text-xs font-semibold">About the Author *</label>
              <RichTextEditor
                value={editing.aboutHtml}
                onChange={(html) => setEditing({ ...editing, aboutHtml: html })}
                minHeightClass="min-h-[160px]"
              />
            </div>

            {/* SEO & Status */}
            <div className="space-y-3 p-4 rounded-xl bg-[var(--bg-subtle)]/50 border border-[var(--border-subtle)]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">SEO &amp; Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Meta Title</label>
                  <input
                    type="text"
                    value={editing.metaTitle}
                    onChange={(e) => setEditing({ ...editing, metaTitle: e.target.value })}
                    className="uvmr-input"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editing.active}
                      onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                    />
                    Active Author Profile
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Meta Description</label>
                <textarea
                  rows={2}
                  value={editing.metaDescription}
                  onChange={(e) => setEditing({ ...editing, metaDescription: e.target.value })}
                  className="uvmr-textarea"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setEditing(null);
                }}
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-5 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-semibold hover:bg-[var(--accent-crimson-hover)]"
              >
                <Plus className="w-3.5 h-3.5" /> Save Author
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};
