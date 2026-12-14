import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, CreditCard, DollarSign, Download, KeyRound, Plus, TrendingUp, Users, Wallet } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type {
  CustomerAccount,
  LeadEnquiry,
  Order,
  PipelineStage,
  SalesOpportunity,
} from '../../types/domain';
import { CURRENCY_CONFIG, cn, formatDateShort } from '../../utils/format';
import { DataTable, type ColumnDef } from '../../components/ui/DataTable';
import { KpiCard, StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { SeoHead } from '../../components/seo/SeoHead';

/* ======================== 9. LEADS & ENQUIRIES CRM ======================== */
export const AdminLeadsPage: React.FC = () => {
  const { state, updateLeadStatus, convertLeadToOpportunity } = usePlatform();
  const { pushToast } = useToast();
  const [typeFilter, setTypeFilter] = useState('all');
  const [inspectLead, setInspectLead] = useState<LeadEnquiry | null>(null);

  const filteredLeads = state.leads.filter((l) => typeFilter === 'all' || l.type === typeFilter);

  const exportLeadsCsv = () => {
    const csv = ['SNo,Type,ReportCode,FullName,Email,Company,Designation,Phone,Country,Status']
      .concat(
        filteredLeads.map(
          (l) =>
            `${l.serialNo},"${l.type}","${l.reportCode || ''}","${l.fullName}","${l.email}","${l.company}","${l.designation}","${l.phone}","${l.country}","${l.status}"`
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

  const columns: ColumnDef<LeadEnquiry>[] = [
    {
      key: 'serial',
      header: 'S.No',
      sortable: true,
      sortValue: (l) => l.serialNo,
      render: (l) => <span className="font-mono-telemetry font-bold">#{l.serialNo}</span>,
    },
    {
      key: 'type',
      header: 'Enquiry Type',
      sortable: true,
      sortValue: (l) => l.type,
      render: (l) => (
        <StatusBadge tone={l.type === 'Sample Request' ? 'crimson' : l.type === 'Brochure Download' ? 'cyan' : 'amber'}>
          {l.type}
        </StatusBadge>
      ),
    },
    {
      key: 'target',
      header: 'Report Target',
      render: (l) => (
        <div className="max-w-[200px]">
          <span className="text-[0.68rem] font-mono-telemetry font-bold text-[var(--accent-crimson)] block">
            {l.reportCode || 'General Scope'}
          </span>
          <span className="text-xs text-[var(--text-primary)] truncate block">{l.reportTitle || 'Custom / Advisory'}</span>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Lead Contact & Org',
      sortable: true,
      sortValue: (l) => l.company,
      render: (l) => (
        <div>
          <p className="font-bold text-xs text-[var(--text-primary)]">{l.fullName}</p>
          <p className="text-[0.7rem] text-[var(--text-muted)]">{l.company} &bull; {l.designation}</p>
          <p className="text-[0.68rem] font-mono-telemetry text-[var(--text-secondary)]">{l.email}</p>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone / Region',
      render: (l) => (
        <div className="text-xs">
          <span className="font-mono-telemetry block">{l.phone}</span>
          <span className="text-[var(--text-muted)]">{l.country}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Pipeline Status',
      render: (l) => (
        <select
          value={l.status}
          onChange={(e) => {
            updateLeadStatus(l.id, e.target.value as LeadEnquiry['status']);
            pushToast({ title: 'Lead Status Updated', description: `#${l.serialNo} â†’ ${e.target.value}` });
          }}
          className="uvmr-select !w-auto !min-h-[32px] !py-1 text-xs font-semibold"
        >
          <option>New</option>
          <option>Contacted</option>
          <option>Qualified</option>
          <option>Converted</option>
          <option>Archived</option>
        </select>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (l) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setInspectLead(l)}
            className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] text-xs font-semibold hover:bg-[var(--bg-subtle)]"
          >
            View
          </button>
          {l.status !== 'Converted' && (
            <button
              type="button"
              onClick={() => {
                const opp = convertLeadToOpportunity(l.id);
                if (opp) pushToast({ title: 'Converted to Opportunity', description: opp.title });
              }}
              className="px-2.5 py-1 rounded-lg bg-[var(--accent-crimson)] text-white text-xs font-semibold"
            >
              + Deal
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SeoHead title="Leads & Enquiries CRM | UVMR Admin" description="Centralized sample, brochure, and advisory enquiries." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold">CRM â€” All Leads &amp; Enquiries</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Every frontend Sample Request, Brochure Download, Contact, and Custom Research brief streams here live.
          </p>
        </div>
        <button
          type="button"
          onClick={exportLeadsCsv}
          className="px-4 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>

      <DataTable
        caption="CRM Leads and Enquiries"
        data={filteredLeads}
        columns={columns}
        searchPlaceholder="Search leads by name, company, email, report..."
        searchFilter={(l, q) =>
          `${l.fullName} ${l.company} ${l.email} ${l.reportCode || ''} ${l.reportTitle || ''}`.toLowerCase().includes(q)
        }
        toolbarExtra={
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="uvmr-select !w-auto !min-h-[40px] text-xs"
          >
            <option value="all">All Enquiry Types</option>
            <option>Sample Request</option>
            <option>Brochure Download</option>
            <option>Custom Research</option>
            <option>Contact Inquiry</option>
          </select>
        }
      />

      <ModalDialog
        open={Boolean(inspectLead)}
        onClose={() => setInspectLead(null)}
        title={`Lead #${inspectLead?.serialNo} â€” ${inspectLead?.company}`}
        subtitle={`${inspectLead?.type} â€¢ ${inspectLead?.createdAt.slice(0, 10)}`}
      >
        {inspectLead && (
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div><strong>Contact:</strong> {inspectLead.fullName}</div>
              <div><strong>Designation:</strong> {inspectLead.designation}</div>
              <div><strong>Email:</strong> {inspectLead.email}</div>
              <div><strong>Phone:</strong> {inspectLead.phone}</div>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
              <strong className="block text-xs text-[var(--text-muted)] mb-1">Enquiry Message:</strong>
              {inspectLead.message}
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
};

/* ======================== 10. ACCOUNTS & CONTACTS ======================== */
export const AdminAccountsPage: React.FC = () => {
  const { state, saveAccount } = usePlatform();
  const { pushToast } = useToast();
  const [open, setOpen] = useState(false);
  const [orgName, setOrgName] = useState('');
  const [primaryContact, setPrimaryContact] = useState('');
  const [email, setEmail] = useState('');
  const [industry, setIndustry] = useState(state.industries[0]?.name ?? 'Technology & Media');

  const columns: ColumnDef<CustomerAccount>[] = [
    {
      key: 'org',
      header: 'Organization',
      sortable: true,
      sortValue: (a) => a.orgName,
      render: (a) => (
        <div>
          <p className="font-bold text-[var(--text-primary)]">{a.orgName}</p>
          <p className="text-[0.7rem] text-[var(--text-muted)]">{a.industry} &bull; {a.country}</p>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Primary Contact',
      render: (a) => (
        <div className="text-xs">
          <p className="font-semibold">{a.primaryContact}</p>
          <p className="text-[var(--text-muted)]">{a.email}</p>
        </div>
      ),
    },
    {
      key: 'tier',
      header: 'Account Tier',
      render: (a) => <StatusBadge tone={a.tier === 'Enterprise' ? 'crimson' : 'cyan'}>{a.tier}</StatusBadge>,
    },
    {
      key: 'seats',
      header: 'Seats',
      render: (a) => <span className="font-mono-telemetry">{a.seatsUsed} / {a.seatsTotal}</span>,
    },
    {
      key: 'spend',
      header: 'Lifetime Spend',
      sortable: true,
      sortValue: (a) => a.totalSpendUsd,
      align: 'right',
      render: (a) => <span className="font-mono-telemetry font-bold text-[var(--accent-emerald)]">${a.totalSpendUsd.toLocaleString()}</span>,
    },
  ];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    saveAccount({
      id: `acc-${Date.now()}`,
      orgName,
      primaryContact,
      email,
      designation: 'VP Strategy',
      industry,
      tier: 'Enterprise',
      country: 'Global',
      billingAddress: 'Corporate HQ',
      totalSpendUsd: 0,
      seatsTotal: 10,
      seatsUsed: 1,
      status: 'Active',
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setOpen(false);
    setOrgName('');
    setPrimaryContact('');
    setEmail('');
    pushToast({ title: 'Corporate Account Added', description: orgName });
  };

  return (
    <div className="space-y-6">
      <SeoHead title="Accounts & Contacts | UVMR Admin CRM" description="Enterprise buyer accounts." />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Enterprise Accounts &amp; Contacts</h1>
        <button type="button" onClick={() => setOpen(true)} className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">
          + Add Account
        </button>
      </div>
      <DataTable
        caption="Customer accounts"
        data={state.accounts}
        columns={columns}
        searchPlaceholder="Search accounts or contacts..."
        searchFilter={(a, q) => `${a.orgName} ${a.primaryContact} ${a.email}`.toLowerCase().includes(q)}
      />
      <ModalDialog open={open} onClose={() => setOpen(false)} title="Create Corporate Account">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Organization Name *</label>
            <input required value={orgName} onChange={(e) => setOrgName(e.target.value)} className="uvmr-input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Primary Contact *</label>
              <input required value={primaryContact} onChange={(e) => setPrimaryContact(e.target.value)} className="uvmr-input" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Email *</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="uvmr-input" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Industry</label>
            <select value={industry} onChange={(e) => setIndustry(e.target.value)} className="uvmr-select">
              {state.industries.map((i) => <option key={i.id}>{i.name}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border text-xs">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">Save Account</button>
          </div>
        </form>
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
                          pushToast({ title: 'Deal Moved', description: `${opp.title} â†’ ${e.target.value}` });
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

/* ======================== 12. ORDERS & TRANSACTIONS ======================== */
export const AdminOrdersPage: React.FC = () => {
  const { state, updateOrderStatus } = usePlatform();
  const { pushToast } = useToast();

  const columns: ColumnDef<Order>[] = [
    { key: 'num', header: 'Order #', render: (o) => <span className="font-mono-telemetry font-bold">{o.orderNumber}</span> },
    {
      key: 'buyer',
      header: 'Customer & Org',
      render: (o) => (
        <div className="text-xs">
          <p className="font-bold text-[var(--text-primary)]">{o.company}</p>
          <p className="text-[var(--text-muted)]">{o.customerName} &bull; {o.createdAt}</p>
        </div>
      ),
    },
    {
      key: 'report',
      header: 'Report & License',
      render: (o) => (
        <div className="text-xs max-w-[240px]">
          <p className="font-semibold truncate">{o.reportCode}: {o.reportTitle}</p>
          <p className="text-[var(--text-muted)]">{o.licenseTier} &bull; {o.paymentMethod}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount (USD)',
      sortable: true,
      sortValue: (o) => o.amountUsd,
      render: (o) => <span className="font-mono-telemetry font-bold">${o.amountUsd.toLocaleString()} ({o.displayAmount})</span>,
    },
    {
      key: 'status',
      header: 'Payment Status',
      render: (o) => (
        <select
          value={o.paymentStatus}
          onChange={(e) => {
            updateOrderStatus(o.id, e.target.value as Order['paymentStatus']);
            pushToast({ title: 'Order Updated', description: `${o.orderNumber} â†’ ${e.target.value}` });
          }}
          className="uvmr-select !w-auto !min-h-[32px] !py-1 text-xs font-semibold"
        >
          <option>Paid</option>
          <option>Invoice Sent</option>
          <option>Pending Wire</option>
          <option>Refunded</option>
        </select>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SeoHead title="Orders & Transactions | UVMR Admin" description="Track marketplace purchases and license keys." />
      <h1 className="text-2xl font-display font-bold">Orders &amp; Transactions</h1>
      <DataTable
        caption="Orders and transactions"
        data={state.orders}
        columns={columns}
        searchPlaceholder="Search by order #, company, report..."
        searchFilter={(o, q) => `${o.orderNumber} ${o.company} ${o.reportCode} ${o.reportTitle}`.toLowerCase().includes(q)}
      />
    </div>
  );
};

/* ======================== 13. LICENSING MANAGEMENT ======================== */
export const AdminLicensingPage: React.FC = () => {
  const { state, setCurrency } = usePlatform();
  return (
    <div className="space-y-6">
      <SeoHead title="Licensing & Currency Matrix | UVMR Admin" description="Global licensing rules and issued keys." />
      <h1 className="text-2xl font-display font-bold">Licensing Tiers &amp; Active Keys</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { tier: 'Single User License', seats: '1 Named Analyst Seat', rights: 'PDF + Excel non-transferable' },
          { tier: 'Multi-User License', seats: 'Up to 5 Corporate Seats', rights: 'Departmental sharing + PPT Deck' },
          { tier: 'Corporate Enterprise', seats: 'Unlimited Global Seats', rights: 'Global intranet + custom analyst brief' },
        ].map((l) => (
          <div key={l.tier} className="uvmr-card p-5 space-y-2">
            <KeyRound className="w-5 h-5 text-[var(--accent-crimson)]" />
            <h2 className="text-base font-display font-bold">{l.tier}</h2>
            <p className="text-xs font-semibold text-[var(--text-secondary)]">{l.seats}</p>
            <p className="text-xs text-[var(--text-muted)]">{l.rights}</p>
          </div>
        ))}
      </div>

      <div className="uvmr-card p-5 space-y-3">
        <h2 className="text-sm font-display font-bold">Active Multi-Currency Exchange Configuration</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(Object.keys(CURRENCY_CONFIG) as Array<keyof typeof CURRENCY_CONFIG>).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setCurrency(code)}
              className={cn(
                'p-3 rounded-xl border text-left',
                state.currency === code ? 'border-[var(--accent-crimson)] bg-[var(--accent-crimson-soft)]' : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
              )}
            >
              <span className="text-xs font-mono-telemetry font-bold block">{CURRENCY_CONFIG[code].label}</span>
              <span className="text-[0.7rem] text-[var(--text-muted)]">1 USD = {CURRENCY_CONFIG[code].rate} {code}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="uvmr-table-region">
        <table className="uvmr-table">
          <thead>
            <tr>
              <th>License Key</th>
              <th>Organization</th>
              <th>Report</th>
              <th>Tier</th>
              <th>Issued</th>
            </tr>
          </thead>
          <tbody>
            {state.orders.map((o) => (
              <tr key={o.id}>
                <td className="font-mono-telemetry font-bold text-[var(--text-secondary)]">{o.licenseKey}</td>
                <th className="font-semibold text-[var(--text-primary)]">{o.company}</th>
                <td>{o.reportCode}</td>
                <td><StatusBadge tone="emerald">{o.licenseTier}</StatusBadge></td>
                <td className="font-mono-telemetry text-xs">{o.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
