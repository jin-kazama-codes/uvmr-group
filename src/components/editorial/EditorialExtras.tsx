import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Linkedin, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import type { AuthorProfile } from '../../types/domain';
import { usePlatform } from '../../store/PlatformStore';
import { useToast } from '../ui/UiPrimitives';

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export const ArticleAuthorCard: React.FC<{ author?: AuthorProfile }> = ({ author }) => {
  if (!author) return null;

  return (
    <section aria-label="Article Author" className="uvmr-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start sm:items-center gap-4 min-w-0">
        {author.image ? (
          <img
            src={author.image}
            alt={author.name}
            className="w-14 h-14 rounded-full object-cover border border-[var(--border-strong)] shrink-0"
          />
        ) : (
          <div className="w-14 h-14 rounded-full bg-[var(--accent-crimson-soft)] border border-[var(--accent-crimson)]/30 text-[var(--accent-crimson)] font-display font-bold text-base flex items-center justify-center shrink-0">
            {getInitials(author.name)}
          </div>
        )}

        <div className="min-w-0 space-y-0.5">
          <span className="text-[0.65rem] font-bold uppercase tracking-widest text-[var(--accent-crimson)] block">
            Author
          </span>
          <Link
            to={`/authors/${author.slug}`}
            className="text-base font-display font-bold text-[var(--text-primary)] hover:text-[var(--accent-crimson)] hover:underline inline-block"
          >
            {author.name}
          </Link>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {author.designation}
            {author.company ? ` • ${author.company}` : ''}
          </p>
          {author.tagline && (
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-1">{author.tagline}</p>
          )}
        </div>
      </div>

      <a
        href={author.linkedInUrl || 'https://www.linkedin.com'}
        target="_blank"
        rel="noopener noreferrer"
        className="px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs font-semibold text-[#0A66C2] hover:bg-[#0A66C2] hover:text-white hover:border-[#0A66C2] inline-flex items-center justify-center gap-2 shrink-0 transition-colors"
      >
        <Linkedin className="w-4 h-4" />
        <span>Connect on LinkedIn</span>
      </a>
    </section>
  );
};

const COUNTRY_CODES = [
  { code: '+1', label: '+1 (US/CA)' },
  { code: '+44', label: '+44 (UK)' },
  { code: '+91', label: '+91 (IN)' },
  { code: '+65', label: '+65 (SG)' },
  { code: '+49', label: '+49 (DE)' },
  { code: '+33', label: '+33 (FR)' },
  { code: '+971', label: '+971 (UAE)' },
  { code: '+81', label: '+81 (JP)' },
  { code: '+61', label: '+61 (AU)' },
];

const COUNTRIES = [
  'United States',
  'United Kingdom',
  'India',
  'Singapore',
  'Germany',
  'France',
  'United Arab Emirates',
  'Japan',
  'Australia',
  'Canada',
  'Switzerland',
  'Netherlands',
  'Other',
];

