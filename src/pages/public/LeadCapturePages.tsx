import React, { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Download, FileText, MessageSquare, RefreshCw, ShieldCheck } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import { Breadcrumbs, StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import { SeoHead } from '../../components/seo/SeoHead';

const generateCaptchaCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
};

export const LeadCaptureReportPage: React.FC<{ mode: 'sample' | 'brochure' | 'inquire' }> = ({ mode }) => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { state, submitLead } = usePlatform();
  const { pushToast } = useToast();

  const report = state.reports.find((r) => r.slug === slug) ?? state.reports[0];
  const publisher = state.publishers.find((p) => p.id === report.publisherId);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [designation, setDesignation] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [message, setMessage] = useState('');
  const [captchaCode, setCaptchaCode] = useState(() => generateCaptchaCode());
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState('');

  const isSample = mode === 'sample';
  const isInquire = mode === 'inquire';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setCaptchaError('Please enter the correct security verification code before submitting.');
      return;
    }
    setCaptchaError('');
    const lead = submitLead({
      type: isSample ? 'Sample Request' : isInquire ? 'Contact Inquiry' : 'Brochure Download',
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
      message:
        message ||
        `Requested ${
          isSample ? 'free evaluation sample' : isInquire ? 'pre-purchase inquiry' : 'PDF prospectus brochure'
        } for ${report.reportCode}.`,
    });
    pushToast({
      title: isSample ? 'Sample Request Logged' : isInquire ? 'Inquiry Submitted' : 'Brochure Ready',
      description: `Reference #${lead.serialNo} routed to Admin CRM & Publisher Desk.`,
    });
    navigate(`/thank-you?type=${mode}&ref=REQ-${lead.serialNo}&report=${report.slug}`);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <SeoHead
        title={`${isSample ? 'Request Free Sample' : isInquire ? 'Inquire Before Buying' : 'Download Brochure'} — ${report.title} | UVMR Group`}
        description={`Confidential corporate ${
          isSample ? 'sample request' : isInquire ? 'pre-purchase inquiry' : 'brochure download'
        } for ${report.title}.`}
      />

      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Reports', to: '/reports' },
          {
            label:
              report.shortName ||
              report.title
                .replace(/\s+Size,\s*Share,\s*Growth\s*&\s*Forecast$/i, '')
                .replace(/\s*[:—|].*$/, '')
                .trim(),
            to: `/reports/${report.slug}`,
          },
          { label: isSample ? 'Request Sample' : isInquire ? 'Inquire Before Buying' : 'Download Brochure' },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <div className="lg:col-span-7 uvmr-card p-6 sm:p-8 space-y-6">
          <div>
            <StatusBadge tone="crimson">
              {isSample ? 'FREE REPORT SAMPLE' : isInquire ? 'Pre-Purchase Advisory Desk' : 'Prospectus Brochure Access'}
            </StatusBadge>
            <h1 className="mt-2 text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">
              {isSample
                ? 'Request a Free Report Sample'
                : isInquire
                  ? 'Inquire Before Buying'
                  : 'Download Executive Report Brochure'}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              {isSample
                ? 'Complete the form below to receive sample pages and the table of contents for this report. All inquiry details are handled confidentially.'
                : 'Protected by UVMR’s Institutional Procurement Firewall. Your identity is never sold to unsolicited parties.'}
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
                  className="uvmr-input"
                />
              </div>
              <div>
                <label htmlFor="lead-email" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Work Email *
                </label>
                <input
                  id="lead-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="uvmr-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="lead-company" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Company Name *
                </label>
                <input
                  id="lead-company"
                  required
                  autoComplete="organization"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="uvmr-input"
                />
              </div>
              <div>
                <label htmlFor="lead-desig" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Job Title *
                </label>
                <input
                  id="lead-desig"
                  required
                  autoComplete="organization-title"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="uvmr-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="lead-phone" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Phone Number (Optional)
                </label>
                <input
                  id="lead-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="uvmr-input"
                />
              </div>
              <div>
                <label htmlFor="lead-country" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Country *
                </label>
                <input
                  id="lead-country"
                  type="text"
                  required
                  autoComplete="country-name"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="uvmr-input"
                />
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
                className="uvmr-textarea"
              />
            </div>

            {/* Captcha Code Verification */}
            <div className="space-y-1.5">
              <label htmlFor="lead-captcha" className="block text-xs font-semibold text-[var(--text-secondary)]">
                Security Verification (Enter Captcha Code) *
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 p-3 rounded-xl bg-[var(--bg-subtle)]/70 border border-[var(--border-strong)]">
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    aria-label="Captcha code"
                    className="px-3.5 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-strong)] font-mono-telemetry text-sm font-bold tracking-[0.28em] text-[var(--text-primary)] select-none line-through decoration-[var(--accent-crimson)]/40"
                  >
                    {captchaCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCaptchaCode(generateCaptchaCode());
                      setCaptchaInput('');
                      setCaptchaError('');
                    }}
                    title="Refresh captcha code"
                    aria-label="Refresh captcha code"
                    className="p-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
                <input
                  id="lead-captcha"
                  type="text"
                  required
                  value={captchaInput}
                  onChange={(e) => {
                    setCaptchaInput(e.target.value);
                    if (captchaError) setCaptchaError('');
                  }}
                  className="uvmr-input !min-h-[38px] font-mono-telemetry uppercase tracking-widest flex-1"
                />
                <span className="hidden sm:inline-flex items-center gap-1 text-[0.68rem] font-mono-telemetry text-[var(--text-muted)] shrink-0">
                  <ShieldCheck className="w-4 h-4 text-[var(--accent-emerald)]" />
                  Verified
                </span>
              </div>
              {captchaError && (
                <p role="alert" className="text-xs font-semibold text-[var(--accent-crimson)]">
                  {captchaError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[var(--accent-crimson)] text-white text-sm font-bold hover:bg-[var(--accent-crimson-hover)] transition-colors flex items-center justify-center gap-2"
            >
              {isSample ? <FileText className="w-4 h-4" /> : isInquire ? <MessageSquare className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              <span>
                {isSample
                  ? 'Submit Sample Request'
                  : isInquire
                    ? 'Submit Pre-Purchase Inquiry'
                    : 'Generate & Download Brochure'}
              </span>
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

  const copyMap: Record<string, { title: string; subtitle?: string }> = {
    sample: {
      title: 'Sample Request Received',
      subtitle:
        'Thank you for your request. Our team has received your details and will send the report sample to your work email shortly.',
    },
    inquire: {
      title: 'Pre-Purchase Inquiry Received',
      subtitle: 'Thank you for your inquiry. Our team will review your requirements and respond shortly.',
    },
    brochure: {
      title: 'Executive Brochure Prospectus Ready',
    },
    order: {
      title: 'Institutional License Order Confirmed',
    },
    custom: {
      title: 'Custom Research Brief Logged',
    },
    contact: {
      title: 'Advisory Desk Inquiry Submitted',
      subtitle: 'Thank you for contacting UVMR Group. Our team will respond within 1 business day.',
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

        <div className="space-y-2.5">
          <span className="text-xs font-mono-telemetry font-bold px-3 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
            Reference ID: {refCode}
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">{info.title}</h1>
          {info.subtitle && (
            <p className="text-sm text-[var(--text-muted)] max-w-lg mx-auto leading-relaxed">
              {info.subtitle}
            </p>
          )}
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
            to="/"
            className="px-5 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold hover:bg-[var(--accent-crimson-hover)] transition-colors"
          >
            Back to Home
          </Link>
          <Link
            to="/industries"
            className="px-5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            Browse Industries
          </Link>
        </div>
      </div>
    </div>
  );
};
