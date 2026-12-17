import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Compass,
  FileSearch,
  FlaskConical,
  Globe2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import { Breadcrumbs, StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import { PlatformArchitectureSection } from '../../components/visuals/PlatformArchitectureSection';
import { SeoHead } from '../../components/seo/SeoHead';

export const CustomResearchPage: React.FC = () => {
  const { state, submitLead } = usePlatform();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [designation, setDesignation] = useState('');
  const [phone, setPhone] = useState('');
  const [sector, setSector] = useState(state.industries[0]?.name ?? 'Transportation & Logistics');
  const [engagementType, setEngagementType] = useState('Market Entry & TAM Sizing');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lead = submitLead({
      type: 'Custom Research',
      fullName,
      email,
      company,
      designation,
      phone,
      country: 'Global',
      message: `[${engagementType} | ${sector}] ${message}`,
    });
    pushToast({
      title: 'Custom Research Brief Logged',
      description: `Reference #${lead.serialNo} assigned to UVMR Principal Analyst Desk.`,
    });
    navigate(`/thank-you?type=custom&ref=CR-${lead.serialNo}`);
  };

  return (
    <div className="space-y-12 py-8 sm:py-12">
      <SeoHead
        title="Custom Market Research & Bespoke Intelligence | UVMR Group"
        description="Commission proprietary market sizing, primary supply-chain interviews, competitive intelligence, and commercial due diligence through UVMR Research Studio."
        canonical="https://uvmrgroup.com/custom-research"
      />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Custom Research' }]} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-6">
            <StatusBadge tone="crimson">
              <FlaskConical className="w-3.5 h-3.5" /> Powered by UVMR Research Studio
            </StatusBadge>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-[var(--text-primary)] leading-tight tracking-tight">
              Bespoke Primary Research &amp; Commercial Due Diligence
            </h1>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed">
              When off-the-shelf syndicated studies lack the country granularity, SKU segmentation, or primary interview
              depth your investment committee requires, UVMR Research Studio delivers custom econometric reports in 2–5 weeks.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: 'Market Entry & TAM/SAM/SOM',
                  desc: 'Bottom-up pricing, unit volume, and regulatory clearance roadmaps by country.',
                },
                {
                  title: 'Commercial Due Diligence',
                  desc: 'Confidential customer/supplier blind interviews for PE/VC M&A transactions.',
                },
                {
                  title: 'Supply Chain & Cost Benchmarking',
                  desc: 'Tier-2/3 vendor audits, BOM margin breakdowns, and nearshoring sensitivity models.',
                },
                {
                  title: 'Competitive Intelligence War-Gaming',
                  desc: 'Product roadmap tracking, patent filing velocity, and distributor channel share.',
                },
              ].map((card) => (
                <div key={card.title} className="uvmr-card p-5 space-y-1.5">
                  <h2 className="text-sm font-display font-bold text-[var(--text-primary)]">{card.title}</h2>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 uvmr-card p-6 sm:p-8 space-y-5 bg-[var(--bg-elevated)]">
            <div className="space-y-1">
              <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">
                Submit Project Scoping Brief
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Protected under strict institutional NDA &amp; procurement firewall.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cr-name" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Full Name *
                  </label>
                  <input id="cr-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="uvmr-input" />
                </div>
                <div>
                  <label htmlFor="cr-email" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Work Email *
                  </label>
                  <input id="cr-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="uvmr-input" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cr-company" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Organization *
                  </label>
                  <input id="cr-company" required value={company} onChange={(e) => setCompany(e.target.value)} className="uvmr-input" />
                </div>
                <div>
                  <label htmlFor="cr-desig" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Designation *
                  </label>
                  <input id="cr-desig" required value={designation} onChange={(e) => setDesignation(e.target.value)} className="uvmr-input" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="cr-phone" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Phone *
                  </label>
                  <input id="cr-phone" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="uvmr-input" />
                </div>
                <div>
                  <label htmlFor="cr-sector" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Target Sector
                  </label>
                  <select id="cr-sector" value={sector} onChange={(e) => setSector(e.target.value)} className="uvmr-select">
                    {state.industries.map((i) => (
                      <option key={i.id}>{i.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="cr-eng" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Engagement Model
                  </label>
                  <select id="cr-eng" value={engagementType} onChange={(e) => setEngagementType(e.target.value)} className="uvmr-select">
                    <option>Market Entry &amp; TAM Sizing</option>
                    <option>Commercial Due Diligence</option>
                    <option>Supply Chain Audit</option>
                    <option>Competitor Benchmarking</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="cr-scope" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Research Objectives, Geographies &amp; Timeline *
                </label>
                <textarea
                  id="cr-scope"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe target geographies, horizon (e.g. 2026–2032), key questions, and desired deliverables..."
                  className="uvmr-textarea"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[var(--accent-crimson)] text-white text-sm font-bold hover:bg-[var(--accent-crimson-hover)] flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Request Custom Scoping Proposal</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AboutUsPage: React.FC = () => (
  <div className="space-y-12 py-8 sm:py-12">
    <SeoHead
      title="About Us | UVMR Group — Institutional B2B Market Research Platform"
      description="Learn how UVMR Group solves market research fragmentation via our 4-stage publisher vetting protocol and UVMR Research Studio."
      canonical="https://uvmrgroup.com/about-us"
    />

    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About Us' }]} />

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <StatusBadge tone="neutral">Universal View Market Research Group</StatusBadge>
          <h1 className="text-3xl sm:text-5xl font-display font-bold text-[var(--text-primary)] leading-tight tracking-tight">
            The Unified Platform for Independent Market Intelligence
          </h1>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed">
            Universal View Market Research Group (UVMR Group) is an authorized Publisher Partner for the world&apos;s
            leading market research firms. We bring independent, syndicated industry reports from top global publishers
            together on one unified platform. Our goal is to help business leaders, strategy teams, and decision-makers
            find, compare, and acquire reliable market intelligence without the hassle of navigating dozens of separate
            websites.
          </p>
        </div>
        <div className="lg:col-span-5">
          <div className="rounded-2xl overflow-hidden border border-[var(--border-strong)] shadow-[var(--shadow-lg)]">
            <img
              src="/assets/images/uvmr-partner-banner.jpeg"
              alt="UVMR Group Publisher Partner Identity"
              className="w-full h-auto object-cover"
            />
          </div>
        </div>
      </section>

      {/* Fragmented vs Neutral Comparison */}
      <section className="space-y-6">
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">
          Simplifying How Businesses Buy Market Research
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="uvmr-card p-6 space-y-3 border-t-4 border-t-[var(--accent-crimson)]">
            <h3 className="text-lg font-display font-bold text-[var(--text-primary)]">
              The Old Way (Fragmented Search)
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>&bull; Spending days searching across dozens of separate publisher websites.</li>
              <li>&bull; Struggling to compare report scopes, methodologies, and pricing on your own.</li>
              <li>&bull; Dealing with multiple sales teams and repeated inquiry forms.</li>
            </ul>
          </div>
          <div className="uvmr-card p-6 space-y-3 border-t-4 border-t-[var(--accent-emerald)]">
            <h3 className="text-lg font-display font-bold text-[var(--text-primary)]">
              The UVMR Way (One Unified Platform)
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>&bull; Direct access to independent reports from top global research publishers in one place.</li>
              <li>&bull; Clear, unbiased guidance to help you pick the right report for your goals.</li>
              <li>&bull; Single point of contact with transparent licensing and strict confidentiality.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4-Step Publisher Selection Process */}
      <section className="space-y-6">
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">
          Our 4-Step Publisher Selection Process
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: ShieldCheck,
              title: '1. Publisher Background Check',
              desc: "We verify each research firm's industry standing, track record, and market reputation before onboarding them onto our platform.",
            },
            {
              icon: FileSearch,
              title: '2. Methodology Review',
              desc: "We review each publisher's stated research approach, data sources, and forecasting practices to ensure dependable analysis.",
            },
            {
              icon: Compass,
              title: '3. Scope & Sample Evaluation',
              desc: 'We evaluate sample reports, table of contents depth, segment coverage, and forecast timelines to confirm clarity and relevance.',
            },
            {
              icon: CheckCircle2,
              title: '4. Official Publisher Partnership',
              desc: 'We enter into formal partner agreements so every report you receive is genuine, unmodified, and backed by official publisher licensing.',
            },
          ].map((stage) => {
            const Icon = stage.icon;
            return (
              <div key={stage.title} className="uvmr-card p-5 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--accent-crimson)] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-display font-bold text-[var(--text-primary)]">{stage.title}</h3>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{stage.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* What We Do */}
      <section className="space-y-6">
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">
          What We Do
        </h2>
        <div className="uvmr-card p-6 sm:p-8 space-y-4 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          <p>
            UVMR Group operates strictly as an authorized Publisher Partner for established market research firms
            worldwide. Rather than promoting a single viewpoint, we provide a unified catalog of independent syndicated
            reports from top global publishers across 15 major industries, including Healthcare, Technology, Automotive,
            BFSI, Energy, and Consumer Goods.
          </p>
          <p>
            Whether you need market sizing, competitive analysis, or regional growth forecasts, our team helps you
            locate the most relevant published report, request sample pages, and complete your purchase smoothly under
            official publisher licensing.
          </p>
        </div>
      </section>

      {/* Our Mission & Vision */}
      <section className="space-y-6">
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">
          Our Mission &amp; Vision
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="uvmr-card p-6 space-y-3 border-t-4 border-t-[var(--accent-crimson)]">
            <h3 className="text-lg font-display font-bold text-[var(--text-primary)]">Our Mission</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              To make credible, independent global market intelligence accessible from one unified and transparent
              platform, empowering organizations to make confident, data-backed decisions without wasting time
              navigating a fragmented industry.
            </p>
          </div>
          <div className="uvmr-card p-6 space-y-3 border-t-4 border-t-[var(--accent-emerald)]">
            <h3 className="text-lg font-display font-bold text-[var(--text-primary)]">Our Vision</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              To become the most trusted global bridge between top market research publishers and corporate
              decision-makers, known for independence, clarity, and seamless service.
            </p>
          </div>
        </div>
      </section>
    </div>

    <PlatformArchitectureSection />
  </div>
);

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

export const ContactUsPage: React.FC = () => {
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
      type: inquiryType === 'Report & Sample Request' ? 'Sample Request' : 'Contact Inquiry',
      fullName,
      email,
      company,
      designation,
      phone: formattedPhone,
      country,
      message: `[${inquiryType}] ${message}`,
    });
    pushToast({ title: 'Message Sent', description: `Ticket #${lead.serialNo} logged in CRM.` });
    navigate(`/thank-you?type=contact&ref=MSG-${lead.serialNo}`);
  };

  return (
    <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <SeoHead
        title="Contact Advisory & Procurement Desk | UVMR Group"
        description="Reach UVMR Group regional intelligence desks in London, New York, Singapore, and New Delhi / Gurugram."
        canonical="https://uvmrgroup.com/contact-us"
      />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Contact Us' }]} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <StatusBadge tone="crimson">UVMR Group - Contact Desk</StatusBadge>
            <h1 className="mt-2 text-3xl font-display font-bold text-[var(--text-primary)]">Contact UVMR Group</h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Reach out to our team for report recommendations, sample requests, enterprise licensing, or publisher
              partnership inquiries.
            </p>
          </div>

          <div className="space-y-3">
            {[
              { city: 'London (EMEA HQ)', addr: '30 St Mary Axe, London EC3A 8BF, UK', phone: '+44 20 7946 0821' },
              { city: 'New York (Americas)', addr: 'One World Trade Center, Suite 8500, NY 10007', phone: '+1 212 555 0194' },
              { city: 'Gurugram / New Delhi (APAC Studio)', addr: 'DLF CyberHub Phase III, Gurugram 122002', phone: '+91 124 419 8200' },
              { city: 'Singapore (ASEAN Desk)', addr: 'Marina Bay Financial Centre Tower 2, 018983', phone: '+65 6812 9400' },
            ].map((office) => (
              <div key={office.city} className="uvmr-card p-4 space-y-1">
                <h2 className="text-sm font-display font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[var(--accent-crimson)]" /> {office.city}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">{office.addr}</p>
                <p className="text-xs font-mono-telemetry text-[var(--text-secondary)] flex items-center gap-1.5">
                  <Phone className="w-3 h-3" /> {office.phone}
                </p>
              </div>
            ))}
          </div>

          <div className="uvmr-card p-4 flex items-center gap-3 text-xs">
            <Mail className="w-4 h-4 text-[var(--accent-crimson)] shrink-0" />
            <span>
              Direct Email:{' '}
              <a href="mailto:contact@uvmrgroup.com" className="font-bold text-[var(--text-primary)] hover:text-[var(--accent-crimson)] hover:underline">
                contact@uvmrgroup.com
              </a>
            </span>
          </div>
        </div>

        <div className="lg:col-span-7 uvmr-card p-6 sm:p-8 bg-[var(--bg-elevated)]">
          <h2 className="text-xl font-display font-bold text-[var(--text-primary)] mb-4">Send a Confidential Inquiry</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cnt-name" className="block text-xs font-semibold mb-1">Full Name *</label>
                <input id="cnt-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="uvmr-input" />
              </div>
              <div>
                <label htmlFor="cnt-email" className="block text-xs font-semibold mb-1">Corporate Email *</label>
                <input id="cnt-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="uvmr-input" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cnt-comp" className="block text-xs font-semibold mb-1">Company Name *</label>
                <input id="cnt-comp" required value={company} onChange={(e) => setCompany(e.target.value)} className="uvmr-input" />
              </div>
              <div>
                <label htmlFor="cnt-des" className="block text-xs font-semibold mb-1">Job Title *</label>
                <input id="cnt-des" required value={designation} onChange={(e) => setDesignation(e.target.value)} className="uvmr-input" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cnt-phone" className="block text-xs font-semibold mb-1">Phone Number (Optional)</label>
                <div className="flex gap-2">
                  <select
                    aria-label="Country code"
                    value={phoneCode}
                    onChange={(e) => setPhoneCode(e.target.value)}
                    className="uvmr-select !w-[115px] shrink-0 text-xs"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>{c.label}</option>
                    ))}
                  </select>
                  <input id="cnt-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="uvmr-input flex-1" />
                </div>
              </div>
              <div>
                <label htmlFor="cnt-country" className="block text-xs font-semibold mb-1">Country / Region *</label>
                <select
                  id="cnt-country"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="uvmr-select"
                >
                  <option value="">Select Country / Region</option>
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="cnt-type" className="block text-xs font-semibold mb-1">Inquiry Type *</label>
              <select
                id="cnt-type"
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
              <label htmlFor="cnt-msg" className="block text-xs font-semibold mb-1">How can we help you? *</label>
              <textarea
                id="cnt-msg"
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

            <button type="submit" className="w-full min-h-[46px] rounded-xl bg-[var(--accent-crimson)] text-white text-sm font-bold hover:bg-[var(--accent-crimson-hover)] transition-colors">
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
    </div>
  );
};

