import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileText,
  FlaskConical,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { Publisher, Report } from '../../types/domain';
import { cn, formatDateShort } from '../../utils/format';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { Pagination, StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { ReportEditorForm } from '../../components/reports/ReportEditorForm';
import { SeoHead } from '../../components/seo/SeoHead';

/* ======================== 2. REPORTS MANAGEMENT ======================== */
export const AdminReportsPage: React.FC = () => {
  const { state, deleteReport } = usePlatform();
  const { pushToast } = useToast();

  const [titleQuery, setTitleQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [countryFilter, setCountryFilter] = useState('all');
  const [publisherFilter, setPublisherFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const countries = useMemo(
    () => Array.from(new Set(state.reports.map((r) => r.geography))).sort(),
    [state.reports]
  );

  const filtered = useMemo(() => {
    const q = titleQuery.trim().toLowerCase();
    return state.reports.filter((r) => {
      if (industryFilter !== 'all' && r.industryId !== industryFilter) return false;
      if (countryFilter !== 'all' && r.geography !== countryFilter) return false;
      if (publisherFilter !== 'all' && r.publisherId !== publisherFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (q && !r.title.toLowerCase().includes(q) && !r.reportCode.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.reports, titleQuery, industryFilter, countryFilter, publisherFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-6">
      <SeoHead title="Reports Management | UVMR Admin CMS" description="Manage all syndicated and original reports." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold">Reports Management</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Unified catalog across vetted publishers ({filtered.length} matching reports).
          </p>
        </div>
        <Link
          to="/admin/reports/new"
          className="px-4 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add New Report
        </Link>
      </div>

      {/* Top Filter & Search Bar */}
      <div className="uvmr-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={titleQuery}
            onChange={(e) => {
              setTitleQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search reports by Report Title..."
            className="uvmr-input !min-h-[38px] !pl-9 text-xs"
          />
        </div>

        <select
          aria-label="Filter by Industry"
          value={industryFilter}
          onChange={(e) => {
            setIndustryFilter(e.target.value);
            setPage(1);
          }}
          className="uvmr-select !min-h-[38px] text-xs"
        >
          <option value="all">All Industries</option>
          {state.industries.map((ind) => (
            <option key={ind.id} value={ind.id}>
              {ind.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Country"
          value={countryFilter}
          onChange={(e) => {
            setCountryFilter(e.target.value);
            setPage(1);
          }}
          className="uvmr-select !min-h-[38px] text-xs"
        >
          <option value="all">All Countries / Regions</option>
          {countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Publisher"
          value={publisherFilter}
          onChange={(e) => {
            setPublisherFilter(e.target.value);
            setPage(1);
          }}
          className="uvmr-select !min-h-[38px] text-xs"
        >
          <option value="all">All Publishers</option>
          {state.publishers.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="uvmr-select !min-h-[38px] text-xs"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="pending_review">Pending Review</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Report List Table */}
      <div className="uvmr-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="uvmr-table">
            <thead>
              <tr>
                <th>S. No.</th>
                <th>Report ID</th>
                <th>Report Title</th>
                <th>Industry</th>
                <th>Publisher</th>
                <th>Status</th>
                <th>Date</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((r, idx) => {
                const ind = state.industries.find((i) => i.id === r.industryId);
                const pub = state.publishers.find((p) => p.id === r.publisherId);
                return (
                  <tr key={r.id}>
                    <td className="font-mono-telemetry text-xs">{(safePage - 1) * pageSize + idx + 1}</td>
                    <td className="font-mono-telemetry text-xs font-bold text-[var(--text-primary)]">{r.reportCode}</td>
                    <td className="max-w-[300px]">
                      <span className="font-semibold text-xs text-[var(--text-primary)] block truncate">{r.title}</span>
                    </td>
                    <td className="text-xs text-[var(--text-secondary)]">{ind?.name || '—'}</td>
                    <td className="text-xs">
                      <StatusBadge tone={r.ownership === 'uvmr_original' ? 'crimson' : 'cyan'}>
                        {pub?.name || 'UVMR'}
                      </StatusBadge>
                    </td>
                    <td>
                      <StatusBadge tone={r.status === 'published' ? 'emerald' : r.status === 'pending_review' ? 'amber' : 'neutral'}>
                        {r.status.replace('_', ' ')}
                      </StatusBadge>
                    </td>
                    <td className="font-mono-telemetry text-xs text-[var(--text-muted)] whitespace-nowrap">
                      {formatDateShort(r.publishedAt)}
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/admin/reports/${r.id}/edit`}
                          className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3" /> Edit Report
                        </Link>
                        <a
                          href={`/reports/${r.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] text-xs font-semibold hover:border-[var(--accent-emerald)] inline-flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" /> View live
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            deleteReport(r.id);
                            pushToast({ title: 'Report Deleted', description: `${r.reportCode} removed.`, variant: 'info' });
                          }}
                          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent-crimson)]"
                          aria-label={`Delete ${r.reportCode}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {paged.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-xs text-[var(--text-muted)]">
                    No reports match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination (25, 50, 100) */}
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
    </div>
  );
};

/* ======================== 3. ADD / EDIT REPORT ======================== */
export const AdminReportEditorPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, saveReport } = usePlatform();
  const { pushToast } = useToast();
  const existing = id ? state.reports.find((r) => r.id === id) : undefined;

  return (
    <div className="space-y-6">
      <SeoHead title={`${existing ? 'Edit' : 'Add'} Report | UVMR Admin CMS`} description="Guided report editor." />
      <div>
        <h1 className="text-2xl font-display font-bold">
          {existing ? `Edit Report: ${existing.reportCode}` : 'Ingest & Publish New Market Report'}
        </h1>
        <p className="text-xs text-[var(--text-muted)]">
          Complete guided report configuration including Market Graph Generator, Dataset Schema, and Dynamic FAQs.
        </p>
      </div>
      <ReportEditorForm
        mode="admin"
        initialReport={existing}
        onSave={(rep) => {
          saveReport(rep);
          pushToast({ title: 'Report Synchronized', description: `${rep.reportCode} saved and synced live.` });
          navigate('/admin/reports');
        }}
        onCancel={() => navigate('/admin/reports')}
      />
    </div>
  );
};

/* ======================== 4. PUBLISHER MANAGEMENT ======================== */
export const AdminPublishersPage: React.FC = () => {
  const { state, savePublisher, deletePublisher } = usePlatform();
  const { pushToast } = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [editingPub, setEditingPub] = useState<Publisher | null>(null);
  const [name, setName] = useState('');
  const [hq, setHq] = useState('');
  const [commissionRate, setCommissionRate] = useState(25);

  const handleDeletePublisher = (pub: Publisher) => {
    const linkedCount = state.reports.filter((r) => r.publisherId === pub.id).length;
    if (linkedCount > 0) {
      pushToast({
        title: 'Cannot Delete Publisher',
        description: `${pub.name} has ${linkedCount} linked report(s). Reassign or delete those reports first.`,
        variant: 'error',
      });
      return;
    }
    deletePublisher(pub.id);
    pushToast({ title: 'Publisher Deleted', description: `${pub.name} removed.` });
  };

  const columns: ColumnDef<Publisher>[] = [
    {
      key: 'name',
      header: 'Publisher',
      sortable: true,
      sortValue: (p) => p.name,
      render: (p) => (
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-display font-bold flex items-center justify-center shrink-0">
            {p.monogram}
          </span>
          <div>
            <Link to={`/publishers/${p.slug}`} className="font-bold text-[var(--text-primary)] hover:underline">
              {p.name}
            </Link>
            <p className="text-[0.68rem] text-[var(--text-muted)]">{p.headquarters}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Verification',
      render: (p) => (
        <StatusBadge tone={p.verificationStatus === 'verified' ? 'emerald' : 'amber'}>
          {p.verificationStatus.replace('_', ' ')}
        </StatusBadge>
      ),
    },
    {
      key: 'comm',
      header: 'Commission',
      render: (p) => <span className="font-mono-telemetry font-bold">{p.commissionRate}%</span>,
    },
    {
      key: 'reports',
      header: 'Live Reports',
      render: (p) => {
        const livePublished = state.reports.filter((r) => r.publisherId === p.id && r.status === 'published').length;
        return <span className="font-mono-telemetry font-semibold">{livePublished}</span>;
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (p) => (
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditingPub({ ...p })}
            className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1"
          >
            <Edit3 className="w-3 h-3" /> Edit
          </button>
          <button
            type="button"
            onClick={() => handleDeletePublisher(p)}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent-crimson)]"
            aria-label={`Delete ${p.name}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <Link to={`/publishers/${p.slug}`} className="text-xs font-semibold text-[var(--text-secondary)] hover:underline inline-flex items-center gap-1">
            Storefront <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      ),
    },
  ];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `pub-${Date.now()}`;
    savePublisher({
      id,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name,
      legalName: `${name} Ltd`,
      tagline: 'Independent Sector Market Research Partner',
      description: 'New partner onboarded via Admin Publisher Management.',
      headquarters: hq || 'London, UK',
      regions: ['Global'],
      industryIds: ['ind-technology'],
      foundedYear: 2020,
      verificationStatus: 'pending_vetting',
      vetting: {
        institutionalIntegrity: true,
        primaryMethodologyAudit: false,
        granularityScopeValidation: false,
        authorizedResellerRights: false,
      },
      commissionRate,
      agreementStatus: 'draft',
      contractNumber: `UVMR-PA-2026-${Math.floor(100 + Math.random() * 899)}`,
      contractStart: '2026-12-01',
      contractEnd: '2028-11-30',
      payoutMethod: 'SWIFT Wire (Pending)',
      taxIdStatus: 'Pending',
      website: 'https://partner.example',
      monogram: name.slice(0, 2).toUpperCase(),
      accentHex: '#0284C7',
      rating: 4.7,
      legacyCatalogCount: 0,
      teamMembers: [],
    });
    setAddOpen(false);
    setName('');
    setHq('');
    pushToast({ title: 'Publisher Partner Added', description: 'Routed to Onboarding & Verification queue.' });
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Publisher Management | UVMR Admin" description="Manage third-party publishers and UVMR Studio." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-display font-bold">Publisher Management</h1>
        <div className="flex gap-2">
          <Link to="/admin/publishers/onboarding" className="px-3.5 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-semibold">
            Vetting Queue
          </Link>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold"
          >
            + Onboard Publisher
          </button>
        </div>
      </div>

      <DataTable
        caption="Publishers directory"
        data={state.publishers}
        columns={columns}
        searchPlaceholder="Search publishers..."
        searchFilter={(p, q) => `${p.name} ${p.headquarters}`.toLowerCase().includes(q)}
      />

      <ModalDialog open={addOpen} onClose={() => setAddOpen(false)} title="Onboard New Publisher Partner">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Publisher Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="uvmr-input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Headquarters</label>
              <input value={hq} onChange={(e) => setHq(e.target.value)} className="uvmr-input" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Commission %</label>
              <input type="number" value={commissionRate} onChange={(e) => setCommissionRate(Number(e.target.value))} className="uvmr-input" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAddOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">Create &amp; Send to Vetting</button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={Boolean(editingPub)}
        onClose={() => setEditingPub(null)}
        title={editingPub ? `Edit Publisher — ${editingPub.name}` : 'Edit Publisher'}
      >
        {editingPub && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              savePublisher({
                ...editingPub,
                monogram: editingPub.name.slice(0, 2).toUpperCase(),
              });
              pushToast({ title: 'Publisher Updated', description: `${editingPub.name} synced across all linked reports.` });
              setEditingPub(null);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold mb-1">Publisher Name *</label>
              <input
                required
                value={editingPub.name}
                onChange={(e) => setEditingPub({ ...editingPub, name: e.target.value })}
                className="uvmr-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Headquarters</label>
                <input
                  value={editingPub.headquarters}
                  onChange={(e) => setEditingPub({ ...editingPub, headquarters: e.target.value })}
                  className="uvmr-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Commission %</label>
                <input
                  type="number"
                  value={editingPub.commissionRate}
                  onChange={(e) => setEditingPub({ ...editingPub, commissionRate: Number(e.target.value) })}
                  className="uvmr-input"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingPub(null)} className="px-4 py-2 rounded-xl border text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">
                Save Publisher
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};

/* ======================== 5. PUBLISHER ONBOARDING & VERIFICATION ======================== */
export const AdminPublisherOnboardingPage: React.FC = () => {
  const { state, updatePublisherVetting } = usePlatform();
  const { pushToast } = useToast();

  return (
    <div className="space-y-6">
      <SeoHead title="Publisher Onboarding & 4-Stage Vetting | UVMR Admin" description="Audit and verify publishers." />
      <h1 className="text-2xl font-display font-bold">Publisher Onboarding &amp; 4-Stage Verification</h1>

      <div className="space-y-4">
        {state.publishers.map((p) => {
          const gates: { key: keyof Publisher['vetting']; label: string }[] = [
            { key: 'institutionalIntegrity', label: '1. Institutional Integrity Check' },
            { key: 'primaryMethodologyAudit', label: '2. Primary Methodology Audit' },
            { key: 'granularityScopeValidation', label: '3. Granularity & Scope Validation' },
            { key: 'authorizedResellerRights', label: '4. Authorized Reseller Rights' },
          ];
          const allPassed =
            p.vetting.institutionalIntegrity &&
            p.vetting.primaryMethodologyAudit &&
            p.vetting.granularityScopeValidation &&
            p.vetting.authorizedResellerRights;

          return (
            <div key={p.id} className="uvmr-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-display font-bold">{p.name}</h2>
                    <StatusBadge tone={p.verificationStatus === 'verified' ? 'emerald' : 'amber'}>
                      {p.verificationStatus.replace('_', ' ')}
                    </StatusBadge>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">{p.headquarters} &bull; Contract {p.contractNumber}</p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      updatePublisherVetting(
                        p.id,
                        {
                          ...p.vetting,
                          institutionalIntegrity: true,
                          primaryMethodologyAudit: true,
                          granularityScopeValidation: true,
                          authorizedResellerRights: true,
                          auditedAt: new Date().toISOString().slice(0, 10),
                        },
                        'verified'
                      );
                      pushToast({ title: 'Publisher Verified', description: `${p.name} is now active on Marketplace.` });
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[var(--accent-emerald)] text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> Verify Partner
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePublisherVetting(p.id, p.vetting, 'changes_requested')}
                    className="px-3 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-semibold"
                  >
                    Request Revision
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {gates.map((g) => {
                  const checked = Boolean(p.vetting[g.key]);
                  return (
                    <label
                      key={g.key}
                      className={cn(
                        'p-3 rounded-xl border text-xs flex items-center gap-2.5 cursor-pointer',
                        checked
                          ? 'bg-[var(--accent-emerald-soft)] border-[var(--accent-emerald)]/30 text-[var(--text-primary)]'
                          : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          updatePublisherVetting(
                            p.id,
                            { ...p.vetting, [g.key]: !checked },
                            p.verificationStatus
                          )
                        }
                      />
                      <span className="font-semibold">{g.label}</span>
                    </label>
                  );
                })}
              </div>

              {!allPassed && p.vetting.notes && (
                <p className="text-xs text-[var(--accent-amber)]">Audit Note: {p.vetting.notes}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ======================== 6. PUBLISHER AGREEMENTS ======================== */
export const AdminPublisherAgreementsPage: React.FC = () => {
  const { state, savePublisher } = usePlatform();
  const { pushToast } = useToast();

  return (
    <div className="space-y-6">
      <SeoHead title="Publisher Agreements | UVMR Admin" description="Manage commercial reseller contracts." />
      <h1 className="text-2xl font-display font-bold">Publisher Reseller Agreements</h1>

      <div className="uvmr-table-region">
        <table className="uvmr-table">
          <thead>
            <tr>
              <th>Contract #</th>
              <th>Publisher</th>
              <th>Legal Entity</th>
              <th>Term</th>
              <th>Commission %</th>
              <th>Status</th>
              <th className="!text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {state.publishers.map((p) => (
              <tr key={p.id}>
                <td className="font-mono-telemetry font-bold">{p.contractNumber}</td>
                <th className="font-semibold text-[var(--text-primary)]">{p.name}</th>
                <td>{p.legalName}</td>
                <td className="font-mono-telemetry text-xs">{formatDateShort(p.contractStart)} – {formatDateShort(p.contractEnd)}</td>
                <td className="font-mono-telemetry font-bold">{p.commissionRate}%</td>
                <td>
                  <StatusBadge tone={p.agreementStatus === 'active' ? 'emerald' : 'amber'}>
                    {p.agreementStatus.replace('_', ' ')}
                  </StatusBadge>
                </td>
                <td className="text-right">
                  <button
                    type="button"
                    onClick={() => {
                      savePublisher({ ...p, agreementStatus: 'active' });
                      pushToast({ title: 'Agreement Activated', description: `${p.contractNumber} marked Active.` });
                    }}
                    className="px-3 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-subtle)]"
                  >
                    Renew / Activate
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

/* ======================== 7 & 8. RESEARCH STUDIO MANAGEMENT & PROJECTS ======================== */
export const AdminStudioManagementPage: React.FC = () => {
  const { state, publishStudioProjectToMarketplace } = usePlatform();
  const { pushToast } = useToast();

  const studioReports = state.reports.filter((r) => r.ownership === 'uvmr_original');

  return (
    <div className="space-y-6">
      <SeoHead title="Research Studio Management | UVMR Admin" description="Oversight of internal UVMR research." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold">Research Studio Management</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Executive oversight of proprietary UVMR Research Studio capacity and final publication sign-off.
          </p>
        </div>
        <Link to="/studio" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold inline-flex items-center gap-1.5">
          <FlaskConical className="w-4 h-4" /> Enter Studio Workspace
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="uvmr-card p-5">
          <span className="text-xs text-[var(--text-muted)] uppercase">Active Projects</span>
          <p className="text-2xl font-mono-telemetry font-bold mt-1">{state.studioProjects.length}</p>
        </div>
        <div className="uvmr-card p-5">
          <span className="text-xs text-[var(--text-muted)] uppercase">Published Original Reports</span>
          <p className="text-2xl font-mono-telemetry font-bold mt-1 text-[var(--accent-emerald)]">{studioReports.length}</p>
        </div>
        <div className="uvmr-card p-5">
          <span className="text-xs text-[var(--text-muted)] uppercase">Pending Editorial Approval</span>
          <p className="text-2xl font-mono-telemetry font-bold mt-1 text-[var(--accent-amber)]">
            {state.studioProjects.filter((p) => p.stage === 'editorial_approval').length}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {state.studioProjects.map((p) => (
          <div key={p.id} className="uvmr-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono-telemetry font-bold text-xs text-[var(--accent-crimson)]">{p.projectCode}</span>
                <StatusBadge tone={p.stage === 'publish' ? 'emerald' : 'amber'}>{p.stage.replace('_', ' ')}</StatusBadge>
              </div>
              <h2 className="text-base font-display font-bold mt-1">{p.title}</h2>
              <p className="text-xs text-[var(--text-muted)]">Lead: {p.leadAnalyst} &bull; Target: {p.targetPublishDate}</p>
            </div>
            <div className="flex items-center gap-2">
              <Link to={`/studio/projects/${p.id}`} className="px-3.5 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-semibold">
                Open Project
              </Link>
              {p.stage !== 'publish' && (
                <button
                  type="button"
                  onClick={() => {
                    const rep = publishStudioProjectToMarketplace(p.id);
                    if (rep) pushToast({ title: 'Published to Marketplace', description: `${rep.reportCode} is now live.` });
                  }}
                  className="px-4 py-2 rounded-xl bg-[var(--accent-emerald)] text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve &amp; Publish
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminStudioProjectsPage: React.FC = () => {
  const { state } = usePlatform();
  return (
    <div className="space-y-6">
      <SeoHead title="Research Project Management | UVMR Admin" description="Cross-project tracker." />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Research Project Management</h1>
        <Link to="/studio/projects/new" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">
          + New Studio Project
        </Link>
      </div>
      <div className="uvmr-table-region">
        <table className="uvmr-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Title</th>
              <th>Lead Analyst</th>
              <th>Stage</th>
              <th>Priority</th>
              <th>Target Release</th>
              <th className="!text-right">Workspace</th>
            </tr>
          </thead>
          <tbody>
            {state.studioProjects.map((p) => (
              <tr key={p.id}>
                <td className="font-mono-telemetry font-bold">{p.projectCode}</td>
                <th className="font-semibold text-[var(--text-primary)]">{p.title}</th>
                <td>{p.leadAnalyst}</td>
                <td><StatusBadge tone={p.stage === 'publish' ? 'emerald' : 'amber'}>{p.stage.replace('_', ' ')}</StatusBadge></td>
                <td>{p.priority}</td>
                <td className="font-mono-telemetry text-xs">{p.targetPublishDate}</td>
                <td className="text-right">
                  <Link to={`/studio/projects/${p.id}`} className="text-xs font-bold text-[var(--accent-crimson)] hover:underline">
                    Manage &rarr;
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
