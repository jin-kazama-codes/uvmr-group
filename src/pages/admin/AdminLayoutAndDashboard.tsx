import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Building2,
  ClipboardList,
  Database,
  DollarSign,
  FileCheck2,
  FilePlus2,
  FileText,
  Globe,
  KeyRound,
  Layers,
  LayoutDashboard,
  Lightbulb,
  Plus,
  Settings,
  ShieldCheck,
  ShoppingBag,
  UserCheck,
  UserPen,
  Users,
  FileStack,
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
import { AuroraText } from '../../components/magic/TextAnimations';
import { BorderBeam, MagicCard, ShimmerButton } from '../../components/magic/MagicSurfaces';

export const AdminLayout: React.FC = () => {
  const { state } = usePlatform();
  const newLeads = state.leads.filter((l) => l.status === 'New').length;
  const completeOrdersCount = state.orders.filter((o) => o.paymentStatus === 'Paid').length;
  const incompleteOrdersCount = state.orders.filter((o) => o.paymentStatus !== 'Paid').length;

  const navGroups: PortalNavGroup[] = [
    {
      group: 'Dashboard',
      items: [
        { to: '/admin', end: true, label: 'Executive Dashboard', icon: LayoutDashboard },
      ],
    },
    {
      group: 'CMS',
      items: [
        { to: '/admin/static-pages', label: 'Static Pages', icon: FileStack },
        { to: '/admin/reports', end: true, label: 'Reports Management', icon: FileText, badge: state.reports.length },
        { to: '/admin/reports/new', label: 'Add New Report', icon: FilePlus2 },
        { to: '/admin/publishers', end: true, label: 'Publishers', icon: Building2 },
        { to: '/admin/insights', label: 'Insights Management', icon: Lightbulb },
        { to: '/admin/blogs', label: 'Blog Management', icon: BookOpen },
        { to: '/admin/industries', label: 'Industry Management', icon: Layers },
        { to: '/admin/datasets', label: 'Dataset Catalogue', icon: Database },
        { to: '/admin/seo', label: 'SEO & Sitemap Manager', icon: Globe },
        { to: '/admin/users', label: 'Users & Roles', icon: ShieldCheck },
        { to: '/admin/authors', label: 'Author Profiles', icon: UserPen },
        { to: '/admin/settings', label: 'Platform Settings', icon: Settings },
        { to: '/admin/audit-log', label: 'Audit Log', icon: Activity },
      ],
    },
    {
      group: 'CRM',
      items: [
        { to: '/admin/leads', label: 'Leads & Enquiries', icon: ClipboardList, badge: newLeads || undefined },
        { to: '/admin/licensing', label: 'Licensing Management', icon: KeyRound },
        { to: '/admin/accounts', label: 'Accounts & Contacts', icon: Users },
        {
          to: '/admin/orders',
          end: true,
          label: 'Orders',
          icon: ShoppingBag,
          badge: state.orders.length,
          children: [
            { to: '/admin/orders/complete', label: 'Complete Orders', badge: completeOrdersCount },
            { to: '/admin/orders/incomplete', label: 'Incomplete Orders', badge: incompleteOrdersCount },
          ],
        },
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
  const completeOrders = state.orders.filter((o) => o.paymentStatus === 'Paid');
  const incompleteOrders = state.orders.filter((o) => o.paymentStatus !== 'Paid');
  const gmvUsd = state.orders.reduce((s, o) => s + o.amountUsd, 0);
  const completeRevenueUsd = completeOrders.reduce((s, o) => s + o.amountUsd, 0);

  const monthlyRevenueData = [
    { label: 'Jul', primary: 26400, secondary: 22100 },
    { label: 'Aug', primary: 31800, secondary: 26400 },
    { label: 'Sep', primary: 29500, secondary: 24800 },
    { label: 'Oct', primary: 38200, secondary: 32900 },
    { label: 'Nov', primary: Math.max(33100, gmvUsd), secondary: Math.max(24500, completeRevenueUsd) },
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
        displayValue: `$${(pubSales + count * 1200).toLocaleString()} (${count} reports)`,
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
    { label: '1. Published CMS Reports', value: publishedReports.length * 100, displayValue: `${publishedReports.length} Reports`, color: 'var(--accent-cyan)' },
    { label: '2. CRM Leads & Enquiries', value: state.leads.length * 140, displayValue: `${state.leads.length} Leads`, color: '#3b82f6' },
    { label: '3. Complete Orders (Paid)', value: completeOrders.length * 180, displayValue: `${completeOrders.length} Paid`, color: 'var(--accent-emerald)' },
    { label: '4. Incomplete Orders (Pending)', value: incompleteOrders.length * 180, displayValue: `${incompleteOrders.length} Open`, color: 'var(--accent-amber)' },
  ];

  return (
    <div className="space-y-6">
      <SeoHead title="Dashboard | UVMR Group CMS & CRM" description="Overview of UVMR Group CMS content and CRM operations." />

      {/* Liquid Glass Header Banner + Quick Actions */}
      <div className="uvmr-liquid-glass-strong rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <StatusBadge tone="emerald">
            <span className="text-[0.68rem]">CMS &amp; CRM OVERVIEW</span>
          </StatusBadge>
          <h1 className="mt-2 text-xl sm:text-2xl font-display font-bold tracking-tight lg:whitespace-nowrap">
            UVMR Group <AuroraText>CMS &amp; CRM Dashboard</AuroraText>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Unified overview across CMS content catalogue, publishers, insights, CRM leads, accounts, and orders.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <ShimmerButton to="/admin/reports/new" variant="crimson" className="!min-h-[38px] !h-[38px] !py-0 !px-3.5 !text-xs whitespace-nowrap">
            <Plus className="w-3.5 h-3.5" /> Add Report
          </ShimmerButton>
          <Link
            to="/admin/leads"
            className="h-[38px] px-3.5 rounded-xl uvmr-liquid-glass text-xs font-semibold hover:border-[var(--accent-emerald)] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <ClipboardList className="w-3.5 h-3.5 text-[var(--accent-emerald)]" /> CRM Leads
          </Link>
          <Link
            to="/admin/seo"
            className="h-[38px] px-3.5 rounded-xl uvmr-liquid-glass text-xs font-semibold hover:border-[var(--accent-emerald)] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5 text-[var(--text-secondary)]" /> Sitemap Manager
          </Link>
        </div>
      </div>

      {/* Top KPI Cards (Strictly CMS & CRM) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard
          label="Published Reports"
          value={publishedReports.length}
          delta={`${state.reports.length} total in CMS`}
          icon={<FileText className="w-5 h-5" />}
          accent="crimson"
        />
        <KpiCard
          label="Complete Orders"
          value={completeOrders.length}
          delta={formatCurrencyFromUsd(completeRevenueUsd, 'USD')}
          icon={<DollarSign className="w-5 h-5" />}
          accent="emerald"
        />
        <KpiCard
          label="Incomplete Orders"
          value={incompleteOrders.length}
          delta={`${state.orders.length} total orders`}
          icon={<ShoppingBag className="w-5 h-5" />}
          accent="amber"
        />
        <KpiCard
          label="CRM Leads"
          value={state.leads.length}
          delta={`${state.leads.filter((l) => l.status === 'New').length} new`}
          icon={<ClipboardList className="w-5 h-5" />}
          accent="cyan"
        />
        <KpiCard
          label="Active Publishers"
          value={state.publishers.filter((p) => p.verificationStatus === 'verified').length}
          delta="CMS Catalog"
          icon={<Building2 className="w-5 h-5" />}
          accent="navy"
        />
        <KpiCard
          label="Insights & Blogs"
          value={state.insights.length + state.blogs.length}
          delta={`${state.insights.length} insights · ${state.blogs.length} blogs`}
          icon={<Lightbulb className="w-5 h-5" />}
          accent="emerald"
        />
      </div>

      {/* Quick Action Cards Grid (Strictly CMS & CRM) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {[
          { to: '/admin/reports/new', label: 'Add New Report', sub: 'CMS Catalog', icon: FilePlus2 },
          { to: '/admin/leads', label: 'Leads & Enquiries', sub: `${state.leads.length} Enquiries`, icon: ClipboardList },
          { to: '/admin/orders/complete', label: 'Complete Orders', sub: `${completeOrders.length} Paid`, icon: FileCheck2 },
          { to: '/admin/orders/incomplete', label: 'Incomplete Orders', sub: `${incompleteOrders.length} Pending`, icon: ShoppingBag },
          { to: '/admin/insights', label: 'Insights Mgmt', sub: `${state.insights.length} Briefs`, icon: Lightbulb },
          { to: '/admin/seo', label: 'SEO & Sitemaps', sub: 'CMS Indexing', icon: Globe },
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

      {/* Charts Row 1: Revenue & Orders + CMS/CRM Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <BorderBeam className="h-full">
            <div className="uvmr-liquid-glass rounded-2xl p-6 space-y-4 h-full">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-display font-bold">CRM Orders &amp; Complete Revenue</h2>
                  <p className="text-xs text-[var(--text-muted)]">Total order volume vs. completed paid orders (Mock)</p>
                </div>
                <Link to="/admin/orders" className="text-xs font-semibold text-[var(--accent-emerald)] hover:underline">
                  View Orders &rarr;
                </Link>
              </div>
              <DualSeriesChart data={monthlyRevenueData} primaryLabel="Total Orders" secondaryLabel="Complete Orders (Paid)" />
            </div>
          </BorderBeam>
        </div>

        <MagicCard liquidGlass className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-bold">CMS &amp; CRM Overview</h2>
            <Link to="/admin/leads" className="text-xs font-semibold text-[var(--accent-amber)] hover:underline">
              Leads &rarr;
            </Link>
          </div>
          <HorizontalBarChart items={funnelItems} />
        </MagicCard>
      </div>

      {/* Charts Row 2: Publisher Performance + Industry Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MagicCard liquidGlass className="p-6 space-y-4">
          <h2 className="text-base font-display font-bold">CMS Publisher Coverage</h2>
          <HorizontalBarChart items={publisherPerf} />
        </MagicCard>

        <MagicCard liquidGlass className="p-6 space-y-4">
          <h2 className="text-base font-display font-bold">Top Industry Verticals</h2>
          <HorizontalBarChart items={industryPerf} />
        </MagicCard>
      </div>

      {/* Activity Feeds Row 3: Recent Orders, Recent Leads, Recent CMS Audit */}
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

        {/* Recent CMS Activity */}
        <div className="uvmr-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-bold">Recent CMS Activity</h2>
            <Link to="/admin/audit-log" className="text-xs text-[var(--accent-emerald)] hover:underline">Audit Log</Link>
          </div>
          <div className="space-y-2.5">
            {state.auditLog.slice(0, 4).map((log) => (
              <div key={log.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold truncate">{log.action}</span>
                  <span className="text-[0.65rem] font-mono-telemetry text-[var(--text-muted)] shrink-0">{log.actor}</span>
                </div>
                <p className="text-[0.68rem] text-[var(--text-muted)] truncate">{log.details}</p>
              </div>
            ))}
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