export const LegalPage: React.FC<{ docType: 'privacy' | 'terms' | 'security' }> = ({ docType }) => {
  const docs = {
    privacy: {
      title: 'Privacy Policy & GDPR / Global Data Governance',
      badge: 'Data Protection Notice',
      sections: [
        {
          h: '1. Institutional Confidentiality & Procurement Firewall',
          p: 'UVMR Group processes corporate contact data strictly to fulfill report licensing, sample evaluation, and custom research engagements. Search history and report inquiries remain compartmentalized from third-party publishers unless an authorized delivery requires license registration.',
        },
        {
          h: '2. Cookies & Local Preferences',
          p: 'We store essential UI state (color-scheme preference, currency selection, and active workspace session) using browser localStorage. No invasive third-party advertising trackers are permitted.',
        },
      ],
    },
    terms: {
      title: 'Terms of Service & Enterprise Licensing Boundaries',
      badge: 'Commercial Governance',
      sections: [
        {
          h: '1. License Tier Scope (Single, Multi-User, Enterprise)',
          p: 'Single User licenses permit access by one named analyst without internal network redistribution. Multi-User covers up to five named corporate seats. Corporate Enterprise grants global subsidiary intranet access.',
        },
        {
          h: '2. Intellectual Property & Authorized Redistribution',
          p: 'All reports remain the copyrighted intellectual property of the respective vetted publisher or UVMR Research Studio. External publication requires prior written attribution.',
        },
      ],
    },
    security: {
      title: 'Security, Confidentiality & Verification Standards',
      badge: 'Trust & Compliance',
      sections: [
        {
          h: '1. Zero-Leakage Buyer Identity Protection',
          p: 'Strategy teams conducting M&A due diligence utilize UVMR as an anonymous procurement buffer prior to licensing execution.',
        },
        {
          h: '2. Role-Based Access Isolation',
          p: 'Public Marketplace, Customer Portal, Publisher Partner Portal, Research Studio, and Admin CRM enforce clear role separation and audit logging.',
        },
      ],
    },
  }[docType];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <SeoHead title={`${docs.title} | UVMR Group`} description={docs.title} />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: docs.title }]} />
      <div className="uvmr-card p-6 sm:p-10 space-y-6">
        <div className="space-y-2 border-b border-[var(--border-subtle)] pb-5">
          <StatusBadge tone="emerald">
            <Lock className="w-3 h-3" /> {docs.badge}
          </StatusBadge>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">{docs.title}</h1>
          <p className="text-xs font-mono-telemetry text-[var(--text-muted)]">Effective: December 2026 &bull; Phase 1 Governance</p>
        </div>
        {docs.sections.map((s) => (
          <section key={s.h} className="space-y-2">
            <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">{s.h}</h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{s.p}</p>
          </section>
        ))}
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 py-16 sm:py-24 text-center space-y-6">
    <SeoHead title="404 — Intelligence Page Not Found | UVMR Group" description="Requested page not found." robots="noindex, nofollow" />
    <span className="inline-block px-3 py-1 rounded-full bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)] font-mono-telemetry text-xs font-bold">
      HTTP 404 &bull; ROUTE NOT FOUND
    </span>
    <h1 className="text-3xl sm:text-5xl font-display font-bold text-[var(--text-primary)]">
      Report or Page Not Found
    </h1>
    <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-lg mx-auto">
      The requested market report, publisher storefront, or workspace route could not be located.
    </p>
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Link to="/" className="px-5 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">
        Return Home
      </Link>
      <Link to="/reports" className="px-5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold">
        Explore Reports Catalogue
      </Link>
      <Link to="/search" className="px-5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold">
        Global Search
      </Link>
    </div>
  </div>
);

export const ErrorFallbackPage: React.FC<{ message?: string; onReset?: () => void }> = ({ message, onReset }) => (
  <div className="min-h-[70dvh] flex flex-col items-center justify-center px-4 text-center space-y-5">
    <Globe2 className="w-12 h-12 text-[var(--accent-crimson)]" />
    <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">
      Unexpected Application State
    </h1>
    <p className="text-sm text-[var(--text-muted)] max-w-md">
      {message || 'A rendering interruption occurred. You can safely return home or reset local session cache.'}
    </p>
    <div className="flex flex-wrap gap-3">
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="px-5 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold"
        >
          Recover View
        </button>
      )}
      <Link to="/" className="px-5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold">
        Go to UVMR Home
      </Link>
    </div>
  </div>
);
