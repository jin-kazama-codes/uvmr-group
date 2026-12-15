import React, { useMemo, useState } from 'react';
import { Link, Outlet, useNavigate, useParams } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  DollarSign,
  Edit3,
  ExternalLink,
  FileCheck,
  FilePlus,
  FileSignature,
  FileText,
  LayoutDashboard,
  Mail,
  Plus,
  Settings,
  ShieldCheck,
  Tag,
  Users,
} from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { LeadEnquiry, PublisherTeamMember, Report } from '../../types/domain';
import { cn, formatCurrencyFromUsd, formatDateShort } from '../../utils/format';
import { PortalShell, type PortalNavGroup } from '../../components/layout/PortalShell';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { KpiCard, StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { ThemeSelectorTriState } from '../../components/ui/ThemeToggle';
import { DonutBreakdownChart, DualSeriesChart, HorizontalBarChart } from '../../components/charts/EditorialCharts';
import { ReportEditorForm } from '../../components/reports/ReportEditorForm';
import { SeoHead } from '../../components/seo/SeoHead';

export const PublisherLayout: React.FC = () => {
  const { state, setActivePublisherId } = usePlatform();
  const thirdPartyPublishers = state.publishers.filter((p) => !p.isInternalStudio);
  const currentPub =
    state.publishers.find((p) => p.id === state.activePublisherId) ?? thirdPartyPublishers[0];

  const pubReportsCount = state.reports.filter((r) => r.publisherId === currentPub.id).length;
  const pubEnquiriesCount = state.leads.filter((l) => l.publisherId === currentPub.id && l.status === 'New').length;

  const navGroups: PortalNavGroup[] = [
    {
      group: 'Overview',
      items: [
        { to: '/publisher', end: true, label: 'Publisher Dashboard', icon: LayoutDashboard },
        { to: '/publisher/analytics', label: 'Sales Analytics', icon: BarChart3 },
        { to: '/publisher/revenue', label: 'Revenue & Commissions', icon: DollarSign },
      ],
    },
    {
      group: 'Catalog & Submissions',
      items: [
        { to: '/publisher/reports', end: true, label: 'Report Catalogue', icon: FileText, badge: pubReportsCount },
        { to: '/publisher/reports/new', label: 'Add New Report', icon: FilePlus },
        { to: '/publisher/submissions', label: 'Approval Status', icon: FileCheck },
        { to: '/publisher/pricing', label: 'Pricing & Licences', icon: Tag },
      ],
    },
    {
      group: 'Operations & Governance',
      items: [
        { to: '/publisher/enquiries', label: 'Customer Enquiries', icon: Mail, badge: pubEnquiriesCount || undefined },
        { to: '/publisher/profile', label: 'Organization Profile', icon: Building2 },
        { to: '/publisher/team', label: 'Users & Roles', icon: Users },
        { to: '/publisher/contracts', label: 'Contracts & Agreements', icon: FileSignature },
        { to: '/publisher/notifications', label: 'Notifications', icon: Bell },
        { to: '/publisher/settings', label: 'Account Settings', icon: Settings },
      ],
    },
  ];

  return (
    <PortalShell
      subtitle="PUBLISHER PARTNER"
      portalKey="publisher"
      navGroups={navGroups}
      headerExtra={
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] font-display font-bold text-xs flex items-center justify-center shrink-0">
            {currentPub.monogram}
          </div>
          <select
            value={currentPub.id}
            onChange={(e) => setActivePublisherId(e.target.value)}
            aria-label="Switch active publisher partner context"
            className="uvmr-select !w-auto !min-h-[36px] !py-1 text-xs font-semibold max-w-[240px]"
          >
            {thirdPartyPublishers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <Link
            to={`/publishers/${currentPub.slug}`}
            className="hidden sm:inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:underline whitespace-nowrap"
          >
            <span>Storefront</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      }
    >
      <Outlet />
    </PortalShell>
  );
};

function useActivePublisher() {
  const { state } = usePlatform();
  const thirdParty = state.publishers.filter((p) => !p.isInternalStudio);
  return state.publishers.find((p) => p.id === state.activePublisherId) ?? thirdParty[0];
}

/* ======================== 1. PUBLISHER DASHBOARD ======================== */
export const PublisherDashboardPage: React.FC = () => {
  const { state } = usePlatform();
  const pub = useActivePublisher();
  const pubReports = state.reports.filter((r) => r.publisherId === pub.id);
  const pubOrders = state.orders.filter((o) => o.publisherId === pub.id);
  const pubEnquiries = state.leads.filter((l) => l.publisherId === pub.id);
  const netRevenue = pubOrders.reduce((s, o) => s + o.publisherNetUsd, 0);

  const monthlySeries = [
    { label: 'Jul', primary: 11200, secondary: 8700 },
    { label: 'Aug', primary: 14800, secondary: 11500 },
    { label: 'Sep', primary: 13400, secondary: 10400 },
    { label: 'Oct', primary: 18900, secondary: 14700 },
    { label: 'Nov', primary: Math.max(16400, pubOrders.reduce((s, o) => s + o.amountUsd, 0)), secondary: Math.max(12800, netRevenue) },
  ];

  return (
    <div className="space-y-6">
      <SeoHead title={`Publisher Dashboard â€” ${pub.name} | UVMR`} description="Publisher partner analytics and catalog control." />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <StatusBadge tone="emerald">
            <ShieldCheck className="w-3.5 h-3.5" /> {pub.verificationStatus.toUpperCase()} &bull; Commission {pub.commissionRate}%
          </StatusBadge>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-display font-bold">{pub.name} Portal</h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">{pub.tagline}</p>
        </div>

        <Link
          to="/publisher/reports/new"
          className="px-4 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold hover:bg-[var(--accent-crimson-hover)] inline-flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" /> Submit New Report
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Published Reports"
          value={pubReports.filter((r) => r.status === 'published').length}
          delta={`+${pub.legacyCatalogCount} legacy`}
          icon={<FileText className="w-5 h-5" />}
          accent="cyan"
        />
        <KpiCard
          label="Net Payout Earned"
          value={`$${(netRevenue + 24500).toLocaleString()}`}
          delta="+14.2% MoM (Mock)"
          icon={<DollarSign className="w-5 h-5" />}
          accent="emerald"
        />
        <KpiCard
          label="Active Enquiries"
          value={pubEnquiries.length}
          sublabel="Sample & Brochure requests"
          icon={<Mail className="w-5 h-5" />}
          accent="crimson"
        />
        <KpiCard
          label="Contract Commission"
          value={`${pub.commissionRate}%`}
          sublabel={`Agreement ${pub.contractNumber}`}
          icon={<FileSignature className="w-5 h-5" />}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 uvmr-card p-6 space-y-4">
          <h2 className="text-base font-display font-bold">Gross Sales vs. Net Publisher Earnings (Mock)</h2>
          <DualSeriesChart data={monthlySeries} primaryLabel="Gross License Sales" secondaryLabel="Net Payout" />
        </div>

        <div className="lg:col-span-5 uvmr-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-bold">Recent Buyer Enquiries</h2>
            <Link to="/publisher/enquiries" className="text-xs font-semibold text-[var(--accent-crimson)] hover:underline">
              View All &rarr;
            </Link>
          </div>
          <div className="space-y-2.5">
            {pubEnquiries.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No open enquiries routed to this partner yet.</p>
            ) : (
              pubEnquiries.slice(0, 4).map((l) => (
                <div key={l.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <strong className="text-[var(--text-primary)]">{l.company}</strong>
                    <StatusBadge tone={l.status === 'New' ? 'crimson' : 'cyan'}>{l.status}</StatusBadge>
                  </div>
                  <p className="text-[var(--text-muted)] truncate">{l.reportTitle || l.type}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ======================== 2. PUBLISHER PROFILE ======================== */
export const PublisherProfilePage: React.FC = () => {
  const { savePublisher } = usePlatform();
  const { pushToast } = useToast();
  const pub = useActivePublisher();

  const [name, setName] = useState(pub.name);
  const [tagline, setTagline] = useState(pub.tagline);
  const [hq, setHq] = useState(pub.headquarters);
  const [desc, setDesc] = useState(pub.description);
  const [website, setWebsite] = useState(pub.website);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    savePublisher({ ...pub, name, tagline, headquarters: hq, description: desc, website });
    pushToast({ title: 'Publisher Profile Updated', description: 'Live storefront synced.' });
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Publisher Organization Profile | UVMR" description="Manage publisher storefront profile." />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Publisher Profile &amp; Organisation</h1>
        <Link to={`/publishers/${pub.slug}`} className="text-xs font-semibold text-[var(--text-secondary)] hover:underline">
          Preview Public Storefront &rarr;
        </Link>
      </div>

      <form onSubmit={handleSave} className="uvmr-card p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Display Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="uvmr-input" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Legal Entity Name</label>
            <input value={pub.legalName} disabled className="uvmr-input opacity-70" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Tagline</label>
            <input value={tagline} onChange={(e) => setTagline(e.target.value)} className="uvmr-input" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Headquarters</label>
            <input value={hq} onChange={(e) => setHq(e.target.value)} className="uvmr-input" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Editorial Description</label>
          <textarea rows={4} value={desc} onChange={(e) => setDesc(e.target.value)} className="uvmr-textarea" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Corporate Website</label>
          <input value={website} onChange={(e) => setWebsite(e.target.value)} className="uvmr-input" />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">
            Save Storefront Profile
          </button>
        </div>
      </form>
    </div>
  );
};

/* ======================== 3 & 4. PUBLISHER REPORT CATALOGUE + ADD/EDIT ======================== */
export const PublisherReportsPage: React.FC = () => {
  const { state } = usePlatform();
  const pub = useActivePublisher();
  const pubReports = useMemo(
    () => state.reports.filter((r) => r.publisherId === pub.id),
    [state.reports, pub.id]
  );

  const columns: ColumnDef<Report>[] = [
    {
      key: 'code',
      header: 'ID',
      sortable: true,
      sortValue: (r) => r.reportCode,
      render: (r) => <span className="font-mono-telemetry font-bold">{r.reportCode}</span>,
    },
    {
      key: 'title',
      header: 'Report Title',
      sortable: true,
      sortValue: (r) => r.title,
      render: (r) => (
        <div className="max-w-md">
          <p className="font-semibold text-[var(--text-primary)] truncate">{r.title}</p>
          <p className="text-[0.7rem] text-[var(--text-muted)]">{r.geography} &bull; {r.cagr} CAGR</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) => (
        <StatusBadge
          tone={
            r.status === 'published' ? 'emerald' : r.status === 'pending_review' ? 'amber' : 'neutral'
          }
        >
          {r.status.replace('_', ' ')}
        </StatusBadge>
      ),
    },
    {
      key: 'price',
      header: 'Single / Ent',
      render: (r) => (
        <span className="font-mono-telemetry text-xs">
          ${r.pricing.single.toLocaleString()} / ${r.pricing.enterprise.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-2">
          <Link
            to={`/publisher/reports/${r.id}/edit`}
            className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1"
          >
            <Edit3 className="w-3 h-3" /> Edit
          </Link>
          <Link
            to={`/reports/${r.slug}`}
            className="px-2.5 py-1 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:underline"
          >
            Live
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SeoHead title="Publisher Report Catalogue | UVMR" description="Manage submitted and published reports." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold">{pub.name} Report Catalogue</h1>
          <p className="text-xs text-[var(--text-muted)]">Manage listings, edit metadata, and submit new market studies.</p>
        </div>
        <Link
          to="/publisher/reports/new"
          className="px-4 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Report
        </Link>
      </div>

      <DataTable
        caption="Publisher report catalog"
        data={pubReports}
        columns={columns}
        searchPlaceholder="Search by report title or ID..."
        searchFilter={(r, q) => `${r.title} ${r.reportCode}`.toLowerCase().includes(q)}
      />
    </div>
  );
};

export const PublisherReportEditorPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, saveReport } = usePlatform();
  const { pushToast } = useToast();
  const pub = useActivePublisher();
  const existing = id ? state.reports.find((r) => r.id === id) : undefined;

  return (
    <div className="space-y-6">
      <SeoHead title={`${existing ? 'Edit' : 'Add'} Report â€” Publisher Portal`} description="Guided report submission." />
      <div>
        <h1 className="text-2xl font-display font-bold">
          {existing ? `Edit Report: ${existing.reportCode}` : 'Submit New Market Research Report'}
        </h1>
        <p className="text-xs text-[var(--text-muted)]">
          Complete all relevant chapters and pricing tiers. Submissions enter the UVMR Editorial QC workflow.
        </p>
      </div>

      <ReportEditorForm
        mode="publisher"
        initialReport={existing}
        defaultPublisherId={pub.id}
        onSave={(rep) => {
          saveReport(rep);
          pushToast({
            title: 'Report Submitted',
            description: `${rep.reportCode} saved (${rep.status.replace('_', ' ')}).`,
          });
          navigate('/publisher/submissions');
        }}
        onCancel={() => navigate('/publisher/reports')}
      />
    </div>
  );
};

/* ======================== 5. SUBMISSION & APPROVAL STATUS ======================== */
export const PublisherSubmissionsPage: React.FC = () => {
  const { state } = usePlatform();
  const pub = useActivePublisher();
  const reports = state.reports.filter((r) => r.publisherId === pub.id);

  return (
    <div className="space-y-6">
      <SeoHead title="Report Submission & Approval Status | UVMR" description="Track QC review status." />
      <h1 className="text-2xl font-display font-bold">Submission &amp; Approval Pipeline</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Published & Live', status: 'published', tone: 'emerald' as const },
          { label: 'Pending UVMR QC Review', status: 'pending_review', tone: 'amber' as const },
          { label: 'Drafts & Revisions', status: 'draft', tone: 'neutral' as const },
        ].map((col) => {
          const items = reports.filter((r) =>
            col.status === 'draft' ? r.status === 'draft' || r.status === 'changes_requested' : r.status === col.status
          );
          return (
            <div key={col.label} className="uvmr-card p-4 space-y-3 bg-[var(--bg-subtle)]">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider">{col.label}</h2>
                <StatusBadge tone={col.tone}>{items.length}</StatusBadge>
              </div>
              {items.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] py-4 text-center">No items in this stage.</p>
              ) : (
                items.map((r) => (
                  <div key={r.id} className="uvmr-card p-3.5 space-y-2 bg-[var(--bg-card)]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono-telemetry font-bold text-[var(--accent-crimson)]">{r.reportCode}</span>
                      <span className="text-[0.68rem] text-[var(--text-muted)]">{r.updatedAt}</span>
                    </div>
                    <p className="text-xs font-bold text-[var(--text-primary)]">{r.title}</p>
                    <div className="flex justify-between items-center pt-1">
                      <span className="text-[0.68rem] text-[var(--text-muted)] inline-flex items-center gap-1">
                        {r.status === 'published' ? <CheckCircle2 className="w-3 h-3 text-[var(--accent-emerald)]" /> : <Clock className="w-3 h-3 text-[var(--accent-amber)]" />}
                        {r.status.replace('_', ' ')}
                      </span>
                      <Link to={`/publisher/reports/${r.id}/edit`} className="text-xs font-semibold text-[var(--text-secondary)] hover:underline">
                        Open Editor
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ======================== 6. PRICING & LICENCE MANAGEMENT ======================== */
export const PublisherPricingPage: React.FC = () => {
  const { state, saveReport } = usePlatform();
  const { pushToast } = useToast();
  const pub = useActivePublisher();
  const reports = state.reports.filter((r) => r.publisherId === pub.id);

  const updatePrice = (rep: Report, tier: 'single' | 'multi' | 'enterprise', val: number) => {
    saveReport({ ...rep, pricing: { ...rep.pricing, [tier]: val } });
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Pricing & Licence Management | UVMR" description="Manage multi-tier licensing prices." />
      <div>
        <h1 className="text-2xl font-display font-bold">Pricing &amp; Licence Management</h1>
        <p className="text-xs text-[var(--text-muted)]">
          USD base prices auto-convert across EUR, GBP &amp; INR. Net payout reflects your {pub.commissionRate}% agreement rate.
        </p>
      </div>

      <div className="uvmr-table-region">
        <table className="uvmr-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Report</th>
              <th>Single User ($)</th>
              <th>Multi-User ($)</th>
              <th>Enterprise ($)</th>
              <th>Est. Net (Multi)</th>
              <th className="!text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => {
              const netMulti = Math.round(r.pricing.multi * (1 - pub.commissionRate / 100));
              return (
                <tr key={r.id}>
                  <td className="font-mono-telemetry font-bold">{r.reportCode}</td>
                  <th className="max-w-xs truncate font-semibold text-[var(--text-primary)]">{r.title}</th>
                  <td>
                    <input
                      type="number"
                      defaultValue={r.pricing.single}
                      onBlur={(e) => updatePrice(r, 'single', Number(e.target.value))}
                      className="uvmr-input !min-h-[34px] !w-24 text-xs font-mono-telemetry"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      defaultValue={r.pricing.multi}
                      onBlur={(e) => updatePrice(r, 'multi', Number(e.target.value))}
                      className="uvmr-input !min-h-[34px] !w-24 text-xs font-mono-telemetry"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      defaultValue={r.pricing.enterprise}
                      onBlur={(e) => updatePrice(r, 'enterprise', Number(e.target.value))}
                      className="uvmr-input !min-h-[34px] !w-24 text-xs font-mono-telemetry"
                    />
                  </td>
                  <td className="font-mono-telemetry font-bold text-[var(--accent-emerald)]">
                    ${netMulti.toLocaleString()}
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() => pushToast({ title: 'Pricing Synced', description: `${r.reportCode} pricing live.` })}
                      className="px-3 py-1 rounded-lg bg-[var(--bg-subtle)] text-xs font-semibold hover:bg-[var(--accent-crimson)] hover:text-white"
                    >
                      Sync
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ======================== 7. SALES ANALYTICS ======================== */
export const PublisherAnalyticsPage: React.FC = () => {
  const pub = useActivePublisher();
  return (
    <div className="space-y-6">
      <SeoHead title="Sales Analytics | Publisher Portal" description="Sales velocity and tier breakdown." />
      <h1 className="text-2xl font-display font-bold">{pub.name} â€” Sales Analytics (Phase 1 Mock)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="uvmr-card p-6 space-y-4">
          <h2 className="text-base font-display font-bold">License Tier Revenue Mix</h2>
          <DonutBreakdownChart
            centerLabel="Gross Mix"
            centerValue="$74.2k"
            slices={[
              { label: 'Corporate Enterprise', value: 46, displayValue: '46%', color: 'var(--accent-crimson)' },
              { label: 'Multi-User (5 Seats)', value: 36, displayValue: '36%', color: 'var(--accent-cyan)' },
              { label: 'Single User License', value: 18, displayValue: '18%', color: 'var(--accent-emerald)' },
            ]}
          />
        </div>

        <div className="uvmr-card p-6 space-y-4">
          <h2 className="text-base font-display font-bold">Buyer Demand by Geography</h2>
          <HorizontalBarChart
            items={[
              { label: 'North America', value: 38, displayValue: '38% ($28.2k)' },
              { label: 'Europe (DACH / UK)', value: 31, displayValue: '31% ($23.0k)' },
              { label: 'Asia-Pacific & India', value: 22, displayValue: '22% ($16.3k)' },
              { label: 'Middle East & LATAM', value: 9, displayValue: '9% ($6.7k)' },
            ]}
          />
        </div>
      </div>
    </div>
  );
};

/* ======================== 8. REVENUE & COMMISSION ======================== */
export const PublisherRevenuePage: React.FC = () => {
  const { state } = usePlatform();
  const pub = useActivePublisher();
  const settlements = state.settlements.filter((s) => s.publisherId === pub.id);
  const pubOrders = state.orders.filter((o) => o.publisherId === pub.id);

  return (
    <div className="space-y-6">
      <SeoHead title="Revenue & Commission Dashboard | UVMR" description="Commission ledger and payout settlements." />
      <h1 className="text-2xl font-display font-bold">Revenue, Commissions &amp; Payouts</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          label="Gross Marketplace Sales"
          value={formatCurrencyFromUsd(pubOrders.reduce((s, o) => s + o.amountUsd, 0), 'USD')}
          icon={<DollarSign className="w-5 h-5" />}
          accent="cyan"
        />
        <KpiCard
          label={`UVMR Commission (${pub.commissionRate}%)`}
          value={formatCurrencyFromUsd(pubOrders.reduce((s, o) => s + o.commissionUsd, 0), 'USD')}
          icon={<Tag className="w-5 h-5" />}
          accent="amber"
        />
        <KpiCard
          label="Net Publisher Payout"
          value={formatCurrencyFromUsd(pubOrders.reduce((s, o) => s + o.publisherNetUsd, 0), 'USD')}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accent="emerald"
        />
      </div>

      <div className="uvmr-card p-6 space-y-3">
        <h2 className="text-base font-display font-bold">Settlement Ledger</h2>
        <div className="uvmr-table-region">
          <table className="uvmr-table">
            <thead>
              <tr>
                <th>Settlement #</th>
                <th>Period</th>
                <th>Orders</th>
                <th>Gross</th>
                <th>Commission</th>
                <th>Net Payout</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {settlements.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-xs text-[var(--text-muted)] py-6">
                    No monthly settlement cycles finalized yet for this partner.
                  </td>
                </tr>
              ) : (
                settlements.map((s) => (
                  <tr key={s.id}>
                    <td className="font-mono-telemetry font-bold">{s.settlementNumber}</td>
                    <td>{s.period}</td>
                    <td>{s.ordersCount}</td>
                    <td className="font-mono-telemetry">${s.grossSalesUsd.toLocaleString()}</td>
                    <td className="font-mono-telemetry text-[var(--accent-amber)]">${s.commissionUsd.toLocaleString()}</td>
                    <td className="font-mono-telemetry font-bold text-[var(--accent-emerald)]">${s.netPayableUsd.toLocaleString()}</td>
                    <td>
                      <StatusBadge tone={s.status === 'Settled' ? 'emerald' : 'cyan'}>{s.status}</StatusBadge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ======================== 9. CUSTOMER ENQUIRIES ======================== */
export const PublisherEnquiriesPage: React.FC = () => {
  const { state, updateLeadStatus } = usePlatform();
  const { pushToast } = useToast();
  const pub = useActivePublisher();
  const enquiries = state.leads.filter((l) => l.publisherId === pub.id);
  const [selected, setSelected] = useState<LeadEnquiry | null>(null);

  return (
    <div className="space-y-6">
      <SeoHead title="Customer Enquiries | Publisher Portal" description="Respond to qualified buyer sample requests." />
      <div>
        <h1 className="text-2xl font-display font-bold">Customer Enquiries</h1>
        <p className="text-xs text-[var(--text-muted)]">
          Qualified corporate sample and scope requests routed via UVMR Procurement Firewall.
        </p>
      </div>

      <div className="uvmr-table-region">
        <table className="uvmr-table">
          <thead>
            <tr>
              <th>Ref</th>
              <th>Type</th>
              <th>Report</th>
              <th>Organization</th>
              <th>Status</th>
              <th className="!text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {enquiries.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center text-xs py-6 text-[var(--text-muted)]">
                  No enquiries routed to this publisher yet.
                </td>
              </tr>
            ) : (
              enquiries.map((l) => (
                <tr key={l.id}>
                  <td className="font-mono-telemetry font-bold">#{l.serialNo}</td>
                  <td><StatusBadge tone="neutral">{l.type}</StatusBadge></td>
                  <td className="max-w-xs truncate font-medium text-[var(--text-primary)]">{l.reportTitle || 'General'}</td>
                  <td>{l.company} ({l.country})</td>
                  <td>
                    <select
                      value={l.status}
                      onChange={(e) => {
                        updateLeadStatus(l.id, e.target.value as LeadEnquiry['status']);
                        pushToast({ title: 'Enquiry Updated', description: `Lead #${l.serialNo} marked ${e.target.value}.` });
                      }}
                      className="uvmr-select !w-auto !min-h-[32px] !py-1 text-xs"
                    >
                      <option>New</option>
                      <option>Contacted</option>
                      <option>Qualified</option>
                      <option>Converted</option>
                    </select>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(l)}
                      className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ModalDialog open={Boolean(selected)} onClose={() => setSelected(null)} title={`Enquiry #${selected?.serialNo || ''}`}>
        {selected && (
          <div className="space-y-3 text-xs sm:text-sm">
            <p><strong>Organization:</strong> {selected.company} ({selected.country})</p>
            <p><strong>Designation:</strong> {selected.designation}</p>
            <p><strong>Target Report:</strong> {selected.reportTitle}</p>
            <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
              <strong className="block text-xs text-[var(--text-muted)] mb-1">Buyer Scope Notes:</strong>
              {selected.message}
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};

/* ======================== 10. PUBLISHER USERS & ROLES ======================== */
export const PublisherTeamPage: React.FC = () => {
  const { savePublisher } = usePlatform();
  const { pushToast } = useToast();
  const pub = useActivePublisher();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<PublisherTeamMember['role']>('Catalog Manager');

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const member: PublisherTeamMember = {
      id: `tm-${Date.now()}`,
      name,
      email,
      role,
      status: 'Invited',
      lastActive: new Date().toISOString().slice(0, 10),
    };
    savePublisher({ ...pub, teamMembers: [...pub.teamMembers, member] });
    pushToast({ title: 'Team Member Invited', description: `${name} added as ${role}.` });
    setInviteOpen(false);
    setName('');
    setEmail('');
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Publisher Users & Roles | UVMR" description="Manage publisher team seats." />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Publisher Users &amp; Roles</h1>
        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Invite Team Member
        </button>
      </div>

      <div className="uvmr-table-region">
        <table className="uvmr-table">
          <thead>
            <tr>
              <th>Member</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last Active</th>
            </tr>
          </thead>
          <tbody>
            {pub.teamMembers.map((tm) => (
              <tr key={tm.id}>
                <th className="font-semibold text-[var(--text-primary)]">{tm.name}</th>
                <td>{tm.email}</td>
                <td><StatusBadge tone="neutral">{tm.role}</StatusBadge></td>
                <td><StatusBadge tone={tm.status === 'Active' ? 'emerald' : 'amber'}>{tm.status}</StatusBadge></td>
                <td className="font-mono-telemetry text-xs">{tm.lastActive}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalDialog open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite Publisher Team Member">
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Full Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="uvmr-input" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Corporate Email *</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="uvmr-input" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Portal Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value as PublisherTeamMember['role'])} className="uvmr-select">
              <option>Publisher Admin</option>
              <option>Catalog Manager</option>
              <option>Senior Analyst</option>
              <option>Finance Viewer</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setInviteOpen(false)} className="px-4 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">
              Send Invite
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};

/* ======================== 11. CONTRACT & AGREEMENT SECTION ======================== */
export const PublisherContractsPage: React.FC = () => {
  const pub = useActivePublisher();
  const { pushToast } = useToast();

  return (
    <div className="space-y-6">
      <SeoHead title="Contracts & Agreements | Publisher Portal" description="Authorized reseller schedule and terms." />
      <h1 className="text-2xl font-display font-bold">Contract &amp; Authorized Reseller Agreement</h1>

      <div className="uvmr-card p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
          <div>
            <span className="text-xs font-mono-telemetry font-bold text-[var(--accent-crimson)]">{pub.contractNumber}</span>
            <h2 className="text-lg font-display font-bold mt-0.5">{pub.legalName} â€” Marketplace Reseller Schedule</h2>
          </div>
          <StatusBadge tone={pub.agreementStatus === 'active' ? 'emerald' : 'amber'}>
            {pub.agreementStatus.replace('_', ' ').toUpperCase()}
          </StatusBadge>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)]">
            <dt className="text-[var(--text-muted)]">Effective Term</dt>
            <dd className="font-mono-telemetry font-bold mt-1">{formatDateShort(pub.contractStart)} â€“ {formatDateShort(pub.contractEnd)}</dd>
          </div>
          <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)]">
            <dt className="text-[var(--text-muted)]">Platform Commission</dt>
            <dd className="font-mono-telemetry font-bold mt-1">{pub.commissionRate}% Standard Tier</dd>
          </div>
          <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)]">
            <dt className="text-[var(--text-muted)]">Tax &amp; Compliance</dt>
            <dd className="font-bold mt-1 text-[var(--accent-emerald)]">{pub.taxIdStatus}</dd>
          </div>
          <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)]">
            <dt className="text-[var(--text-muted)]">Settlement Rail</dt>
            <dd className="font-semibold mt-1">{pub.payoutMethod}</dd>
          </div>
        </dl>

        <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] space-y-1.5">
          <p><strong>Key Reseller Covenants:</strong></p>
          <p>&bull; Non-exclusive global B2B distribution rights with UVMR Institutional Procurement Firewall protection.</p>
          <p>&bull; Monthly net payouts remitted within 15 days of period close.</p>
          <p>&bull; Original unmodified publisher deliverables supplied in PDF, Excel, and PPTX formats.</p>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => pushToast({ title: 'Agreement Copy Prepared', description: `${pub.contractNumber}.pdf generated (Mock).` })}
            className="px-4 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-subtle)]"
          >
            Download Executed Schedule PDF
          </button>
        </div>
      </div>
    </div>
  );
};

/* ======================== 12. NOTIFICATIONS ======================== */
export const PublisherNotificationsPage: React.FC = () => {
  const { state, markNotificationRead, markAllNotificationsRead } = usePlatform();
  const notifs = state.notifications.filter((n) => n.portal === 'publisher');

  return (
    <div className="space-y-6">
      <SeoHead title="Notifications | Publisher Portal" description="Partner activity alerts." />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Notifications</h1>
        <button
          type="button"
          onClick={() => markAllNotificationsRead('publisher')}
          className="text-xs font-semibold text-[var(--text-secondary)] hover:underline"
        >
          Mark All Read
        </button>
      </div>

      <div className="space-y-3">
        {notifs.map((n) => (
          <div
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={cn(
              'uvmr-card p-4 flex items-center justify-between gap-4 cursor-pointer',
              !n.read && 'border-l-4 border-l-[var(--accent-crimson)]'
            )}
          >
            <div>
              <div className="flex items-center gap-2">
                <StatusBadge tone="neutral">{n.category}</StatusBadge>
                <span className="text-xs text-[var(--text-muted)]">{n.createdAt}</span>
              </div>
              <h2 className="text-sm font-bold mt-1">{n.title}</h2>
              <p className="text-xs text-[var(--text-secondary)]">{n.message}</p>
            </div>
            {!n.read && <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent-crimson)] shrink-0" />}
          </div>
        ))}
      </div>
    </div>
  );
};

/* ======================== 13. ACCOUNT SETTINGS ======================== */
export const PublisherSettingsPage: React.FC = () => {
  const { savePublisher } = usePlatform();
  const { pushToast } = useToast();
  const pub = useActivePublisher();
  const [payoutMethod, setPayoutMethod] = useState(pub.payoutMethod);

  return (
    <div className="space-y-6">
      <SeoHead title="Account Settings | Publisher Portal" description="Payout and theme settings." />
      <h1 className="text-2xl font-display font-bold">Publisher Account Settings</h1>

      <div className="uvmr-card p-6 space-y-4">
        <h2 className="text-sm font-display font-bold">Portal Appearance</h2>
        <ThemeSelectorTriState />
      </div>

      <div className="uvmr-card p-6 space-y-4">
        <h2 className="text-sm font-display font-bold">Payout &amp; Remittance Banking Rail</h2>
        <div className="max-w-lg space-y-3">
          <input value={payoutMethod} onChange={(e) => setPayoutMethod(e.target.value)} className="uvmr-input" />
          <button
            type="button"
            onClick={() => {
              savePublisher({ ...pub, payoutMethod });
              pushToast({ title: 'Payout Settings Updated', description: 'Remittance configuration saved.' });
            }}
            className="px-5 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold"
          >
            Save Payout Configuration
          </button>
        </div>
      </div>
    </div>
  );
};
