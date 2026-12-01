import React, { useMemo, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Settings,
  ShoppingBag,
  Sparkles,
  Users,
} from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { CurrencyCode, Order } from '../../types/domain';
import { CURRENCY_CONFIG, cn, formatCurrencyFromUsd, formatDateShort } from '../../utils/format';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { ThemeSelectorTriState, ThemeToggle } from '../../components/ui/ThemeToggle';
import { EmptyState, KpiCard, StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { SeoHead } from '../../components/seo/SeoHead';
import { CursorBacklight } from '../../components/magic/CursorBacklight';

export const CustomerLayout: React.FC = () => {
  const { state, logout } = usePlatform();

  const navItems = [
    { to: '/account', end: true, label: 'Account Overview', icon: LayoutDashboard },
    { to: '/account/orders', label: 'Orders & Reports', icon: ShoppingBag },
    { to: '/account/saved', label: 'Saved & Compare', icon: Bookmark },
    { to: '/account/settings', label: 'Profile & Org Settings', icon: Settings },
  ];

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-canvas)] relative">
      <div className="uvmr-liquid-mesh" aria-hidden="true" />
      <CursorBacklight />
      <header className="sticky top-0 lg:top-3 z-40 h-16 mx-0 lg:mx-6 mt-0 lg:mt-3 rounded-none lg:rounded-2xl uvmr-liquid-glass-strong px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link to="/">
            <BrandLogo subtitle="CLIENT PORTAL" size="sm" />
          </Link>
          <span className="hidden md:inline-block text-xs text-[var(--text-muted)]">
            {state.session.organization}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/reports"
            className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-semibold hover:border-[var(--accent-crimson)]"
          >
            Browse Marketplace
          </Link>
          <ThemeToggle compact />
          <Link
            to="/login"
            onClick={() => logout()}
            className="p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--accent-crimson)]"
            title="Switch Account / Logout"
          >
            <LogOut className="w-4 h-4" />
          </Link>
        </div>
      </header>

      <div className="relative z-10 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        <aside className="lg:col-span-3 space-y-3">
          <div className="uvmr-liquid-glass-strong rounded-2xl p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors',
                      isActive
                        ? 'bg-[var(--accent-crimson)] text-white'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                    )
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          <div className="uvmr-card p-4 space-y-2 bg-[var(--bg-subtle)]">
            <span className="text-[0.65rem] font-bold uppercase tracking-wider text-[var(--accent-crimson)]">
              Phase 2 Preview
            </span>
            <p className="text-xs font-semibold text-[var(--text-primary)]">UVMR Intelligence AI</p>
            <p className="text-[0.7rem] text-[var(--text-muted)]">
              Cross-report conversational analysis &amp; research monitoring will activate automatically over your
              licensed library.
            </p>
          </div>
        </aside>

        <main className="lg:col-span-9 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export const CustomerDashboardPage: React.FC = () => {
  const { state } = usePlatform();
  const account = state.accounts.find((a) => a.id === state.session.customerId) ?? state.accounts[0];
  const myOrders = state.orders.filter((o) => o.customerId === account.id);
  const myLeads = state.leads.filter((l) => l.email === account.email || l.company === account.orgName);

  return (
    <div className="space-y-6">
      <SeoHead title="Customer Dashboard | UVMR Group" description="Manage purchased market reports, saved lists, and seats." />

      <div className="uvmr-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <StatusBadge tone="emerald">{account.tier} Corporate Account</StatusBadge>
          <h1 className="mt-2 text-2xl font-display font-bold text-[var(--text-primary)]">
            Welcome back, {account.primaryContact}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
            {account.orgName} &bull; Primary Focus: {account.industry}
          </p>
        </div>
        <Link
          to="/reports"
          className="px-4 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold hover:bg-[var(--accent-crimson-hover)] shrink-0"
        >
          Acquire New Intelligence
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Purchased Reports" value={myOrders.length} icon={<ShoppingBag className="w-5 h-5" />} accent="emerald" />
        <KpiCard label="Saved Shortlist" value={state.savedReportIds.length} icon={<Bookmark className="w-5 h-5" />} accent="crimson" />
        <KpiCard
          label="Org Seats Active"
          value={`${account.seatsUsed} / ${account.seatsTotal}`}
          icon={<Users className="w-5 h-5" />}
          accent="cyan"
        />
        <KpiCard label="Sample / Scope Requests" value={myLeads.length} icon={<Sparkles className="w-5 h-5" />} accent="amber" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="uvmr-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-bold text-[var(--text-primary)]">Recent Purchased Licenses</h2>
            <Link to="/account/orders" className="text-xs font-semibold text-[var(--accent-crimson)] hover:underline">
              All Orders &rarr;
            </Link>
          </div>
          <div className="space-y-3">
            {myOrders.slice(0, 3).map((ord) => (
              <div key={ord.id} className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-telemetry font-bold text-[var(--accent-crimson)]">{ord.orderNumber}</span>
                  <StatusBadge tone={ord.paymentStatus === 'Paid' ? 'emerald' : 'amber'}>{ord.paymentStatus}</StatusBadge>
                </div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{ord.reportTitle}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {ord.licenseTier} &bull; Key: <code className="font-mono-telemetry">{ord.licenseKey}</code>
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="uvmr-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-bold text-[var(--text-primary)]">Saved Shortlist</h2>
            <Link to="/account/saved" className="text-xs font-semibold text-[var(--accent-crimson)] hover:underline">
              Manage Saved &rarr;
            </Link>
          </div>
          <div className="space-y-3">
            {state.reports
              .filter((r) => state.savedReportIds.includes(r.id))
              .slice(0, 3)
              .map((r) => (
                <Link
                  key={r.id}
                  to={`/reports/${r.slug}`}
                  className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-between gap-3 hover:border-[var(--border-strong)]"
                >
                  <div className="min-w-0">
                    <span className="text-[0.68rem] font-mono-telemetry text-[var(--text-muted)]">{r.reportCode}</span>
                    <p className="text-xs font-bold text-[var(--text-primary)] truncate">{r.title}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
                </Link>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const CustomerOrdersPage: React.FC = () => {
  const { state } = usePlatform();
  const { pushToast } = useToast();
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  const account = state.accounts.find((a) => a.id === state.session.customerId) ?? state.accounts[0];
  const myOrders = useMemo(
    () => state.orders.filter((o) => o.customerId === account.id || o.customerEmail === state.session.email),
    [state.orders, account.id, state.session.email]
  );

  return (
    <div className="space-y-6">
      <SeoHead title="Orders & Purchased Reports | UVMR Group" description="Access licensed reports, invoices, and license keys." />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-[var(--text-primary)]">
            Orders &amp; Purchased Reports
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Download PDF deliverables, Excel market models, and corporate invoices.
          </p>
        </div>
      </div>

      {myOrders.length === 0 ? (
        <EmptyState
          title="No Purchased Reports Yet"
          description="Acquire your first syndicated or UVMR Studio dossier from the marketplace."
          action={
            <Link to="/reports" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">
              Browse Marketplace
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {myOrders.map((ord) => (
            <div key={ord.id} className="uvmr-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono-telemetry font-bold text-[var(--accent-crimson)]">
                    {ord.orderNumber}
                  </span>
                  <StatusBadge tone={ord.paymentStatus === 'Paid' ? 'emerald' : 'amber'}>{ord.paymentStatus}</StatusBadge>
                  <span className="text-xs text-[var(--text-muted)]">{formatDateShort(ord.createdAt)}</span>
                </div>
                <h2 className="text-base font-display font-bold text-[var(--text-primary)]">{ord.reportTitle}</h2>
                <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
                  <span>License: <strong>{ord.licenseTier}</strong></span>
                  <span className="inline-flex items-center gap-1 font-mono-telemetry">
                    <KeyRound className="w-3.5 h-3.5 text-[var(--text-muted)]" /> {ord.licenseKey}
                  </span>
                  <span className="font-mono-telemetry font-bold">{ord.displayAmount}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveOrder(ord)}
                  className="px-3.5 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-semibold hover:bg-[var(--accent-crimson-hover)] inline-flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Open Deliverables</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    pushToast({
                      title: `Invoice ${ord.orderNumber} Generated`,
                      description: 'Tax invoice PDF ready (Phase 1 simulated download).',
                    })
                  }
                  className="px-3.5 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--bg-subtle)]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Invoice</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ModalDialog
        open={Boolean(activeOrder)}
        onClose={() => setActiveOrder(null)}
        title="Licensed Deliverables Vault"
        subtitle={activeOrder ? `${activeOrder.orderNumber} • ${activeOrder.reportTitle}` : undefined}
      >
        {activeOrder && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-[var(--accent-emerald-soft)] border border-[var(--accent-emerald)]/30 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[var(--accent-emerald)] shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-[var(--text-primary)]">Active License Key: {activeOrder.licenseKey}</p>
                <p className="text-[var(--text-muted)]">Watermarked for {activeOrder.company} ({activeOrder.licenseTier})</p>
              </div>
            </div>

            <div className="space-y-2">
              {['Full Analytical Dossier (PDF)', 'Editable Market Sizing Model (XLSX)', 'Boardroom Executive Deck (PPTX)'].map(
                (file) => (
                  <div key={file} className="uvmr-card p-3.5 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">{file}</span>
                    <button
                      type="button"
                      onClick={() =>
                        pushToast({ title: 'Deliverable Downloaded', description: `${file} (Mock Phase 1 bundle)` })
                      }
                      className="px-3 py-1.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-xs font-semibold hover:border-[var(--accent-crimson)]"
                    >
                      Download
                    </button>
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};

export const CustomerSavedPage: React.FC = () => {
  const { state, toggleSaveReport } = usePlatform();
  const saved = state.reports.filter((r) => state.savedReportIds.includes(r.id));

  return (
    <div className="space-y-6">
      <SeoHead title="Saved Reports & Favourites | UVMR Group" description="Compare and manage saved market reports." />
      <div>
        <h1 className="text-2xl font-display font-bold text-[var(--text-primary)]">Saved Reports &amp; Favourites</h1>
        <p className="text-xs text-[var(--text-muted)] mt-1">Shortlisted dossiers ready for team review or licensing.</p>
      </div>

      {saved.length === 0 ? (
        <EmptyState
          title="No Saved Reports"
          description="Bookmark reports across the catalog to build your evaluation shortlist."
          action={
            <Link to="/reports" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">
              Explore Catalogue
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {saved.map((r) => (
            <div key={r.id} className="uvmr-card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-telemetry font-bold text-[var(--accent-crimson)]">
                    {r.reportCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleSaveReport(r.id)}
                    className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-crimson)]"
                  >
                    Remove
                  </button>
                </div>
                <h2 className="text-base font-display font-bold text-[var(--text-primary)]">
                  <Link to={`/reports/${r.slug}`} className="hover:underline">
                    {r.title}
                  </Link>
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {r.baseYearValue} &rarr; {r.forecastValue} ({r.cagr}) &bull; From{' '}
                  {formatCurrencyFromUsd(r.pricing.single, state.currency)}
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  to={`/reports/${r.slug}/request-sample`}
                  className="flex-1 py-2 rounded-lg border border-[var(--border-strong)] text-xs font-semibold text-center"
                >
                  Request Sample
                </Link>
                <Link
                  to={`/reports/${r.slug}`}
                  className="flex-1 py-2 rounded-lg bg-[var(--accent-crimson)] text-white text-xs font-semibold text-center"
                >
                  View &amp; License
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const CustomerSettingsPage: React.FC = () => {
  const { state, setCurrency, updateCustomerAccount } = usePlatform();
  const { pushToast } = useToast();
  const account = state.accounts.find((a) => a.id === state.session.customerId) ?? state.accounts[0];

  const [orgName, setOrgName] = useState(account.orgName);
  const [contact, setContact] = useState(account.primaryContact);
  const [designation, setDesignation] = useState(account.designation);
  const [billingAddress, setBillingAddress] = useState(account.billingAddress);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerAccount({
      ...account,
      orgName,
      primaryContact: contact,
      designation,
      billingAddress,
    });
    pushToast({ title: 'Organization Settings Saved', description: 'Profile and billing defaults updated.' });
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Profile & Organisation Settings | UVMR Group" description="Manage organization details and theme preference." />
      <h1 className="text-2xl font-display font-bold text-[var(--text-primary)]">Profile &amp; Organisation Settings</h1>

      <div className="uvmr-card p-6 space-y-4">
        <h2 className="text-sm font-display font-bold text-[var(--text-primary)]">Interface Appearance</h2>
        <p className="text-xs text-[var(--text-muted)]">
          Choose explicit Light or Dark mode, or synchronize dynamically with your OS preference.
        </p>
        <ThemeSelectorTriState />
      </div>

      <form onSubmit={handleSave} className="uvmr-card p-6 space-y-4">
        <h2 className="text-sm font-display font-bold text-[var(--text-primary)]">Corporate Organization &amp; Billing</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cs-org" className="block text-xs font-semibold mb-1">Organization Name</label>
            <input id="cs-org" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="uvmr-input" />
          </div>
          <div>
            <label htmlFor="cs-contact" className="block text-xs font-semibold mb-1">Primary Contact Name</label>
            <input id="cs-contact" value={contact} onChange={(e) => setContact(e.target.value)} className="uvmr-input" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cs-desig" className="block text-xs font-semibold mb-1">Designation</label>
            <input id="cs-desig" value={designation} onChange={(e) => setDesignation(e.target.value)} className="uvmr-input" />
          </div>
          <div>
            <label htmlFor="cs-cur" className="block text-xs font-semibold mb-1">Default Billing Currency</label>
            <select
              id="cs-cur"
              value={state.currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="uvmr-select"
            >
              {(Object.keys(CURRENCY_CONFIG) as CurrencyCode[]).map((c) => (
                <option key={c} value={c}>
                  {CURRENCY_CONFIG[c].label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="cs-addr" className="block text-xs font-semibold mb-1">Corporate Billing Address</label>
          <textarea
            id="cs-addr"
            rows={3}
            value={billingAddress}
            onChange={(e) => setBillingAddress(e.target.value)}
            className="uvmr-textarea"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold hover:bg-[var(--accent-crimson-hover)]"
          >
            Save Organization Settings
          </button>
        </div>
      </form>
    </div>
  );
};
