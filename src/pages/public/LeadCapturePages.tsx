import React, { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Download, FileText, Lock, ShieldCheck } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import { Breadcrumbs, StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import { SeoHead } from '../../components/seo/SeoHead';

export const LeadCaptureReportPage: React.FC<{ mode: 'sample' | 'brochure' }> = ({ mode }) => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { state, submitLead } = usePlatform();
  const { pushToast } = useToast();

  const report = state.reports.find((r) => r.slug === slug) ?? state.reports[0];
  const publisher = state.publishers.find((p) => p.id === report.publisherId);

  const [fullName, setFullName] = useState(state.session.authenticated ? state.session.name : '');
  const [email, setEmail] = useState(state.session.authenticated ? state.session.email : '');
  const [company, setCompany] = useState(state.session.authenticated ? state.session.organization : '');
  const [designation, setDesignation] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('United States');
  const [message, setMessage] = useState('');

  const isSample = mode === 'sample';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lead = submitLead({
      type: isSample ? 'Sample Request' : 'Brochure Download',
      reportId: report.id,
      reportCode: report.reportCode,
      reportTitle: report.title,
      publisherId: report.publisherId,
      fullName,
      email,
      company,
      designation,
      phone,
      country,
      message: message || `Requested ${isSample ? 'free evaluation sample' : 'PDF prospectus brochure'} for ${report.reportCode}.`,
    });
    pushToast({
      title: isSample ? 'Sample Request Logged' : 'Brochure Ready',
      description: `Reference #${lead.serialNo} routed to Admin CRM & Publisher Desk.`,
    });
    navigate(`/thank-you?type=${mode}&ref=REQ-${lead.serialNo}&report=${report.slug}`);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <SeoHead
        title={`${isSample ? 'Request Free Sample' : 'Download Brochure'} â€” ${report.title} | UVMR Group`}
        description={`Confidential corporate ${isSample ? 'sample request' : 'brochure download'} for ${report.title}.`}
      />

      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Reports', to: '/reports' },
          { label: report.reportCode, to: `/reports/${report.slug}` },
          { label: isSample ? 'Request Sample' : 'Download Brochure' },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <div className="lg:col-span-7 uvmr-card p-6 sm:p-8 space-y-6">
          <div>
            <StatusBadge tone="crimson">{isSample ? 'Evaluation Sample Desk' : 'Prospectus Brochure Access'}</StatusBadge>
            <h1 className="mt-2 text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">
              {isSample ? 'Request Free Sample Pages & Databook' : 'Download Executive Report Brochure'}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Protected by UVMRâ€™s Institutional Procurement Firewall. Your identity is never sold to unsolicited parties.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="lead-name" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Full Name *
                </label>
                <input
                  id="lead-name"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="uvmr-input"
                />
              </div>
              <div>
                <label htmlFor="lead-email" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Corporate Work Email *
                </label>
                <input
                  id="lead-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@enterprise.com"
                  className="uvmr-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="lead-company" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Company / Organization *
                </label>
                <input
                  id="lead-company"
                  required
                  autoComplete="organization"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Enterprise Holdings Ltd"
                  className="uvmr-input"
                />
              </div>
              <div>
                <label htmlFor="lead-desig" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Job Title / Designation *
                </label>
                <input
                  id="lead-desig"
                  required
                  autoComplete="organization-title"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  placeholder="VP Strategy / Procurement Lead"
                  className="uvmr-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="lead-phone" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Corporate Phone *
                </label>
                <input
                  id="lead-phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 019-2834"
                  className="uvmr-input"
                />
              </div>
              <div>
                <label htmlFor="lead-country" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Country / Region *
                </label>
                <select
                  id="lead-country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="uvmr-select"
                >
                  <option>United States</option>
                  <option>United Kingdom</option>
                  <option>India</option>
                  <option>Germany</option>
                  <option>Singapore</option>
                  <option>United Arab Emirates</option>
                  <option>Japan</option>
                  <option>Other Global</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="lead-msg" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Specific Scope or Custom Granularity Notes (Optional)
              </label>
              <textarea
                id="lead-msg"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell our analysts if you need specific country cutdowns, competitor splits, or Excel datasets..."
                className="uvmr-textarea"
              />
            </div>

            {state.settings.recaptchaEnabled && (
              <div className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[var(--accent-emerald)]" />
                  <span>Protected by reCAPTCHA Enterprise (Phase 1 Mock Verified)</span>
                </span>
                <span className="font-mono-telemetry text-[0.65rem]">READY</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[var(--accent-crimson)] text-white text-sm font-bold hover:bg-[var(--accent-crimson-hover)] transition-colors flex items-center justify-center gap-2"
            >
              {isSample ? <FileText className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              <span>{isSample ? 'Submit Confidential Sample Request' : 'Generate & Download Brochure'}</span>
            </button>
          </form>
        </div>

        {/* Summary Card */}
        <aside className="lg:col-span-5 uvmr-card p-6 space-y-5 bg-[var(--bg-elevated)]">
          <div className="flex items-start gap-3">
            <img
              src={report.coverImage}
              alt={report.title}
              className="w-20 h-20 rounded-xl object-cover border border-[var(--border-subtle)] shrink-0"
            />
            <div>
              <span className="text-[0.68rem] font-mono-telemetry font-bold text-[var(--accent-crimson)]">
                {report.reportCode}
              </span>
              <h2 className="text-base font-display font-bold text-[var(--text-primary)] leading-snug mt-0.5">
                {report.title}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-1">{publisher?.name || 'UVMR Research Studio'}</p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-xs">
            <div>
              <dt className="text-[var(--text-muted)]">Base ({report.baseYear})</dt>
              <dd className="font-mono-telemetry font-bold text-[var(--text-primary)] mt-0.5">{report.baseYearValue}</dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Forecast ({report.forecastYear})</dt>
              <dd className="font-mono-telemetry font-bold text-[var(--text-primary)] mt-0.5">{report.forecastValue}</dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">CAGR (Mock)</dt>
              <dd className="font-mono-telemetry font-bold text-[var(--accent-emerald)] mt-0.5">{report.cagr}</dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Pages</dt>
              <dd className="font-mono-telemetry font-bold text-[var(--text-primary)] mt-0.5">{report.pagesCount}</dd>
            </div>
          </dl>

          <div className="space-y-2 text-xs text-[var(--text-secondary)]">
            <p className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[var(--accent-emerald)]" />
              What You Receive:
            </p>
            <ul className="space-y-1.5 pl-1">
              <li>&bull; Complete Table of Contents &amp; Segment Taxonomy</li>
              <li>&bull; Sample Market Sizing Exhibits &amp; Chart Previews</li>
              <li>&bull; 4-Tier Research Methodology &amp; Primary Audit Notes</li>
              <li>&bull; Complimentary Analyst Scope Consultation</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};

export const ThankYouPage: React.FC = () => {
  const [params] = useSearchParams();
  const { state } = usePlatform();

  const type = params.get('type') || 'sample';
  const refCode = params.get('ref') || 'UVMR-REF';
  const reportSlug = params.get('report');
  const report = reportSlug ? state.reports.find((r) => r.slug === reportSlug) : undefined;

  const copyMap: Record<string, { title: string; subtitle: string }> = {
    sample: {
      title: 'Sample Request Received Confidentially',
      subtitle: 'Your evaluation sample request has been logged into the UVMR Commercial Desk & Publisher Queue.',
    },
    brochure: {
      title: 'Executive Brochure Prospectus Ready',
      subtitle: 'Your prospectus request is verified. You can review the report summary below or inspect the full report.',
    },
    order: {
      title: 'Institutional License Order Confirmed',
      subtitle: 'Your report license has been provisioned under your Customer Account deliverables.',
    },
    custom: {
      title: 'Custom Research Brief Logged',
      subtitle: 'A UVMR Principal Analyst will review your scoping parameters within 1 business day.',
    },
    contact: {
      title: 'Advisory Desk Inquiry Submitted',
      subtitle: 'Thank you for contacting UVMR Group. Your inquiry reference has been routed to our regional team.',
    },
  };

  const info = copyMap[type] ?? copyMap.sample;

  return (
    <div className="max-w-3xl mx-auto px-4 py-14 sm:py-20">
      <SeoHead title="Confirmation | UVMR Group" description="Request and order confirmation." robots="noindex, nofollow" />

      <div className="uvmr-card p-8 sm:p-10 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono-telemetry font-bold px-3 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
            Reference ID: {refCode}
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">{info.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-xl mx-auto">{info.subtitle}</p>
        </div>

        {report && (
          <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-left flex items-center justify-between gap-4">
            <div>
              <span className="text-[0.68rem] font-mono-telemetry text-[var(--accent-crimson)] font-bold">
                {report.reportCode}
              </span>
              <p className="text-sm font-bold text-[var(--text-primary)]">{report.title}</p>
            </div>
            <Link
              to={`/reports/${report.slug}`}
              className="px-3.5 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] text-xs font-semibold shrink-0"
            >
              Return to Report
            </Link>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {type === 'order' && (
            <Link
              to="/account/orders"
              className="px-5 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold"
            >
              View Purchased Reports &amp; License Key
            </Link>
          )}
          <Link
            to="/reports"
            className="px-5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-primary)]"
          >
            Continue Exploring Marketplace
          </Link>
          <Link
            to="/admin/leads"
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-crimson)] hover:underline"
          >
            Inspect in Admin CRM &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};
