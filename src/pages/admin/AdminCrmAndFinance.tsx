import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, CreditCard, DollarSign, Download, Edit3, Eye, KeyRound, Plus, Search, TrendingUp, Users, Wallet } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type {
  CustomerAccount,
  DiscountConfig,
  LeadEnquiry,
  Order,
  PipelineStage,
  Publisher,
  Report,
  SalesOpportunity,
} from '../../types/domain';
import { CURRENCY_CONFIG, cn, formatDateShort } from '../../utils/format';
import { getEffectiveReportPricing } from '../../utils/pricing';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { KpiCard, Pagination, StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { SeoHead } from '../../components/seo/SeoHead';

const LEAD_STATUS_OPTIONS: LeadEnquiry['status'][] = [
  'Enquiry Received',
  'Request Sent to Publisher',
  'Request Received from Publisher',
  'Sample Sent',
  'Proposal / Quote Sent',
  'Closed',
];

/* ======================== 9. LEADS & ENQUIRIES CRM ======================== */
export const AdminLeadsPage: React.FC = () => {
  const { state, updateLeadStatus, addAuditEvent } = usePlatform();
  const { pushToast } = useToast();
  const [typeFilter, setTypeFilter] = useState('all');
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    lead: LeadEnquiry;
    nextStatus: LeadEnquiry['status'];
  } | null>(null);

  const filteredLeads = state.leads.filter((l) => typeFilter === 'all' || l.type === typeFilter);

  const exportLeadsCsv = () => {
    const csv = ['SNo,ReportID,ReportTitle,RequestType,Name,Email,Company,Designation,Phone,Country,Date,Status']
      .concat(
        filteredLeads.map(
          (l) =>
            `${l.serialNo},"${l.reportCode || ''}","${l.reportTitle || ''}","${l.type}","${l.fullName}","${l.email}","${l.company}","${l.designation}","${l.phone}","${l.country}","${l.createdAt}","${l.status}"`
        )
      )
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'uvmr-crm-leads.csv';
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: 'CRM Leads Exported', description: `${filteredLeads.length} rows downloaded.` });
  };

  const confirmStatusEmail = () => {
    if (!pendingStatusChange) return;
    const { lead, nextStatus } = pendingStatusChange;
    updateLeadStatus(lead.id, nextStatus);
    addAuditEvent(
      'LEAD_STATUS_EMAIL_SENT',
      lead.email,
      `Email sent for ${lead.reportTitle || 'General Inquiry'} (${lead.type}) — Status: ${nextStatus}`
    );
    pushToast({
      title: 'Status Updated & Email Sent',
      description: `Notified ${lead.email} (${lead.reportTitle || 'Inquiry'} • ${lead.type} → ${nextStatus}).`,
    });
    setPendingStatusChange(null);
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Leads & Enquiries CRM | UVMR Admin" description="Centralized sample, brochure, and advisory enquiries." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold">CRM — Leads &amp; Enquiries</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Every frontend Sample Request, Brochure Download, Contact, and Custom Research brief streams here live.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="uvmr-select !w-auto !min-h-[38px] text-xs"
          >
            <option value="all">All Request Types</option>
            <option value="Sample Request">Sample Request</option>
            <option value="Brochure Download">Brochure Download</option>
            <option value="Custom Research">Custom Research</option>
            <option value="Contact Inquiry">Contact Inquiry</option>
            <option value="Insights">Insights</option>
            <option value="Blogs">Blogs</option>
          </select>
          <button
            type="button"
            onClick={exportLeadsCsv}
            className="px-4 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div className="uvmr-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="uvmr-table">
            <thead>
              <tr>
                <th>S.No.</th>
                <th>Report ID</th>
                <th>Report Title</th>
                <th>Request Type</th>
                <th>Name</th>
                <th>Email</th>
                <th>Company</th>
                <th>Designation</th>
                <th>Phone</th>
                <th>Country</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((l, idx) => (
                <tr key={l.id}>
                  <td className="font-mono-telemetry text-xs font-bold">{idx + 1}</td>
                  <td className="font-mono-telemetry text-xs font-bold text-[var(--accent-crimson)]">
                    {l.reportCode || '—'}
                  </td>
                  <td className="text-xs max-w-[200px] truncate font-medium text-[var(--text-primary)]">
                    {l.reportTitle || 'General Advisory'}
                  </td>
                  <td>
                    <StatusBadge tone={l.type === 'Sample Request' ? 'crimson' : l.type === 'Brochure Download' ? 'cyan' : 'amber'}>
                      {l.type}
                    </StatusBadge>
                  </td>
                  <td className="text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap">{l.fullName}</td>
                  <td className="text-xs font-mono-telemetry">{l.email}</td>
                  <td className="text-xs">{l.company}</td>
                  <td className="text-xs text-[var(--text-muted)]">{l.designation}</td>
                  <td className="text-xs font-mono-telemetry whitespace-nowrap">{l.phone}</td>
                  <td className="text-xs">{l.country}</td>
                  <td className="text-xs font-mono-telemetry whitespace-nowrap">{l.createdAt}</td>
                  <td>
                    <select
                      value={l.status}
                      onChange={(e) =>
                        setPendingStatusChange({
                          lead: l,
                          nextStatus: e.target.value as LeadEnquiry['status'],
                        })
                      }
                      className="uvmr-select !w-auto !min-h-[32px] !py-1 text-xs font-semibold"
                    >
                      {!LEAD_STATUS_OPTIONS.includes(l.status) && <option value={l.status}>{l.status}</option>}
                      {LEAD_STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Automated Email Notification Confirmation Modal */}
      <ModalDialog
        open={Boolean(pendingStatusChange)}
        onClose={() => setPendingStatusChange(null)}
        title="Update status & notify lead via email?"
      >
        {pendingStatusChange && (
          <div className="space-y-4 text-xs">
            <p className="text-[var(--text-secondary)]">
              Confirming will update the status and automatically send a status notification email to{' '}
              <strong className="text-[var(--text-primary)]">{pendingStatusChange.lead.email}</strong>.
            </p>
            <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] space-y-1.5 border border-[var(--border-subtle)]">
              <p>
                <strong>Report Title:</strong> {pendingStatusChange.lead.reportTitle || 'General Inquiry'}
              </p>
              <p>
                <strong>Request Type:</strong> {pendingStatusChange.lead.type}
              </p>
              <p>
                <strong>Updated Status:</strong>{' '}
                <span className="font-bold text-[var(--accent-crimson)]">{pendingStatusChange.nextStatus}</span>
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingStatusChange(null)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmStatusEmail}
                className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold"
              >
                Confirm &amp; Send Email
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};

/* ======================== 10. ACCOUNTS & CONTACTS (AUTO-SYNCED FROM LEADS & ORDERS) ======================== */
interface SyncedAccountRow {
  company: string;
  country: string;
  totalContacts: number;
  totalLeads: number;
  totalOrders: number;
  lastActivityDate: string;
}

interface SyncedContactRow {
  key: string;
  name: string;
  email: string;
  company: string;
  designation: string;
  phone: string;
  country: string;
  type: 'Lead' | 'Buyer';
  date: string;
}

export const AdminAccountsPage: React.FC = () => {
  const { state } = usePlatform();
  const { pushToast } = useToast();
  const [tab, setTab] = useState<'accounts' | 'contacts'>('accounts');
  const [selectedCompany, setSelectedCompany] = useState<SyncedAccountRow | null>(null);
  const [editingContact, setEditingContact] = useState<SyncedContactRow | null>(null);

  const syncedContacts = useMemo<SyncedContactRow[]>(() => {
    const map = new Map<string, SyncedContactRow>();

    for (const l of state.leads) {
      const k = l.email.toLowerCase();
      map.set(k, {
        key: k,
        name: l.fullName,
        email: l.email,
        company: l.company,
        designation: l.designation || '—',
        phone: l.phone || '—',
        country: l.country || 'Global',
        type: 'Lead',
        date: l.createdAt,
      });
    }

    for (const o of state.orders) {
      const k = o.customerEmail.toLowerCase();
      const existing = map.get(k);
      map.set(k, {
        key: k,
        name: o.customerName,
        email: o.customerEmail,
        company: o.company,
        designation: existing?.designation ?? 'Buyer',
        phone: o.buyerPhone ?? existing?.phone ?? '—',
        country: o.buyerCountry ?? existing?.country ?? 'Global',
        type: 'Buyer',
        date: o.createdAt > (existing?.date ?? '') ? o.createdAt : existing?.date ?? o.createdAt,
      });
    }

    return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date));
  }, [state.leads, state.orders]);

  const syncedAccounts = useMemo<SyncedAccountRow[]>(() => {
    const map = new Map<string, SyncedAccountRow & { emails: Set<string> }>();

    const ensure = (company: string, country: string, date: string) => {
      const key = company.trim().toLowerCase();
      let entry = map.get(key);
      if (!entry) {
        entry = {
          company: company.trim(),
          country: country || 'Global',
          totalContacts: 0,
          totalLeads: 0,
          totalOrders: 0,
          lastActivityDate: date,
          emails: new Set(),
        };
        map.set(key, entry);
      }
      if (date > entry.lastActivityDate) entry.lastActivityDate = date;
      return entry;
    };

    for (const l of state.leads) {
      const entry = ensure(l.company, l.country, l.createdAt);
      entry.totalLeads += 1;
      entry.emails.add(l.email.toLowerCase());
    }

    for (const o of state.orders) {
      const entry = ensure(o.company, o.buyerCountry ?? 'Global', o.createdAt);
      entry.totalOrders += 1;
      entry.emails.add(o.customerEmail.toLowerCase());
    }

    return Array.from(map.values()).map(({ emails, ...rest }) => ({
      ...rest,
      totalContacts: emails.size,
    }));
  }, [state.leads, state.orders]);

  return (
    <div className="space-y-6">
      <SeoHead title="Accounts & Contacts | UVMR Admin CRM" description="Auto-synced company accounts and contacts from leads and orders." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold">Accounts &amp; Contacts</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Automatically synced from Leads &amp; Enquiries and Orders (no buyer sign-up required).
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab('accounts')}
            className={cn(
              'px-3.5 py-1.5 rounded-lg transition-colors',
              tab === 'accounts' ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
            )}
          >
            Accounts ({syncedAccounts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('contacts')}
            className={cn(
              'px-3.5 py-1.5 rounded-lg transition-colors',
              tab === 'contacts' ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
            )}
          >
            Contacts ({syncedContacts.length})
          </button>
        </div>
      </div>

      {tab === 'accounts' ? (
        <div className="uvmr-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="uvmr-table">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Company Name</th>
                  <th>Country</th>
                  <th>Total Contacts</th>
                  <th>Total Leads</th>
                  <th>Total Orders</th>
                  <th>Last Activity Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {syncedAccounts.map((acc, idx) => (
                  <tr key={acc.company}>
                    <td className="font-mono-telemetry text-xs font-bold">{idx + 1}</td>
                    <td className="text-xs font-bold text-[var(--text-primary)]">{acc.company}</td>
                    <td className="text-xs">{acc.country}</td>
                    <td className="font-mono-telemetry text-xs">{acc.totalContacts}</td>
                    <td className="font-mono-telemetry text-xs">{acc.totalLeads}</td>
                    <td className="font-mono-telemetry text-xs font-bold text-[var(--accent-emerald)]">{acc.totalOrders}</td>
                    <td className="font-mono-telemetry text-xs text-[var(--text-muted)]">{acc.lastActivityDate}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedCompany(acc)}
                        className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" /> View details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="uvmr-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="uvmr-table">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Company Name</th>
                  <th>Designation</th>
                  <th>Phone</th>
                  <th>Country</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {syncedContacts.map((c, idx) => (
                  <tr key={c.key}>
                    <td className="font-mono-telemetry text-xs font-bold">{idx + 1}</td>
                    <td className="text-xs font-bold text-[var(--text-primary)] whitespace-nowrap">{c.name}</td>
                    <td className="text-xs font-mono-telemetry">{c.email}</td>
                    <td className="text-xs">{c.company}</td>
                    <td className="text-xs text-[var(--text-muted)]">{c.designation}</td>
                    <td className="text-xs font-mono-telemetry whitespace-nowrap">{c.phone}</td>
                    <td className="text-xs">{c.country}</td>
                    <td>
                      <StatusBadge tone={c.type === 'Buyer' ? 'emerald' : 'cyan'}>{c.type}</StatusBadge>
                    </td>
                    <td className="text-xs font-mono-telemetry whitespace-nowrap">{c.date}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => setEditingContact({ ...c })}
                        className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" /> View / Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Account Details Modal */}
      <ModalDialog
        open={Boolean(selectedCompany)}
        onClose={() => setSelectedCompany(null)}
        title={selectedCompany ? `Account Details — ${selectedCompany.company}` : 'Account Details'}
        maxWidthClass="max-w-2xl"
      >
        {selectedCompany && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-xl bg-[var(--bg-subtle)]">
              <div><span className="text-[var(--text-muted)] block">Country</span><strong>{selectedCompany.country}</strong></div>
              <div><span className="text-[var(--text-muted)] block">Contacts</span><strong>{selectedCompany.totalContacts}</strong></div>
              <div><span className="text-[var(--text-muted)] block">Leads</span><strong>{selectedCompany.totalLeads}</strong></div>
              <div><span className="text-[var(--text-muted)] block">Orders</span><strong>{selectedCompany.totalOrders}</strong></div>
            </div>
            <div>
              <h4 className="font-bold mb-2">Linked Contacts</h4>
              <div className="space-y-1.5">
                {syncedContacts
                  .filter((c) => c.company.toLowerCase() === selectedCompany.company.toLowerCase())
                  .map((c) => (
                    <div key={c.key} className="p-2.5 rounded-lg bg-[var(--bg-subtle)] flex items-center justify-between">
                      <div>
                        <span className="font-bold">{c.name}</span> &bull; <span className="text-[var(--text-muted)]">{c.designation}</span>
                        <span className="block font-mono-telemetry text-[0.68rem]">{c.email}</span>
                      </div>
                      <StatusBadge tone={c.type === 'Buyer' ? 'emerald' : 'cyan'}>{c.type}</StatusBadge>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Contact View/Edit Modal */}
      <ModalDialog
        open={Boolean(editingContact)}
        onClose={() => setEditingContact(null)}
        title={editingContact ? `Contact — ${editingContact.name}` : 'Contact Details'}
      >
        {editingContact && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              pushToast({ title: 'Contact Updated', description: `${editingContact.name} saved.` });
              setEditingContact(null);
            }}
            className="space-y-3 text-xs"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Name</label>
                <input value={editingContact.name} onChange={(e) => setEditingContact({ ...editingContact, name: e.target.value })} className="uvmr-input text-xs" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Email</label>
                <input value={editingContact.email} onChange={(e) => setEditingContact({ ...editingContact, email: e.target.value })} className="uvmr-input text-xs" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Company</label>
                <input value={editingContact.company} onChange={(e) => setEditingContact({ ...editingContact, company: e.target.value })} className="uvmr-input text-xs" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Designation</label>
                <input value={editingContact.designation} onChange={(e) => setEditingContact({ ...editingContact, designation: e.target.value })} className="uvmr-input text-xs" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Phone</label>
                <input value={editingContact.phone} onChange={(e) => setEditingContact({ ...editingContact, phone: e.target.value })} className="uvmr-input text-xs" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Country</label>
                <input value={editingContact.country} onChange={(e) => setEditingContact({ ...editingContact, country: e.target.value })} className="uvmr-input text-xs" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingContact(null)} className="px-4 py-2 rounded-xl border text-xs">Close</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">Save Contact</button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};

/* ======================== 11. SALES PIPELINE & OPPORTUNITIES ======================== */
const PIPELINE_STAGES: PipelineStage[] = [
  'Discovery',
  'Scope Alignment',
  'Sample Evaluation',
  'Commercial Proposal',
  'Negotiation',
  'Closed Won',
];

export const AdminPipelinePage: React.FC = () => {
  const { state, moveOpportunityStage, saveOpportunity } = usePlatform();
  const { pushToast } = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [accountName, setAccountName] = useState(state.accounts[0]?.orgName ?? '');
  const [val, setVal] = useState(12000);

  const weightedPipeline = state.opportunities.reduce(
    (sum, o) => sum + Math.round((o.estimatedValueUsd * o.probabilityPct) / 100),
    0
  );

  return (
    <div className="space-y-6">
      <SeoHead title="Sales Pipeline & Opportunities | UVMR CRM" description="Visual B2B deal pipeline." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold">Sales Pipeline &amp; Opportunities</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Weighted Pipeline Value: <strong className="text-[var(--accent-emerald)] font-mono-telemetry">${weightedPipeline.toLocaleString()}</strong>
          </p>
        </div>
        <button type="button" onClick={() => setAddOpen(true)} className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold inline-flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> New Opportunity
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {PIPELINE_STAGES.map((stage) => {
          const items = state.opportunities.filter((o) => o.stage === stage);
          const stageSum = items.reduce((s, o) => s + o.estimatedValueUsd, 0);
          return (
            <div key={stage} className="uvmr-card p-4 bg-[var(--bg-subtle)] space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                <h2 className="text-xs font-bold uppercase tracking-wider">{stage}</h2>
                <span className="text-xs font-mono-telemetry font-bold text-[var(--accent-crimson)]">
                  ${stageSum.toLocaleString()} ({items.length})
                </span>
              </div>
              <div className="space-y-2.5">
                {items.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] py-4 text-center">No deals in stage</p>
                ) : (
                  items.map((opp) => (
                    <div key={opp.id} className="uvmr-card p-3.5 bg-[var(--bg-card)] space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="font-mono-telemetry font-bold text-[var(--accent-emerald)]">
                          ${opp.estimatedValueUsd.toLocaleString()}
                        </span>
                        <span className="text-[0.68rem] text-[var(--text-muted)]">{opp.probabilityPct}% prob</span>
                      </div>
                      <p className="text-xs font-bold text-[var(--text-primary)]">{opp.title}</p>
                      <p className="text-[0.68rem] text-[var(--text-muted)]">{opp.accountName} &bull; Close {opp.expectedClose}</p>
                      <select
                        value={opp.stage}
                        onChange={(e) => {
                          moveOpportunityStage(opp.id, e.target.value as PipelineStage);
                          pushToast({ title: 'Deal Moved', description: `${opp.title} → ${e.target.value}` });
                        }}
                        className="uvmr-select !min-h-[30px] !py-0.5 text-[0.7rem]"
                      >
                        {PIPELINE_STAGES.map((s) => <option key={s}>{s}</option>)}
                        <option>Closed Lost</option>
                      </select>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ModalDialog open={addOpen} onClose={() => setAddOpen(false)} title="Create Sales Opportunity">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveOpportunity({
              id: `opp-${Date.now()}`,
              title,
              accountId: state.accounts[0]?.id ?? 'acc-1',
              accountName,
              estimatedValueUsd: val,
              stage: 'Discovery',
              probabilityPct: 15,
              owner: 'Rhea Kapoor',
              expectedClose: '2027-01-30',
              notes: 'Created from Pipeline CRM.',
            });
            setAddOpen(false);
            setTitle('');
            pushToast({ title: 'Opportunity Added', description: title });
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold mb-1">Deal Title *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="uvmr-input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Account</label>
              <input value={accountName} onChange={(e) => setAccountName(e.target.value)} className="uvmr-input" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Estimated Value (USD)</label>
              <input type="number" value={val} onChange={(e) => setVal(Number(e.target.value))} className="uvmr-input" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAddOpen(false)} className="px-4 py-2 rounded-xl border text-xs">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">Add Opportunity</button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};

/* ======================== 12. ORDERS (COMPLETE & INCOMPLETE) ======================== */
const COMPLETE_REPORT_STATUSES: NonNullable<Order['reportStatus']>[] = [
  'Order Received',
  'Request Sent to Publisher',
  'Report Received from Publisher',
  'Dispatched',
  'Delivered',
];

const INCOMPLETE_PAYMENT_STATUSES: NonNullable<Order['incompletePaymentStatus']>[] = [
  'Payment Failed',
  'Abandoned',
  'Cancelled',
];

const FOLLOW_UP_STATUSES: NonNullable<Order['followUpStatus']>[] = [
  'Pending',
  'Contacted',
  'Converted',
  'Closed',
];

export const AdminOrdersPage: React.FC<{ filter?: 'all' | 'complete' | 'incomplete' }> = ({ filter = 'all' }) => {
  const { state, updateOrderDetails, addAuditEvent } = usePlatform();
  const { pushToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [publisherFilter, setPublisherFilter] = useState('all');
  const [licenseFilter, setLicenseFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const [pendingReportStatus, setPendingReportStatus] = useState<{
    order: Order;
    nextStatus: NonNullable<Order['reportStatus']>;
  } | null>(null);
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);

  const isCompleteView = filter === 'complete';
  const isIncompleteView = filter === 'incomplete';

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.orders.filter((o) => {
      if (isCompleteView && o.paymentStatus !== 'Paid') return false;
      if (isIncompleteView && o.paymentStatus === 'Paid') return false;
      if (publisherFilter !== 'all' && o.publisherId !== publisherFilter) return false;
      if (licenseFilter !== 'all' && o.licenseTier !== licenseFilter) return false;
      if (statusFilter !== 'all') {
        const effStatus = isIncompleteView
          ? o.incompletePaymentStatus ?? (o.paymentStatus === 'Refunded' ? 'Cancelled' : 'Payment Failed')
          : o.reportStatus ?? 'Order Received';
        if (effStatus !== statusFilter) return false;
      }
      if (dateFrom && o.createdAt < dateFrom) return false;
      if (dateTo && o.createdAt > dateTo) return false;
      if (q) {
        const hay = `${o.orderNumber} ${o.reportTitle} ${o.customerName} ${o.customerEmail} ${o.company}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.orders, isCompleteView, isIncompleteView, publisherFilter, licenseFilter, statusFilter, dateFrom, dateTo, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedOrders = filteredOrders.slice((safePage - 1) * pageSize, safePage * pageSize);

  const heading = isCompleteView ? 'Complete Orders' : isIncompleteView ? 'Incomplete Orders' : 'All Orders';

  const confirmReportStatusEmail = () => {
    if (!pendingReportStatus) return;
    const { order, nextStatus } = pendingReportStatus;
    updateOrderDetails(order.id, { reportStatus: nextStatus });
    addAuditEvent(
      'ORDER_STATUS_EMAIL_SENT',
      order.orderNumber,
      `Email sent to ${order.customerEmail} for ${order.reportTitle} — Report Status: ${nextStatus}`
    );
    pushToast({
      title: 'Report Status Updated & Buyer Notified',
      description: `Sent email to ${order.customerEmail} (${order.orderNumber} • ${order.reportTitle} → ${nextStatus}).`,
    });
    if (detailOrder?.id === order.id) {
      setDetailOrder({ ...detailOrder, reportStatus: nextStatus });
    }
    setPendingReportStatus(null);
  };

  const downloadInvoice = (o: Order) => {
    const pub = state.publishers.find((p) => p.id === o.publisherId);
    const txt = [
      `UVMR GROUP — COMMERCIAL INVOICE`,
      `Order ID: ${o.orderNumber}`,
      `Transaction ID: ${o.transactionId || `TXN-${o.orderNumber}`}`,
      `Date: ${o.createdAt}`,
      `Buyer: ${o.customerName} (${o.customerEmail})`,
      `Company: ${o.company}`,
      `Report: ${o.reportCode} — ${o.reportTitle}`,
      `Publisher: ${pub?.name || 'UVMR'}`,
      `License Type: ${o.licenseTier}`,
      `Payment Method: ${o.paymentMethod}`,
      `Applied Discount: ${o.appliedDiscountLabel || 'None'}`,
      `Amount Paid: $${o.amountUsd.toLocaleString()} (${o.displayAmount})`,
    ].join('\n');
    const blob = new Blob([txt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${o.orderNumber}-invoice.txt`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: 'Invoice Downloaded', description: `${o.orderNumber}-invoice.txt` });
  };

  return (
    <div className="space-y-6">
      <SeoHead title={`${heading} | UVMR Admin`} description="Track marketplace orders and fulfillment." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-display font-bold">{heading}</h1>
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-xs font-semibold">
          <Link
            to="/admin/orders"
            className={cn(
              'px-3 py-1.5 rounded-lg transition-colors',
              filter === 'all' ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
            )}
          >
            All ({state.orders.length})
          </Link>
          <Link
            to="/admin/orders/complete"
            className={cn(
              'px-3 py-1.5 rounded-lg transition-colors',
              isCompleteView ? 'bg-[var(--bg-card)] text-[var(--accent-emerald)] shadow-sm' : 'text-[var(--text-muted)]'
            )}
          >
            Complete ({state.orders.filter((o) => o.paymentStatus === 'Paid').length})
          </Link>
          <Link
            to="/admin/orders/incomplete"
            className={cn(
              'px-3 py-1.5 rounded-lg transition-colors',
              isIncompleteView ? 'bg-[var(--bg-card)] text-[var(--accent-amber)] shadow-sm' : 'text-[var(--text-muted)]'
            )}
          >
            Incomplete ({state.orders.filter((o) => o.paymentStatus !== 'Paid').length})
          </Link>
        </div>
      </div>

      {/* Common Controls: Search + Filters */}
      <div className="uvmr-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by Order ID, Report Title, Buyer, Email, Company..."
            className="uvmr-input !min-h-[38px] !pl-9 text-xs"
          />
        </div>
        <select
          value={publisherFilter}
          onChange={(e) => {
            setPublisherFilter(e.target.value);
            setPage(1);
          }}
          className="uvmr-select !min-h-[38px] text-xs"
        >
          <option value="all">All Publishers</option>
          {state.publishers.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <select
          value={licenseFilter}
          onChange={(e) => {
            setLicenseFilter(e.target.value);
            setPage(1);
          }}
          className="uvmr-select !min-h-[38px] text-xs"
        >
          <option value="all">All License Types</option>
          <option value="Single User">Single User</option>
          <option value="Multi-User">Multi-User</option>
          <option value="Corporate Enterprise">Corporate Enterprise</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="uvmr-select !min-h-[38px] text-xs"
        >
          <option value="all">All Statuses</option>
          {(isIncompleteView ? INCOMPLETE_PAYMENT_STATUSES : COMPLETE_REPORT_STATUSES).map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <div className="flex items-center gap-1.5">
          <input
            type="date"
            aria-label="From date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            className="uvmr-input !min-h-[38px] text-xs px-2"
          />
          <input
            type="date"
            aria-label="To date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            className="uvmr-input !min-h-[38px] text-xs px-2"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="uvmr-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="uvmr-table">
            <thead>
              <tr>
                <th>S.No.</th>
                <th>Order ID</th>
                <th>Report ID</th>
                <th>Report Title</th>
                <th>Publisher Name</th>
                <th>License Type</th>
                <th>Buyer Name</th>
                <th>Email</th>
                <th>Company</th>
                <th>Phone</th>
                <th>Country</th>
                <th>{isIncompleteView ? 'Order Amount' : 'Amount Paid'}</th>
                <th>{isIncompleteView ? 'Payment Status' : 'Report Status'}</th>
                <th>{isIncompleteView ? 'Date' : 'Order Date'}</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pagedOrders.map((o, idx) => {
                const pub = state.publishers.find((p) => p.id === o.publisherId);
                const incStatus =
                  o.incompletePaymentStatus ?? (o.paymentStatus === 'Refunded' ? 'Cancelled' : 'Payment Failed');
                const repStatus = o.reportStatus ?? 'Order Received';
                return (
                  <tr key={o.id}>
                    <td className="font-mono-telemetry text-xs font-bold">{(safePage - 1) * pageSize + idx + 1}</td>
                    <td className="font-mono-telemetry text-xs font-bold">{o.orderNumber}</td>
                    <td className="font-mono-telemetry text-xs text-[var(--accent-crimson)] font-bold">{o.reportCode}</td>
                    <td className="text-xs max-w-[180px] truncate font-medium text-[var(--text-primary)]">{o.reportTitle}</td>
                    <td className="text-xs whitespace-nowrap">{pub?.name || 'UVMR'}</td>
                    <td className="text-xs whitespace-nowrap">{o.licenseTier}</td>
                    <td className="text-xs font-semibold whitespace-nowrap">{o.customerName}</td>
                    <td className="text-xs font-mono-telemetry">{o.customerEmail}</td>
                    <td className="text-xs">{o.company}</td>
                    <td className="text-xs font-mono-telemetry whitespace-nowrap">{o.buyerPhone || '—'}</td>
                    <td className="text-xs">{o.buyerCountry || 'Global'}</td>
                    <td className="font-mono-telemetry text-xs font-bold text-[var(--accent-emerald)] whitespace-nowrap">
                      ${o.amountUsd.toLocaleString()}
                    </td>
                    <td>
                      {isIncompleteView ? (
                        <StatusBadge tone={incStatus === 'Payment Failed' ? 'crimson' : 'amber'}>{incStatus}</StatusBadge>
                      ) : (
                        <select
                          value={repStatus}
                          onChange={(e) =>
                            setPendingReportStatus({
                              order: o,
                              nextStatus: e.target.value as NonNullable<Order['reportStatus']>,
                            })
                          }
                          className="uvmr-select !w-auto !min-h-[32px] !py-1 text-xs font-semibold"
                        >
                          {COMPLETE_REPORT_STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="font-mono-telemetry text-xs whitespace-nowrap">{o.createdAt}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => setDetailOrder(o)}
                        className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-subtle)] whitespace-nowrap"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
              {pagedOrders.length === 0 && (
                <tr>
                  <td colSpan={15} className="text-center py-8 text-xs text-[var(--text-muted)]">
                    No orders match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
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

      {/* Automated Email Notification Confirmation Modal */}
      <ModalDialog
        open={Boolean(pendingReportStatus)}
        onClose={() => setPendingReportStatus(null)}
        title="Update status & notify buyer via email?"
      >
        {pendingReportStatus && (
          <div className="space-y-4 text-xs">
            <p className="text-[var(--text-secondary)]">
              Confirming will update the Report Status and automatically send an update email to{' '}
              <strong className="text-[var(--text-primary)]">{pendingReportStatus.order.customerEmail}</strong>.
            </p>
            <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] space-y-1.5 border border-[var(--border-subtle)]">
              <p><strong>Order ID:</strong> {pendingReportStatus.order.orderNumber}</p>
              <p><strong>Report Title:</strong> {pendingReportStatus.order.reportTitle}</p>
              <p>
                <strong>Report Status:</strong>{' '}
                <span className="font-bold text-[var(--accent-crimson)]">{pendingReportStatus.nextStatus}</span>
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPendingReportStatus(null)} className="px-4 py-2 rounded-xl border text-xs font-semibold">
                Cancel
              </button>
              <button type="button" onClick={confirmReportStatusEmail} className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">
                Confirm &amp; Send Email
              </button>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Order View Details Modal */}
      <ModalDialog
        open={Boolean(detailOrder)}
        onClose={() => setDetailOrder(null)}
        title={detailOrder ? `Order Details — ${detailOrder.orderNumber}` : 'Order Details'}
        maxWidthClass="max-w-2xl"
      >
        {detailOrder && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
              <div><span className="text-[var(--text-muted)] block">Buyer</span><strong>{detailOrder.customerName} ({detailOrder.customerEmail})</strong></div>
              <div><span className="text-[var(--text-muted)] block">Company</span><strong>{detailOrder.company}</strong></div>
              <div><span className="text-[var(--text-muted)] block">Transaction ID</span><strong className="font-mono-telemetry">{detailOrder.transactionId || `TXN-${detailOrder.orderNumber}`}</strong></div>
              <div><span className="text-[var(--text-muted)] block">Payment Method</span><strong>{detailOrder.paymentMethod}</strong></div>
              <div><span className="text-[var(--text-muted)] block">Applied Discount</span><strong>{detailOrder.appliedDiscountLabel || 'None'}</strong></div>
              <div><span className="text-[var(--text-muted)] block">Billing Details</span><strong>{detailOrder.billingDetails || `${detailOrder.company}, ${detailOrder.buyerCountry || 'Global'}`}</strong></div>
            </div>

            {detailOrder.paymentStatus === 'Paid' ? (
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">Report Status:</span>
                  <select
                    value={detailOrder.reportStatus ?? 'Order Received'}
                    onChange={(e) =>
                      setPendingReportStatus({
                        order: detailOrder,
                        nextStatus: e.target.value as NonNullable<Order['reportStatus']>,
                      })
                    }
                    className="uvmr-select !w-auto !min-h-[34px] text-xs font-semibold"
                  >
                    {COMPLETE_REPORT_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => downloadInvoice(detailOrder)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold"
                >
                  <Download className="w-3.5 h-3.5" /> View / Download Invoice
                </button>
              </div>
            ) : (
              <div className="space-y-3 p-4 rounded-xl border border-[var(--border-subtle)]">
                <div>
                  <span className="text-[var(--text-muted)] block">Payment Failure / Abandonment Reason</span>
                  <strong className="text-[var(--accent-crimson)]">
                    {detailOrder.failureReason || '3DS authentication timeout / wire transfer awaiting confirmation'}
                  </strong>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">Follow-up Status:</span>
                  <select
                    value={detailOrder.followUpStatus ?? 'Pending'}
                    onChange={(e) => {
                      const nextFollowUp = e.target.value as NonNullable<Order['followUpStatus']>;
                      updateOrderDetails(detailOrder.id, { followUpStatus: nextFollowUp });
                      setDetailOrder({ ...detailOrder, followUpStatus: nextFollowUp });
                      pushToast({ title: 'Follow-up Updated', description: `${detailOrder.orderNumber} → ${nextFollowUp}` });
                    }}
                    className="uvmr-select !w-auto !min-h-[34px] text-xs font-semibold"
                  >
                    {FOLLOW_UP_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        )}
      </ModalDialog>
    </div>
  );
};

/* ======================== 13. LICENSING MANAGEMENT ======================== */
export const AdminLicensingPage: React.FC = () => {
  const { state, savePublisher, saveReport } = usePlatform();
  const { pushToast } = useToast();

  const [selectedPublisher, setSelectedPublisher] = useState<Publisher | null>(null);
  const [editingPub, setEditingPub] = useState<Publisher | null>(null);
  const [editingReport, setEditingReport] = useState<Report | null>(null);
  const [reportSearch, setReportSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const formatDiscount = (d?: DiscountConfig) => {
    if (!d || !d.enabled || d.value <= 0) return 'No Discount';
    return d.type === 'percent' ? `${d.value}% OFF` : `$${d.value.toLocaleString()} OFF`;
  };

  const publisherReports = useMemo(() => {
    if (!selectedPublisher) return [];
    const q = reportSearch.trim().toLowerCase();
    return state.reports.filter((r) => {
      if (r.publisherId !== selectedPublisher.id) return false;
      if (q && !r.reportCode.toLowerCase().includes(q) && !r.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.reports, selectedPublisher, reportSearch]);

  const totalPages = Math.max(1, Math.ceil(publisherReports.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedReports = publisherReports.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-6">
      <SeoHead title="Licensing Management | UVMR Admin CRM" description="Publisher and report-level license pricing and discounts." />

      {!selectedPublisher ? (
        <>
          <div>
            <h1 className="text-2xl font-display font-bold">Licensing Management — Publisher-Wise List</h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Manage default license pricing and publisher-level discounts, or open a publisher to manage individual report overrides.
            </p>
          </div>

          <div className="uvmr-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="uvmr-table">
                <thead>
                  <tr>
                    <th>S.No.</th>
                    <th>Publisher Name</th>
                    <th>Single User License Price</th>
                    <th>Multi User License Price</th>
                    <th>Corporate License Price</th>
                    <th>Discount</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {state.publishers.map((p, idx) => {
                    const def = p.defaultPricing ?? { single: 3800, multi: 5800, enterprise: 8600 };
                    return (
                      <tr key={p.id}>
                        <td className="font-mono-telemetry text-xs font-bold">{idx + 1}</td>
                        <td className="text-xs font-bold text-[var(--text-primary)]">{p.name}</td>
                        <td className="font-mono-telemetry text-xs">${def.single.toLocaleString()}</td>
                        <td className="font-mono-telemetry text-xs">${def.multi.toLocaleString()}</td>
                        <td className="font-mono-telemetry text-xs">${def.enterprise.toLocaleString()}</td>
                        <td>
                          <StatusBadge tone={p.discount?.enabled ? 'emerald' : 'neutral'}>
                            {formatDiscount(p.discount)}
                          </StatusBadge>
                        </td>
                        <td className="text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setEditingPub({
                                  ...p,
                                  defaultPricing: p.defaultPricing ?? { single: 3800, multi: 5800, enterprise: 8600 },
                                  discount: p.discount ?? { enabled: false, type: 'percent', value: 10 },
                                })
                              }
                              className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-subtle)]"
                            >
                              Edit Pricing / Discount
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPublisher(p);
                                setReportSearch('');
                                setPage(1);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[var(--accent-crimson)] text-white text-xs font-semibold inline-flex items-center gap-1"
                            >
                              Reports <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <button
                type="button"
                onClick={() => setSelectedPublisher(null)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-crimson)] hover:underline mb-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Publisher-Wise List
              </button>
              <h1 className="text-2xl font-display font-bold">{selectedPublisher.name} — Report-Wise Licensing</h1>
              <p className="text-xs text-[var(--text-muted)]">
                Individual report-level prices and discounts override publisher-level defaults and auto-sync to live report pages.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={reportSearch}
                onChange={(e) => {
                  setReportSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by Report ID or Report Title..."
                className="uvmr-input !min-h-[38px] !pl-9 text-xs"
              />
            </div>
          </div>

          <div className="uvmr-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="uvmr-table">
                <thead>
                  <tr>
                    <th>Report ID</th>
                    <th>Report Title</th>
                    <th>Single User</th>
                    <th>Multi User</th>
                    <th>Corporate License</th>
                    <th>Active Discount</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedReports.map((r) => {
                    const eff = getEffectiveReportPricing(r, selectedPublisher);
                    return (
                      <tr key={r.id}>
                        <td className="font-mono-telemetry text-xs font-bold text-[var(--accent-crimson)]">{r.reportCode}</td>
                        <td className="text-xs font-semibold text-[var(--text-primary)] max-w-[260px] truncate">{r.title}</td>
                        <td className="font-mono-telemetry text-xs">${eff.single.toLocaleString()}</td>
                        <td className="font-mono-telemetry text-xs">${eff.multi.toLocaleString()}</td>
                        <td className="font-mono-telemetry text-xs">${eff.enterprise.toLocaleString()}</td>
                        <td>
                          <StatusBadge tone={eff.activeDiscount ? 'emerald' : 'neutral'}>
                            {eff.activeDiscount
                              ? `${formatDiscount(eff.activeDiscount)} (${eff.discountSource})`
                              : 'None'}
                          </StatusBadge>
                        </td>
                        <td className="text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingReport({
                                ...r,
                                discount: r.discount ?? { enabled: false, type: 'percent', value: 10 },
                              })
                            }
                            className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-subtle)]"
                          >
                            Edit Price / Discount
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {pagedReports.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-xs text-[var(--text-muted)]">
                        No reports found for this publisher.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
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
        </>
      )}

      {/* Publisher-Level Pricing & Discount Modal */}
      <ModalDialog
        open={Boolean(editingPub)}
        onClose={() => setEditingPub(null)}
        title={editingPub ? `Publisher Licensing — ${editingPub.name}` : 'Edit Publisher Licensing'}
      >
        {editingPub && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              savePublisher(editingPub);
              pushToast({ title: 'Publisher Licensing Updated', description: `${editingPub.name} defaults synced.` });
              setEditingPub(null);
            }}
            className="space-y-4 text-xs"
          >
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold mb-1">Single User ($)</label>
                <input
                  type="number"
                  value={editingPub.defaultPricing?.single ?? 3800}
                  onChange={(e) =>
                    setEditingPub({
                      ...editingPub,
                      defaultPricing: { ...(editingPub.defaultPricing ?? { single: 3800, multi: 5800, enterprise: 8600 }), single: Number(e.target.value) },
                    })
                  }
                  className="uvmr-input font-mono-telemetry"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Multi User ($)</label>
                <input
                  type="number"
                  value={editingPub.defaultPricing?.multi ?? 5800}
                  onChange={(e) =>
                    setEditingPub({
                      ...editingPub,
                      defaultPricing: { ...(editingPub.defaultPricing ?? { single: 3800, multi: 5800, enterprise: 8600 }), multi: Number(e.target.value) },
                    })
                  }
                  className="uvmr-input font-mono-telemetry"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Corporate ($)</label>
                <input
                  type="number"
                  value={editingPub.defaultPricing?.enterprise ?? 8600}
                  onChange={(e) =>
                    setEditingPub({
                      ...editingPub,
                      defaultPricing: { ...(editingPub.defaultPricing ?? { single: 3800, multi: 5800, enterprise: 8600 }), enterprise: Number(e.target.value) },
                    })
                  }
                  className="uvmr-input font-mono-telemetry"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] space-y-3 border border-[var(--border-subtle)]">
              <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingPub.discount?.enabled ?? false}
                  onChange={(e) =>
                    setEditingPub({
                      ...editingPub,
                      discount: { ...(editingPub.discount ?? { enabled: false, type: 'percent', value: 10 }), enabled: e.target.checked },
                    })
                  }
                />
                <span>Enable Publisher-Level Discount</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={editingPub.discount?.type ?? 'percent'}
                  onChange={(e) =>
                    setEditingPub({
                      ...editingPub,
                      discount: { ...(editingPub.discount ?? { enabled: true, type: 'percent', value: 10 }), type: e.target.value as 'percent' | 'flat' },
                    })
                  }
                  className="uvmr-select"
                >
                  <option value="percent">Percentage (%)</option>
                  <option value="flat">Flat Amount ($)</option>
                </select>
                <input
                  type="number"
                  min={0}
                  value={editingPub.discount?.value ?? 0}
                  onChange={(e) =>
                    setEditingPub({
                      ...editingPub,
                      discount: { ...(editingPub.discount ?? { enabled: true, type: 'percent', value: 0 }), value: Number(e.target.value) },
                    })
                  }
                  className="uvmr-input font-mono-telemetry"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingPub(null)} className="px-4 py-2 rounded-xl border text-xs">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">Save Defaults</button>
            </div>
          </form>
        )}
      </ModalDialog>

      {/* Report-Level Pricing & Discount Override Modal */}
      <ModalDialog
        open={Boolean(editingReport)}
        onClose={() => setEditingReport(null)}
        title={editingReport ? `Report Override — ${editingReport.reportCode}` : 'Edit Report Licensing'}
      >
        {editingReport && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveReport(editingReport);
              pushToast({ title: 'Report Pricing Synced', description: `${editingReport.reportCode} live pricing updated.` });
              setEditingReport(null);
            }}
            className="space-y-4 text-xs"
          >
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold mb-1">Single User ($)</label>
                <input
                  type="number"
                  value={editingReport.pricing.single}
                  onChange={(e) =>
                    setEditingReport({ ...editingReport, pricing: { ...editingReport.pricing, single: Number(e.target.value) } })
                  }
                  className="uvmr-input font-mono-telemetry"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Multi User ($)</label>
                <input
                  type="number"
                  value={editingReport.pricing.multi}
                  onChange={(e) =>
                    setEditingReport({ ...editingReport, pricing: { ...editingReport.pricing, multi: Number(e.target.value) } })
                  }
                  className="uvmr-input font-mono-telemetry"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Corporate ($)</label>
                <input
                  type="number"
                  value={editingReport.pricing.enterprise}
                  onChange={(e) =>
                    setEditingReport({ ...editingReport, pricing: { ...editingReport.pricing, enterprise: Number(e.target.value) } })
                  }
                  className="uvmr-input font-mono-telemetry"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] space-y-3 border border-[var(--border-subtle)]">
              <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingReport.discount?.enabled ?? false}
                  onChange={(e) =>
                    setEditingReport({
                      ...editingReport,
                      discount: { ...(editingReport.discount ?? { enabled: false, type: 'percent', value: 10 }), enabled: e.target.checked },
                    })
                  }
                />
                <span>Override with Report-Level Discount</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={editingReport.discount?.type ?? 'percent'}
                  onChange={(e) =>
                    setEditingReport({
                      ...editingReport,
                      discount: { ...(editingReport.discount ?? { enabled: true, type: 'percent', value: 10 }), type: e.target.value as 'percent' | 'flat' },
                    })
                  }
                  className="uvmr-select"
                >
                  <option value="percent">Percentage (%)</option>
                  <option value="flat">Flat Amount ($)</option>
                </select>
                <input
                  type="number"
                  min={0}
                  value={editingReport.discount?.value ?? 0}
                  onChange={(e) =>
                    setEditingReport({
                      ...editingReport,
                      discount: { ...(editingReport.discount ?? { enabled: true, type: 'percent', value: 0 }), value: Number(e.target.value) },
                    })
                  }
                  className="uvmr-input font-mono-telemetry"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingReport(null)} className="px-4 py-2 rounded-xl border text-xs">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">Save &amp; Sync Live</button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};

/* ======================== 14. COMMISSION MANAGEMENT ======================== */
export const AdminCommissionsPage: React.FC = () => {
  const { state, savePublisher, updateSettings } = usePlatform();
  const { pushToast } = useToast();

  return (
    <div className="space-y-6">
      <SeoHead title="Commission Management | UVMR Admin" description="Configure publisher marketplace commission splits." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold">Commission &amp; Revenue Split Management</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Default Platform Commission: <strong className="font-mono-telemetry">{state.settings.defaultCommissionPct}%</strong>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold">Global Default %:</label>
          <input
            type="number"
            value={state.settings.defaultCommissionPct}
            onChange={(e) => updateSettings({ defaultCommissionPct: Number(e.target.value) })}
            className="uvmr-input !w-20 !min-h-[36px] text-xs font-mono-telemetry"
          />
        </div>
      </div>

      <div className="uvmr-table-region">
        <table className="uvmr-table">
          <thead>
            <tr>
              <th>Publisher Partner</th>
              <th>Agreement #</th>
              <th>Commission Rate %</th>
              <th>Publisher Net %</th>
              <th className="!text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {state.publishers.map((p) => (
              <tr key={p.id}>
                <th className="font-semibold text-[var(--text-primary)]">{p.name}</th>
                <td className="font-mono-telemetry text-xs">{p.contractNumber}</td>
                <td>
                  <input
                    type="number"
                    disabled={p.isInternalStudio}
                    defaultValue={p.commissionRate}
                    onBlur={(e) => savePublisher({ ...p, commissionRate: Number(e.target.value) })}
                    className="uvmr-input !w-20 !min-h-[34px] text-xs font-mono-telemetry"
                  />
                </td>
                <td className="font-mono-telemetry font-bold text-[var(--accent-emerald)]">{100 - p.commissionRate}%</td>
                <td className="text-right">
                  <button
                    type="button"
                    onClick={() => pushToast({ title: 'Commission Saved', description: `${p.name} rate updated.` })}
                    className="px-3 py-1 rounded-lg bg-[var(--bg-subtle)] text-xs font-semibold"
                  >
                    Apply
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

/* ======================== 15. PUBLISHER SETTLEMENTS & PAYOUTS ======================== */
export const AdminSettlementsPage: React.FC = () => {
  const { state, processSettlement } = usePlatform();
  const { pushToast } = useToast();

  const totalPending = state.settlements
    .filter((s) => s.status !== 'Settled')
    .reduce((sum, s) => sum + s.netPayableUsd, 0);

  return (
    <div className="space-y-6">
      <SeoHead title="Publisher Settlements & Payouts | UVMR Admin" description="Remit monthly publisher payouts." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold">Publisher Settlements &amp; Payouts</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Pending Net Payable Balance: <strong className="text-[var(--accent-amber)] font-mono-telemetry">${totalPending.toLocaleString()}</strong>
          </p>
        </div>
      </div>

      <div className="uvmr-table-region">
        <table className="uvmr-table">
          <thead>
            <tr>
              <th>Settlement #</th>
              <th>Publisher</th>
              <th>Period</th>
              <th>Gross Sales</th>
              <th>Commission</th>
              <th>Net Payable</th>
              <th>Status</th>
              <th className="!text-right">Remittance</th>
            </tr>
          </thead>
          <tbody>
            {state.settlements.map((s) => {
              const pub = state.publishers.find((p) => p.id === s.publisherId);
              return (
                <tr key={s.id}>
                  <td className="font-mono-telemetry font-bold">{s.settlementNumber}</td>
                  <th className="font-semibold text-[var(--text-primary)]">{pub?.name || s.publisherId}</th>
                  <td>{s.period}</td>
                  <td className="font-mono-telemetry">${s.grossSalesUsd.toLocaleString()}</td>
                  <td className="font-mono-telemetry text-[var(--accent-amber)]">${s.commissionUsd.toLocaleString()}</td>
                  <td className="font-mono-telemetry font-bold text-[var(--accent-emerald)]">${s.netPayableUsd.toLocaleString()}</td>
                  <td>
                    <StatusBadge tone={s.status === 'Settled' ? 'emerald' : 'cyan'}>{s.status}</StatusBadge>
                  </td>
                  <td className="text-right">
                    {s.status === 'Settled' ? (
                      <span className="text-xs font-mono-telemetry text-[var(--text-muted)]">{s.reference}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          processSettlement(s.id);
                          pushToast({
                            title: 'Payout Settled',
                            description: `Remitted $${s.netPayableUsd.toLocaleString()} to ${pub?.name}.`,
                          });
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[var(--accent-emerald)] text-white text-xs font-bold inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Process Payout
                      </button>
                    )}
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
