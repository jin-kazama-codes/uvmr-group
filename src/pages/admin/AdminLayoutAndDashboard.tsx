import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BookOpen,
  Building2,
  ClipboardList,
  CreditCard,
  Database,
  DollarSign,
  FileCheck2,
  FilePlus2,
  FileSignature,
  FileText,
  FlaskConical,
  FolderKanban,
  Globe,
  KeyRound,
  Layers,
  LayoutDashboard,
  Lightbulb,
  Percent,
  Plus,
  Settings,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import { cn, formatCurrencyFromUsd } from '../../utils/format';
import { PortalShell, type PortalNavGroup } from '../../components/layout/PortalShell';
import { KpiCard, StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import {
  DonutBreakdownChart,
  DualSeriesChart,
  HorizontalBarChart,
} from '../../components/charts/EditorialCharts';
import { SeoHead } from '../../components/seo/SeoHead';
import { AuroraText, HyperText } from '../../components/magic/TextAnimations';
import { BorderBeam, MagicCard, ShimmerButton } from '../../components/magic/MagicSurfaces';

export const AdminLayout: React.FC = () => {
  const { state } = usePlatform();
  const newLeads = state.leads.filter((l) => l.status === 'New').length;
  const pendingPubs = state.publishers.filter((p) => p.verificationStatus !== 'verified').length;

  const navGroups: PortalNavGroup[] = [
    {
      group: 'Executive',
      items: [
        { to: '/admin', end: true, label: 'Executive Dashboard', icon: LayoutDashboard },
        { to: '/admin/analytics', label: 'Analytics & Reporting', icon: BarChart3 },
      ],
    },
    {
      group: 'Marketplace & Studio',
      items: [
        { to: '/admin/reports', end: true, label: 'Reports Management', icon: FileText, badge: state.reports.length },
        { to: '/admin/reports/new', label: 'Add New Report', icon: FilePlus2 },
        { to: '/admin/publishers', end: true, label: 'Publishers', icon: Building2 },
        { to: '/admin/publishers/onboarding', label: 'Onboarding & Vetting', icon: UserCheck, badge: pendingPubs || undefined },
        { to: '/admin/publishers/agreements', label: 'Publisher Agreements', icon: FileSignature },
        { to: '/admin/studio', end: true, label: 'Research Studio Mgmt', icon: FlaskConical },
        { to: '/admin/studio/projects', label: 'Studio Projects', icon: FolderKanban },
      ],
    },
    {
      group: 'Commercial CRM & Finance',
      items: [
        { to: '/admin/leads', label: 'Leads & Enquiries', icon: ClipboardList, badge: newLeads || undefined },
        { to: '/admin/accounts', label: 'Accounts & Contacts', icon: Users },
        { to: '/admin/pipeline', label: 'Sales Pipeline', icon: TrendingUp },
        { to: '/admin/orders', label: 'Orders & Transactions', icon: CreditCard },
        { to: '/admin/licensing', label: 'Licensing Management', icon: KeyRound },
        { to: '/admin/commissions', label: 'Commissions', icon: Percent },
        { to: '/admin/settlements', label: 'Settlements & Payouts', icon: Wallet },
      ],
    },
    {
      group: 'CMS, SEO & Governance',
      items: [
        { to: '/admin/insights', label: 'Insights Management', icon: Lightbulb },
        { to: '/admin/blogs', label: 'Blog Management', icon: BookOpen },
        { to: '/admin/industries', label: 'Industry Management', icon: Layers },
        { to: '/admin/datasets', label: 'Dataset Catalogue', icon: Database },
        { to: '/admin/seo', label: 'SEO & Sitemap Manager', icon: Globe },
        { to: '/admin/users', label: 'Users & Roles', icon: ShieldCheck },
        { to: '/admin/settings', label: 'Platform Settings', icon: Settings },
        { to: '/admin/audit-log', label: 'Audit Log', icon: Activity },
      ],
    },
  ];

  return (
    <PortalShell
      subtitle="ADMIN EXECUTIVE CRM"
      portalKey="admin"
      navGroups={navGroups}
      headerExtra={
        <div className="flex items-center gap-2">
          <StatusBadge tone="crimson">Control Plane</StatusBadge>
          <span className="hidden sm:inline text-xs text-[var(--text-muted)]">
            {state.reports.filter((r) => r.status === 'published').length} Live Reports &bull; 15 Sectors
          </span>
        </div>
      }
    >
      <Outlet />
    </PortalShell>
  );
};

/* ======================== 1. EXECUTIVE DASHBOARD ======================== */
export const AdminDashboardPage: React.FC = () => {
  const { state } = usePlatform();

  const publishedReports = state.reports.filter((r) => r.status === 'published');
  const gmvUsd = state.orders.reduce((s, o) => s + o.amountUsd, 0);
  const netCommissionPlusStudio = state.orders.reduce(
    (s, o) => s + (o.publisherId === 'pub-uvmr-studio' ? o.amountUsd : o.commissionUsd),
    0
  );
  const pipelineValue = state.opportunities
    .filter((o) => o.stage !== 'Closed Lost')
    .reduce((s, o) => s + o.estimatedValueUsd, 0);

  const monthlyRevenueData = [
    { label: 'Jul', primary: 26400, secondary: 11200 },
    { label: 'Aug', primary: 31800, secondary: 14600 },
    { label: 'Sep', primary: 29500, secondary: 13200 },
    { label: 'Oct', primary: 38200, secondary: 17900 },
    { label: 'Nov', primary: Math.max(33100, gmvUsd), secondary: Math.max(15400, netCommissionPlusStudio) },
  ];

  const publisherPerf = state.publishers
    .filter((p) => p.verificationStatus === 'verified')
    .map((p) => {
      const pubSales = state.orders
        .filter((o) => o.publisherId === p.id)
        .reduce((s, o) => s + o.amountUsd, 0);
      const count = state.reports.filter((r) => r.publisherId === p.id).length;
      return {
        label: p.name,
        value: pubSales + count * 1200,
        displayValue: `$${(pubSales + count * 1200).toLocaleString()} (${count} dossiers)`,
        color: p.accentHex,
      };
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const industryPerf = state.industries
    .map((ind) => {
      const cnt = state.reports.filter((r) => r.industryId === ind.id).length;
      return {
        label: ind.name,
        value: cnt * 10 + ind.baselineReportsCount / 40,
        displayValue: `${cnt} Live / ${ind.baselineReportsCount}+ Index`,
      };
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const funnelItems = [
    { label: '1. Marketplace Catalogue Views (Mock)', value: 18400, displayValue: '18,400', color: 'var(--accent-cyan)' },
    { label: '2. Sample & Brochure Leads', value: state.leads.length * 140, displayValue: `${state.leads.length} Active`, color: '#3b82f6' },
    { label: '3. Qualified Sales Opportunities', value: state.opportunities.length * 120, displayValue: `$${pipelineValue.toLocaleString()}`, color: 'var(--accent-amber)' },
    { label: '4. Closed License Orders', value: state.orders.length * 95, displayValue: `${state.orders.length} Orders`, color: 'var(--accent-emerald)' },
  ];

  return (
    <div className="space-y-6">
      <SeoHead title="Admin Executive Dashboard | UVMR Group CMS" description="Marketplace and Studio executive control plane." />

      {/* Liquid Glass Header Banner + Quick Actions */}
      <div className="uvmr-liquid-glass-strong rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <StatusBadge tone="emerald">
            <HyperText text="EXECUTIVE TELEMETRY // LIQUID GLASS CRM" className="text-[0.68rem]" />
          </StatusBadge>
          <h1 className="mt-2 text-2xl sm:text-3xl font-display font-bold">
            UVMR Group <AuroraText>Executive Control Plane</AuroraText>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Unified marketplace GMV, publisher vetting, UVMR Research Studio output, and CRM pipeline.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <ShimmerButton to="/admin/reports/new" variant="crimson" className="!min-h-[40px]">
            <Plus className="w-4 h-4" /> Add Report
          </ShimmerButton>
          <Link
            to="/studio/projects/new"
            className="px-4 py-2 rounded-xl uvmr-liquid-glass text-xs font-semibold hover:border-[var(--accent-amber)] inline-flex items-center gap-1.5"
          >
            <FlaskConical className="w-4 h-4 text-[var(--accent-amber)]" /> Launch Studio Project
          </Link>
          <Link
            to="/admin/seo"
            className="px-4 py-2 rounded-xl uvmr-liquid-glass text-xs font-semibold hover:border-[var(--accent-emerald)] inline-flex items-center gap-1.5"
          >
            <Globe className="w-4 h-4 text-[var(--text-secondary)]" /> Sitemap Manager
          </Link>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard
          label="Published Reports"
          value={publishedReports.length}
          delta={`${state.reports.length} total`}
          icon={<FileText className="w-5 h-5" />}
          accent="crimson"
        />
        <KpiCard
          label="Orders GMV (Live)"
          value={formatCurrencyFromUsd(gmvUsd, 'USD')}
          delta="+16.8% MoM"
          icon={<DollarSign className="w-5 h-5" />}
          accent="emerald"
        />
        <KpiCard
          label="Open CRM Leads"
          value={state.leads.length}
          delta={`${state.leads.filter((l) => l.status === 'New').length} new`}
          icon={<ClipboardList className="w-5 h-5" />}
          accent="cyan"
        />
        <KpiCard
          label="Pipeline Value"
          value={`$${(pipelineValue / 1000).toFixed(1)}k`}
          delta={`${state.opportunities.length} deals`}
          icon={<TrendingUp className="w-5 h-5" />}
          accent="amber"
        />
        <KpiCard
          label="Active Publishers"
          value={state.publishers.filter((p) => p.verificationStatus === 'verified').length}
          delta={`${state.publishers.filter((p) => p.verificationStatus !== 'verified').length} vetting`}
          icon={<Building2 className="w-5 h-5" />}
          accent="navy"
        />
        <KpiCard
          label="Studio Projects"
          value={state.studioProjects.length}
          delta="15 Sectors Active"
          icon={<FlaskConical className="w-5 h-5" />}
          accent="emerald"
        />
      </div>

      {/* Quick Action Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { to: '/admin/reports/new', label: 'Ingest Report', sub: '6-Phase Form', icon: FilePlus2 },
          { to: '/admin/leads', label: 'CRM Leads', sub: `${state.leads.length} Enquiries`, icon: ClipboardList },
          { to: '/admin/publishers/onboarding', label: 'Verify Partner', sub: '4-Stage Audit', icon: UserCheck },
          { to: '/admin/settlements', label: 'Payouts', sub: 'Remittance', icon: Wallet },
          { to: '/admin/insights', label: 'Publish Insight', sub: `${state.insights.length} Briefs`, icon: Lightbulb },
          { to: '/admin/seo', label: 'SEO & Sitemaps', sub: '6 XML Files', icon: Globe },
        ].map((qa) => {
          const Icon = qa.icon;
          return (
            <MagicCard key={qa.to} liquidGlass className="p-0">
              <Link to={qa.to} className="p-4 flex items-center gap-3 h-full">
                <div className="w-9 h-9 rounded-xl bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{qa.label}</p>
                  <p className="text-[0.68rem] text-[var(--text-muted)] truncate">{qa.sub}</p>
                </div>
              </Link>
            </MagicCard>
          );
        })}
      </div>

      {/* Charts Row 1: Liquid Glass + BorderBeam Revenue + Lead Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <BorderBeam className="h-full">
            <div className="uvmr-liquid-glass rounded-2xl p-6 space-y-4 h-full">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-display font-bold">Marketplace GMV &amp; Net UVMR Revenue</h2>
                  <p className="text-xs text-[var(--text-muted)]">Monthly license revenue + commission / Studio split (Mock)</p>
                </div>
                <Link to="/admin/analytics" className="text-xs font-semibold text-[var(--accent-emerald)] hover:underline">
                  Deep BI &rarr;
                </Link>
              </div>
              <DualSeriesChart data={monthlyRevenueData} primaryLabel="Gross License Sales" secondaryLabel="UVMR Net Margin" />
            </div>
          </BorderBeam>
        </div>

        <MagicCard liquidGlass className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-bold">Lead Conversion Funnel</h2>
            <Link to="/admin/pipeline" className="text-xs font-semibold text-[var(--accent-amber)] hover:underline">
              Pipeline &rarr;
            </Link>
          </div>
          <HorizontalBarChart items={funnelItems} />
        </MagicCard>
      </div>

      {/* Charts Row 2: Publisher Performance + Industry Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MagicCard liquidGlass className="p-6 space-y-4">
          <h2 className="text-base font-display font-bold">Publisher &amp; Studio Performance</h2>
          <HorizontalBarChart items={publisherPerf} />
        </MagicCard>

        <MagicCard liquidGlass className="p-6 space-y-4">
          <h2 className="text-base font-display font-bold">Top Performing Industry Verticals</h2>
          <HorizontalBarChart items={industryPerf} />
        </MagicCard>
      </div>

      {/* Activity Feeds Row 3: Recent Orders, Recent Leads, Studio Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="uvmr-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-bold">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs text-[var(--text-secondary)] hover:underline">All Orders</Link>
          </div>
          <div className="space-y-2.5">
            {state.orders.slice(0, 4).map((o) => (
              <div key={o.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] text-xs flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold truncate">{o.company}</p>
                  <p className="text-[0.68rem] text-[var(--text-muted)] truncate">{o.reportCode} &bull; {o.licenseTier}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono-telemetry font-bold text-[var(--accent-emerald)] block">{o.displayAmount}</span>
                  <span className="text-[0.65rem] text-[var(--text-muted)]">{o.paymentStatus}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Leads */}
        <div className="uvmr-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-bold">Recent Leads &amp; Enquiries</h2>
            <Link to="/admin/leads" className="text-xs text-[var(--accent-crimson)] hover:underline">CRM Queue</Link>
          </div>
          <div className="space-y-2.5">
            {state.leads.slice(0, 4).map((l) => (
              <div key={l.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] text-xs flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold truncate">{l.company}</p>
                  <p className="text-[0.68rem] text-[var(--text-muted)] truncate">{l.fullName} &bull; {l.type}</p>
                </div>
                <StatusBadge tone={l.status === 'New' ? 'crimson' : 'cyan'}>{l.status}</StatusBadge>
              </div>
            ))}
          </div>
        </div>

        {/* Studio Project Progress */}
        <div className="uvmr-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-bold">Research Studio Progress</h2>
            <Link to="/studio" className="text-xs text-[var(--accent-amber)] hover:underline">Open Studio</Link>
          </div>
          <div className="space-y-3">
            {state.studioProjects.map((p) => {
              const stageMap: Record<string, number> = {
                brief: 15,
                sources: 28,
                analysis: 42,
                market_model: 55,
                draft_report: 70,
                analyst_review: 82,
                editorial_approval: 92,
                publish: 100,
              };
              const pct = stageMap[p.stage] ?? 50;
              return (
                <Link key={p.id} to={`/studio/projects/${p.id}`} className="block p-3 rounded-xl bg-[var(--bg-subtle)] space-y-1.5 hover:border hover:border-[var(--border-strong)]">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold truncate pr-2">{p.projectCode}</span>
                    <span className="font-mono-telemetry text-[var(--accent-emerald)]">{pct}%</span>
                  </div>
                  <p className="text-[0.7rem] text-[var(--text-muted)] truncate">{p.title}</p>
                  <div className="h-1.5 rounded-full bg-[var(--bg-card)] overflow-hidden">
                    <div className="h-full bg-[var(--accent-crimson)] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ======================== 24. ANALYTICS & REPORTING ======================== */
export const AdminAnalyticsPage: React.FC = () => {
  const { state } = usePlatform();
  const { pushToast } = useToast();

  const studioCount = state.reports.filter((r) => r.ownership === 'uvmr_original').length;
  const thirdPartyCount = state.reports.filter((r) => r.ownership === 'third_party').length;

  const exportCsv = () => {
    const csv = ['ReportCode,Title,Ownership,BaseValue,ForecastValue,SinglePriceUSD']
      .concat(
        state.reports.map(
          (r) => `"${r.reportCode}","${r.title.replace(/"/g, '""')}","${r.ownership}","${r.baseYearValue}","${r.forecastValue}",${r.pricing.single}`
        )
      )
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'uvmr-platform-analytics.csv';
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: 'Analytics CSV Exported', description: 'Downloaded uvmr-platform-analytics.csv' });
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Analytics & BI Reporting | UVMR Admin" description="Platform revenue attribution and catalog demand." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold">Platform Analytics &amp; BI Reporting</h1>
          <p className="text-xs text-[var(--text-muted)]">Revenue attribution, search telemetry, and regional demand benchmarks.</p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold"
        >
          Export Catalog CSV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="uvmr-card p-6 space-y-4">
          <h2 className="text-base font-display font-bold">Catalog Ownership Split</h2>
          <DonutBreakdownChart
            centerLabel="Catalog"
            centerValue={`${state.reports.length} Total`}
            slices={[
              { label: '3rd-Party Vetted Publishers', value: thirdPartyCount, displayValue: `${thirdPartyCount} Reports`, color: 'var(--accent-cyan)' },
              { label: 'UVMR Research Studio Original', value: studioCount, displayValue: `${studioCount} Reports`, color: 'var(--accent-crimson)' },
            ]}
          />
        </div>

        <div className="uvmr-card p-6 space-y-4">
          <h2 className="text-base font-display font-bold">Top Search Terms (Phase 1 Mock Telemetry)</h2>
          <HorizontalBarChart
            items={[
              { label: 'India Logistics Market', value: 1420, displayValue: '1,420 searches' },
              { label: 'Printed Circuit Board / Substrate', value: 1180, displayValue: '1,180 searches' },
              { label: 'Sovereign Enterprise GenAI', value: 990, displayValue: '990 searches' },
              { label: 'BESS Grid Battery Storage', value: 840, displayValue: '840 searches' },
              { label: 'ADC Biopharma CDMO', value: 620, displayValue: '620 searches' },
            ]}
          />
        </div>
      </div>
    </div>
  );
};