export const EditorialContactSection: React.FC<{
  source: 'Insights' | 'Blogs';
  articleTitle?: string;
}> = ({ source, articleTitle }) => {
  const { submitLead } = usePlatform();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [designation, setDesignation] = useState('');
  const [phoneCode, setPhoneCode] = useState('+1');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [inquiryType, setInquiryType] = useState('Report & Sample Request');
  const [message, setMessage] = useState('');
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaError, setCaptchaError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaVerified) {
      setCaptchaError('Please complete the security verification before submitting.');
      return;
    }
    setCaptchaError('');
    const formattedPhone = phone.trim() ? `${phoneCode} ${phone.trim()}` : '';
    const lead = submitLead({
      type: source,
      reportTitle: articleTitle ? `${source}: ${articleTitle}` : `${source} Listing Page`,
      fullName,
      email,
      company,
      designation,
      phone: formattedPhone,
      country,
      message: `[${source} • ${inquiryType}] ${message}`,
    });
    pushToast({ title: 'Message Sent', description: `Ticket #${lead.serialNo} tagged as ${source} in CRM.` });
    navigate(`/thank-you?type=contact&ref=MSG-${lead.serialNo}`);
  };

  return (
    <section aria-label="Contact Us" className="pt-6 border-t border-[var(--border-subtle)]">
      <div className="uvmr-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-[var(--shadow-lg)]">
        {/* Left Panel: Contact Us Heading & UVMR Contact Details */}
        <div className="lg:col-span-5 bg-[var(--accent-navy)] text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[0.68rem] font-bold uppercase tracking-widest text-rose-300">
              UVMR Group — Contact Desk
            </span>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">Contact Us</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Reach out to our team for report recommendations, sample requests, enterprise licensing, or publisher
              partnership inquiries.
            </p>
          </div>

          <div className="space-y-4 text-xs">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0 text-rose-300">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <p className="text-slate-300 font-semibold">Direct Email</p>
                <a href="mailto:contact@uvmrgroup.com" className="font-bold text-white hover:text-rose-300 hover:underline">
                  contact@uvmrgroup.com
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0 text-rose-300">
                <Phone className="w-4 h-4" />
              </div>
              <div className="space-y-0.5 font-mono-telemetry text-slate-200">
                <p className="font-sans font-semibold text-slate-300">Regional Desks</p>
                <p>UK: +44 20 7946 0821</p>
                <p>US: +1 212 555 0194</p>
                <p>IN: +91 124 419 8200</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0 text-rose-300">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="text-slate-300">
                <p className="font-semibold text-white">Global Presence</p>
                <p>London • New York • Gurugram • Singapore</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Embedded Contact Us Form */}
        <div className="lg:col-span-7 bg-[var(--bg-elevated)] p-6 sm:p-8">
          <h3 className="text-lg font-display font-bold text-[var(--text-primary)] mb-4">
            Send a Confidential Inquiry
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor={`ed-name-${source}`} className="block text-xs font-semibold mb-1">
                  Full Name *
                </label>
                <input
                  id={`ed-name-${source}`}
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="uvmr-input"
                />
              </div>
              <div>
                <label htmlFor={`ed-email-${source}`} className="block text-xs font-semibold mb-1">
                  Corporate Email *
                </label>
                <input
                  id={`ed-email-${source}`}
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="uvmr-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor={`ed-comp-${source}`} className="block text-xs font-semibold mb-1">
                  Company Name *
                </label>
                <input
                  id={`ed-comp-${source}`}
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="uvmr-input"
                />
              </div>
              <div>
                <label htmlFor={`ed-des-${source}`} className="block text-xs font-semibold mb-1">
                  Job Title *
                </label>
                <input
                  id={`ed-des-${source}`}
                  required
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="uvmr-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor={`ed-phone-${source}`} className="block text-xs font-semibold mb-1">
                  Phone Number (Optional)
                </label>
                <div className="flex gap-2">
                  <select
                    aria-label="Country code"
                    value={phoneCode}
                    onChange={(e) => setPhoneCode(e.target.value)}
                    className="uvmr-select !w-[115px] shrink-0 text-xs"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    id={`ed-phone-${source}`}
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="uvmr-input flex-1"
                  />
                </div>
              </div>
              <div>
                <label htmlFor={`ed-country-${source}`} className="block text-xs font-semibold mb-1">
                  Country / Region *
                </label>
                <select
                  id={`ed-country-${source}`}
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="uvmr-select"
                >
                  <option value="">Select Country / Region</option>
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor={`ed-type-${source}`} className="block text-xs font-semibold mb-1">
                Inquiry Type *
              </label>
              <select
                id={`ed-type-${source}`}
                required
                value={inquiryType}
                onChange={(e) => setInquiryType(e.target.value)}
                className="uvmr-select"
              >
                <option value="Report & Sample Request">Report &amp; Sample Request</option>
                <option value="Enterprise Licensing">Enterprise Licensing</option>
                <option value="General Inquiry">General Inquiry</option>
              </select>
            </div>

            <div>
              <label htmlFor={`ed-msg-${source}`} className="block text-xs font-semibold mb-1">
                How can we help you? *
              </label>
              <textarea
                id={`ed-msg-${source}`}
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share the market topic, report title, or details of your inquiry..."
                className="uvmr-textarea"
              />
            </div>

            {/* Anti-Spam CAPTCHA Verification */}
            <div className="space-y-1.5">
              <div className="p-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)]/60 flex items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-[var(--text-primary)] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={captchaVerified}
                    onChange={(e) => {
                      setCaptchaVerified(e.target.checked);
                      if (e.target.checked) setCaptchaError('');
                    }}
                    className="w-4 h-4 accent-[var(--accent-crimson)]"
                  />
                  <span>I am not a robot (Human Verification)</span>
                </label>
                <span className="inline-flex items-center gap-1 text-[0.68rem] font-mono-telemetry text-[var(--text-muted)]">
                  <ShieldCheck className="w-4 h-4 text-[var(--accent-emerald)]" />
                  Anti-Spam Protected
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
              className="w-full min-h-[46px] rounded-xl bg-[var(--accent-crimson)] text-white text-sm font-bold hover:bg-[var(--accent-crimson-hover)] transition-colors"
            >
              Submit Inquiry
            </button>

            <p className="text-[0.72rem] text-[var(--text-muted)] text-center leading-relaxed">
              All inquiries are handled in strict confidence. By submitting this form, you agree to our{' '}
              <Link to="/privacy-policy" className="underline hover:text-[var(--text-primary)]">
                Privacy Policy
              </Link>
              . We respond within 1 business day.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
};
