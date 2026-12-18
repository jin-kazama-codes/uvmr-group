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

interface LegalSection {
  h: string;
  intro?: string;
  items?: { label?: string; text: string }[];
  p?: string;
}

export const LegalPage: React.FC<{ docType: 'privacy' | 'terms' | 'security' }> = ({ docType }) => {
  const docs: {
    title: string;
    breadcrumb: string;
    badge: string;
    meta: string;
    sections: LegalSection[];
  } = {
    privacy: {
      title: 'Privacy Policy',
      breadcrumb: 'Privacy Policy',
      badge: 'Data Protection Notice',
      meta: 'Effective Date: December 2026 | Last Updated: December 2026 | Website: www.uvmrgroup.com',
      sections: [
        {
          h: 'Introduction & Scope',
          items: [
            {
              label: 'Entity & Scope',
              text: 'Universal View Market Research Group ("UVMR Group", "we", "us", or "our") operates www.uvmrgroup.com as an Authorized Publisher Partner distributing syndicated market research reports from independent global publishers. This Privacy Policy explains how we collect, use, disclose, store, and protect personal data received through our website, corporate emails, telephone calls, purchase orders, and offline business interactions.',
            },
            {
              label: 'Contractual Precedence',
              text: 'Where UVMR Group executes a separate Non-Disclosure Agreement (NDA), Master Services Agreement, Vendor Agreement, or Data Processing Agreement (DPA) with a corporate client, the terms of that written agreement will prevail over this Privacy Policy to the extent of any conflict.',
            },
          ],
        },
        {
          h: '1. Personal Data We Collect',
          items: [
            {
              label: 'Information You Provide Directly',
              text: 'When you submit a sample request, customization inquiry, quote request, order form, or contact form, we collect business contact and transaction details including your full name, corporate email address, phone number, job title, department, company name, industry, billing and shipping address, GST or tax identification numbers, and inquiry details.',
            },
            {
              label: 'Information Submitted on Behalf of Others',
              text: 'If you submit personal data of colleagues, authorized end users, or finance contacts (for example, when placing an order as a procurement or administrative representative), you confirm that you have the authority to share their information with UVMR Group and the relevant Partner Publisher for order fulfillment and licensing.',
            },
            {
              label: 'Billing & Payment Information',
              text: 'For online payments, transaction processing is handled by PCI-DSS compliant third-party payment gateways; UVMR Group does not collect or store full credit/debit card numbers or CVV codes on its servers. For corporate wire transfers, SWIFT/NEFT payments, or Purchase Orders (POs), we retain standard invoicing, bank remittance, and tax records.',
            },
            {
              label: 'Automatically Collected Technical Data',
              text: 'When you visit www.uvmrgroup.com, our servers and analytics tools automatically log technical data such as your IP address, approximate geographic location (derived from IP), browser type and version, operating system, device type, referring URLs, pages viewed, and visit timestamps.',
            },
            {
              label: 'No Sensitive Personal Data',
              text: 'UVMR Group operates strictly as a B2B platform and does not intentionally collect sensitive personal data such as health records, biometric identifiers, religious or political beliefs, or personal financial passwords. Please do not submit such information through our forms.',
            },
          ],
        },
        {
          h: '2. Commercial Sensitivity & Inquiry Confidentiality',
          items: [
            {
              label: 'Commercial Sensitivity of Browsing and Orders',
              text: 'We recognize that market research searches, sample requests, and report purchases can reflect commercially sensitive business strategies. UVMR Group treats client inquiries and purchase histories as confidential business records and restricts internal access on a need-to-know basis.',
            },
            {
              label: 'Pre-Sale & Customization Inquiries',
              text: 'When you request a report sample, Table of Contents (TOC), or scope customization, we share only the relevant inquiry details with the concerned Authorized Partner Publisher to evaluate feasibility, confirm pricing, or deliver the requested sample. Clients are advised not to include proprietary trade secrets in initial web forms prior to executing a formal NDA.',
            },
          ],
        },
        {
          h: '3. How We Use Personal Data & Lawful Basis',
          intro:
            'We process personal data only when we have a valid legal basis under applicable laws, including the Digital Personal Data Protection (DPDP) Act, 2023 (India) and the General Data Protection Regulation (GDPR) (EU/UK):',
          items: [
            {
              label: 'Contract Performance',
              text: 'To verify orders, coordinate report licensing and delivery with Authorized Partner Publishers, generate proforma and tax invoices, process payments, and provide post-purchase customer support.',
            },
            {
              label: 'Business & Sample Eligibility Verification (Legitimate Interest)',
              text: 'To verify corporate email domains, company affiliation, and commercial eligibility before sharing publisher samples, pricing quotes, or high-value order approvals, and to prevent unauthorized distribution or fraud.',
            },
            {
              label: 'Service Operations & Security (Legitimate Interest)',
              text: 'To maintain website stability, troubleshoot errors, detect security threats or abuse, and analyze aggregate website performance.',
            },
            {
              label: 'B2B Communications & Marketing (Consent / Legitimate Interest)',
              text: 'To respond to inquiries and, where permitted by law or based on your consent, send relevant industry report updates. You may opt out of promotional emails at any time via the unsubscribe link or by emailing contact@uvmrgroup.com. Opting out of promotional emails does not stop essential transactional emails (such as order confirmations, invoices, sample deliveries, or license notices).',
            },
            {
              label: 'Legal & Regulatory Compliance (Legal Obligation)',
              text: 'To fulfill tax, GST, accounting, audit, sanctions, anti-money laundering (AML), and statutory recordkeeping obligations, or to establish, exercise, or defend legal claims.',
            },
            {
              label: 'No Solely Automated Legal Decisions',
              text: 'UVMR Group does not make legally binding or similarly significant decisions about individuals based solely on automated processing or profiling.',
            },
          ],
        },
        {
          h: '4. How We Share Personal Data',
          items: [
            {
              label: 'No Selling, Renting, or Third-Party Advertising',
              text: 'UVMR Group does not sell, rent, or trade your personal data to data brokers or third parties for their independent marketing purposes, and we do not host third-party banner or behavioral advertising networks on www.uvmrgroup.com.',
            },
            {
              label: 'Authorized Partner Publishers (Independent Data Controllers)',
              text: 'To deliver purchased reports, issue user licenses, process customization requests, or fulfill verified sample requests, we share required buyer and end-user details (such as name, corporate email, job title, company name, and license tier) with the specific Authorized Partner Publisher of that report. Once transferred for licensing or fulfillment, the Partner Publisher acts as an independent data controller governed by its own privacy policy and applicable data protection laws.',
            },
            {
              label: 'Report Watermarking, License Attribution & Anti-Piracy',
              text: 'Partner Publishers routinely embed buyer or end-user details (including name, company name, corporate email, and order reference) as watermarks or metadata within digital report files (PDF/Excel) to enforce copyright, manage license compliance, and prevent unauthorized redistribution.',
            },
            {
              label: 'Essential Service Providers',
              text: 'We engage vetted third-party vendors strictly to operate our infrastructure, including web hosting, email delivery, payment gateways, analytics, and accounting or legal advisors. These providers access only the minimum data needed for their function under contractual confidentiality and security obligations.',
            },
            {
              label: 'Legal Disclosures',
              text: 'We may disclose personal data if required by a valid court order, government authority, tax or regulatory agency, or applicable law.',
            },
            {
              label: 'Business Transfers',
              text: 'In the event of a merger, acquisition, corporate restructuring, or sale of business assets, customer records may be transferred to the successor entity subject to the safeguards in this Privacy Policy.',
            },
          ],
        },
        {
          h: '5. Cookies & Similar Technologies',
          items: [
            {
              label: 'Types of Cookies Used',
              text: 'We use small text files ("cookies") placed on your browser to operate and improve our website.',
            },
            {
              label: 'Strictly Necessary Cookies',
              text: 'Required for core site navigation, form security, and session handling. These operate without requiring prior consent.',
            },
            {
              label: 'Analytics & Performance Cookies',
              text: 'Used to understand aggregate page visits, traffic sources, and website usability so we can improve site performance.',
            },
            {
              label: 'Managing Cookies & Do Not Track',
              text: 'You can block, restrict, or delete cookies anytime through your browser settings (disabling strictly necessary cookies may impact form submissions or site features). Where required by law, non-essential cookies are loaded only based on your cookie preferences. Because there is no uniform industry standard for browser "Do Not Track" (DNT) signals, our website does not currently alter its data collection practices in response to DNT headers.',
            },
          ],
        },
        {
          h: '6. International Data Transfers',
          items: [
            {
              label: 'Cross-Border Operations',
              text: 'UVMR Group operates from India and serves global B2B clients using international hosting infrastructure and global Authorized Partner Publishers (located in regions including the United States, Europe, the United Kingdom, and APAC). Accordingly, your business contact and order data may be transferred to and processed in countries outside your home jurisdiction.',
            },
            {
              label: 'Transfer Safeguards',
              text: 'Whenever personal data is transferred internationally, we ensure transfer happens under legally recognized safeguards, such as contractual necessity for fulfilling your requested order, Standard Contractual Clauses (SCCs) where applicable, or adequacy frameworks recognized under Indian, EU, and UK law.',
            },
          ],
        },
        {
          h: '7. Data Security & Breach Response',
          items: [
            {
              label: 'Security Measures',
              text: 'UVMR Group maintains reasonable physical, electronic, and procedural safeguards to protect personal data against unauthorized access, alteration, loss, or misuse. These include TLS/HTTPS encryption for data in transit, secure third-party cloud hosting infrastructure, strong access controls, and role-based restriction of customer records to authorized personnel.',
            },
            {
              label: 'Realistic Limitation & User Responsibility',
              text: 'No method of transmission over the internet or electronic storage is 100% secure. While we apply commercially reasonable safeguards, we cannot guarantee absolute security. If you are issued any portal or download credentials, you are responsible for keeping them confidential.',
            },
            {
              label: 'Data Breach Notification',
              text: 'In the event of a personal data breach affecting your data, UVMR Group will investigate promptly and notify affected individuals and applicable regulatory authorities in accordance with the India DPDP Act and Rules, GDPR, and other applicable laws.',
            },
          ],
        },
        {
          h: '8. Data Retention',
          intro: 'We keep personal data only for as long as necessary for the purpose it was collected or to comply with applicable law:',
          items: [
            {
              label: 'Orders, Invoices & Contracts',
              text: 'Retained for a minimum of eight (8) financial years (or longer if required under Indian tax, GST, and corporate accounting laws) after the completion of the transaction.',
            },
            {
              label: 'Security & System Access Logs',
              text: 'Retained for a minimum of one (1) year (or as required by applicable Indian data protection and cybersecurity regulations) for security monitoring and incident investigation.',
            },
            {
              label: 'Sales Inquiries & Unsubscribed Marketing Contacts',
              text: 'Active business inquiry data is retained while we have a legitimate business need to follow up or until you request deletion. If you unsubscribe from marketing emails, we retain minimal suppression information (your email address on a "Do Not Contact" list) solely to ensure we do not accidentally email you again.',
            },
          ],
        },
        {
          h: '9. Your Privacy Rights',
          intro:
            "Depending on your jurisdiction, including under India's Digital Personal Data Protection (DPDP) Act, 2023, the EU/UK GDPR, and applicable US state privacy laws (including the California CCPA/CPRA), you have the right to:",
          items: [
            {
              label: 'Access & Information',
              text: 'Request confirmation of whether we process your personal data and obtain a copy of the personal data held by us.',
            },
            {
              label: 'Correction & Updating',
              text: 'Request correction of inaccurate or incomplete personal data.',
            },
            {
              label: 'Erasure / Deletion',
              text: 'Request deletion of your personal data where we no longer have a lawful basis to retain it. Please note that statutory tax, GST, invoicing, and legal defense records cannot be erased before their mandatory retention period expires, and requests concerning data already transferred to an independent Partner Publisher must be addressed directly with that publisher.',
            },
            {
              label: 'Withdraw Consent & Object',
              text: 'Withdraw consent for marketing emails or non-essential cookies at any time, or object to or restrict processing based on legitimate interests where applicable.',
            },
            {
              label: 'Data Portability (EU/UK) & Right to Nominate (India DPDP)',
              text: "Where applicable under GDPR, receive your data in a structured, commonly used, machine-readable format. Under India's DPDP Act, nominate another individual to exercise your privacy rights in the event of death or incapacity.",
            },
            {
              label: 'California Residents (CCPA/CPRA)',
              text: 'California residents have the right to know, delete, and correct personal information, and will never be discriminated against for exercising these rights. As stated in Section 4, UVMR Group does not sell or share personal information for cross-context behavioral advertising. Verified California requests will be acknowledged within 10 business days and answered within 45 calendar days.',
            },
            {
              label: 'Identity Verification & Abuse Safeguard',
              text: 'To protect your privacy, we verify the identity of the requester (for example, confirming via the registered corporate email address) before acting on any rights request. We respond within statutory timelines without charge; however, where permitted by law, we may refuse or charge a reasonable administrative fee for requests that are manifestly unfounded, repetitive, or excessive.',
            },
          ],
        },
        {
          h: '10. Business-Only Use (Minors), Third-Party Links & Policy Updates',
          items: [
            {
              label: 'Intended for Business Professionals (18+)',
              text: 'www.uvmrgroup.com and our services are strictly intended for corporate professionals aged 18 years or older. We do not knowingly collect personal data from individuals under 18. If we learn that a minor\'s data was inadvertently submitted, we will promptly delete it.',
            },
            {
              label: 'Third-Party Links (No Endorsement)',
              text: 'Our website may contain links to third-party websites (such as payment gateways or partner portals). Inclusion of a link does not imply endorsement or representation by UVMR Group. We do not control and are not responsible for the privacy practices or content of external websites; accessing them is at your own discretion.',
            },
            {
              label: 'Changes to This Policy',
              text: 'We may update this Privacy Policy periodically to reflect legal or operational changes. The revised version will be posted on this page with an updated "Last Updated" date. If we make material changes that significantly affect how we process personal data, we will provide prominent notice on our website or notify affected clients directly where required by law.',
            },
          ],
        },
        {
          h: '11. Contact Us & Privacy Inquiries',
          intro:
            'If you have questions about this Privacy Policy, wish to exercise any privacy rights, or want to raise a concern regarding your personal data, please contact our Privacy & Compliance Team:',
          items: [
            { label: 'Organization', text: 'Universal View Market Research Group (UVMR Group)' },
            { label: 'Department', text: 'Privacy & Compliance Team' },
            { label: 'Email', text: 'contact@uvmrgroup.com' },
            { label: 'Website', text: 'www.uvmrgroup.com' },
            {
              label: 'Right to Escalate',
              text: "We aim to acknowledge and resolve all privacy inquiries and complaints promptly within applicable statutory timelines. If you remain unsatisfied with our response, you have the right to escalate your concern to the relevant data protection authority, including the Data Protection Board of India (for Indian residents), your local EU/EEA Supervisory Authority, or the UK Information Commissioner's Office (ICO).",
            },
          ],
        },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      breadcrumb: 'Terms & Conditions',
      badge: 'Commercial Governance',
      meta: 'Effective Date: December 2026 | Last Updated: December 2026 | Website: www.uvmrgroup.com',
      sections: [
        {
          h: '1. Introduction, Role & Acceptance of Terms',
          items: [
            {
              label: 'Agreement to Terms',
              text: 'These Terms & Conditions ("Terms") govern your access to and use of www.uvmrgroup.com (the "Website") and all orders, inquiries, and transactions placed with Universal View Market Research Group ("UVMR Group", "we", "us", or "our") through the Website, email, telephone, or Purchase Order (PO). By accessing the UVMR Group website or placing an order, you agree to be bound by these Terms on behalf of yourself and your organization.',
            },
            {
              label: 'B2B Commercial Transaction & Corporate Authority',
              text: 'By submitting an inquiry or placing an order, you represent and warrant that you are at least 18 years of age, have the legal authority to bind your organization to these Terms, and are purchasing reports strictly for commercial or business purposes rather than personal consumer use.',
            },
            {
              label: 'Authorized Publisher Partner Role',
              text: 'UVMR Group operates strictly as an Authorized Publisher Partner distributing syndicated market research reports and related digital publications created and owned by independent third-party publishers ("Partner Publishers"). UVMR Group does not author, edit, or exercise editorial control over the research data, methodologies, forecasts, or opinions contained in Partner Publisher reports.',
            },
            {
              label: 'Contractual Precedence',
              text: 'If your organization executes a separate signed Master Services Agreement, Vendor Agreement, or Non-Disclosure Agreement (NDA) with UVMR Group, the terms of that signed written agreement will prevail over these Terms only to the extent of any direct conflict.',
            },
            {
              label: 'Electronic Communications',
              text: 'By using the UVMR Group website or communicating with us via email, you consent to receive agreements, invoices, notices, and order communications electronically, and agree that such electronic communications satisfy any legal requirement that communications be in writing.',
            },
          ],
        },
        {
          h: '2. Intellectual Property, Site Access & Anti-Scraping',
          items: [
            {
              label: 'Clear Split of Intellectual Property',
              text: 'All website design, text, branding, trade names, logos, graphics, page layouts, and catalog compilations published by UVMR Group are the exclusive property of UVMR Group. All intellectual property rights, copyrights, methodologies, and trademarks in the market research reports and samples remain the sole property of their respective Partner Publishers. Purchasing a report grants only a limited usage license and never transfers ownership of the underlying intellectual property.',
            },
            {
              label: 'Permitted Website Access',
              text: 'You are granted a limited, revocable, non-transferable right to access the UVMR Group website solely for evaluating and purchasing business research for your organization. You may not copy, republish, sell, resell, frame, mirror, or commercially exploit any portion of the website, product listings, descriptions, or pricing without our prior written consent.',
            },
            {
              label: 'Prohibition on Scraping & Security Interference',
              text: 'You must not use automated bots, scrapers, crawlers, data-mining tools, or extraction scripts to harvest catalog listings, TOCs, or pricing from UVMR Group, nor attempt to disrupt, hack, overload, or gain unauthorized access to our servers, forms, or systems.',
            },
            {
              label: 'No Unauthorized Brand Use',
              text: "Neither party may use the other party's name, trademarks, or logos for marketing, publicity, or endorsements without prior written approval.",
            },
            {
              label: 'IP Infringement & Takedown Notice',
              text: 'UVMR Group respects third-party intellectual property rights. If any publisher or rights holder believes content displayed on the UVMR Group website infringes their copyright or trademark, they may submit a written notice to contact@uvmrgroup.com with proof of ownership for prompt review and removal.',
            },
          ],
        },
        {
          h: '3. Product Descriptions, Pricing, Payments & Taxes',
          items: [
            {
              label: 'Report Listings & Descriptions',
              text: 'UVMR Group aims to keep report summaries, Tables of Contents (TOCs), publication dates, and cover visuals accurate based on Partner Publisher inputs. However, cover images are illustrative and final report structure or scope may vary slightly as updated by the Partner Publisher. Clients are advised to review the TOC, scope, and sample before placing an order.',
            },
            {
              label: 'Pricing & Catalog Error Protection',
              text: 'Prices are subject to change without prior notice based on Partner Publisher revisions. Despite verification efforts, if a report is listed at an incorrect price due to a typographical, currency, or publisher feed error, UVMR Group reserves the right to cancel the order prior to delivery or confirm the corrected price with you before fulfillment.',
            },
            {
              label: 'Payment Terms & Cleared Funds',
              text: 'Full payment must be received in cleared funds before report dispatch, unless UVMR Group explicitly approves written credit terms against a valid corporate Purchase Order. For international wire or SWIFT transfers, all intermediary and sending bank charges must be borne by the buyer (OUR instruction) so that UVMR Group receives the full invoiced amount.',
            },
            {
              label: 'Currency Conversion & Forex Charges',
              text: 'Where payments are made in a currency different from your card or bank account currency, any currency conversion fees, exchange rate fluctuations, or foreign transaction markups levied by your issuing bank, card network, or payment provider are solely your responsibility and will not be borne or reimbursed by UVMR Group.',
            },
            {
              label: 'Taxes, GST & Levies',
              text: 'Listed report prices are exclusive of Goods and Services Tax (GST), Value Added Tax (VAT), withholding taxes, sales taxes, or any other government levies applicable in your jurisdiction. All applicable taxes and statutory charges are the sole responsibility of the buyer.',
            },
          ],
        },
        {
          h: '4. Order Acceptance, Digital-Only Delivery & Inspection',
          items: [
            {
              label: 'Order Acceptance & Publisher Screening',
              text: 'Submitting an order or payment constitutes an offer to purchase. A binding contract is formed only after UVMR Group accepts the order and confirms fulfillment eligibility with the Partner Publisher. UVMR Group reserves the right to decline or cancel any order prior to delivery if the Partner Publisher restricts sale to a competitor, discontinues the report, or flags a compliance concern.',
            },
            {
              label: 'Digital-Only Delivery',
              text: 'UVMR Group delivers all reports strictly in electronic/digital format (such as PDF, Excel, PowerPoint, or Partner Publisher online access credentials, depending on the specific publisher and license purchased). UVMR Group does not offer physical hardcopy printing, CD-ROMs, or courier shipping.',
            },
            {
              label: 'Standard Delivery Timeline',
              text: 'Off-the-shelf syndicated reports are typically delivered to your designated corporate email address within 24 to 72 business hours after receipt of cleared payment and Partner Publisher processing (including license generation and watermarking). Delivery timelines for upcoming or customized reports are confirmed in writing prior to payment.',
            },
            {
              label: 'Customized Reports',
              text: 'Where customization is requested, the final scope, customized TOC, pricing, and delivery schedule must be approved in writing before payment. Any additional data or scope changes requested after finalization will be subject to separate written quotes and extra fees.',
            },
            {
              label: 'Technical Inspection Window (5 Business Days)',
              text: 'Upon digital delivery, you must inspect the delivered file promptly and notify contact@uvmrgroup.com within five (5) business days if the file is corrupted, inaccessible, incorrect, or materially missing sections listed in the agreed TOC. UVMR Group will coordinate with the Partner Publisher to resolve technical defects or supply a corrected digital file. If no written notice is received within five (5) business days, the delivery is deemed accepted in full.',
            },
            {
              label: 'Post-Sale Analyst Support',
              text: 'Any post-sale analyst clarification, data walkthrough, or support hours depend strictly on the policies, availability, and discretion of the concerned Partner Publisher. UVMR Group does not guarantee complimentary post-sale analyst hours unless expressly confirmed in writing prior to payment.',
            },
          ],
        },
        {
          h: '5. Report Licensing, Pass-Through Terms & Prohibited Uses',
          items: [
            {
              label: 'License Tiers',
              text: "Reports are licensed based on the tier selected in your order (such as Single User, Multi-User, or Enterprise/Corporate License). Exact user counts, internal sharing rights, and geographic scope are governed strictly by the specific Partner Publisher's license definitions for that report.",
            },
            {
              label: 'Pass-Through Partner Publisher Terms',
              text: 'Every report is subject to the copyright notices, watermarking, and End User License Agreement (EULA) of its Partner Publisher. By ordering or accessing a report, you agree to comply fully with all pass-through terms accompanying the report.',
            },
            {
              label: 'Free Samples & Tables of Contents (TOC)',
              text: 'Any complimentary report sample, brochure, or Table of Contents (TOC) provided by UVMR Group is supplied strictly for internal pre-purchase evaluation by your organization. Samples and TOCs remain the intellectual property of the respective Partner Publisher and must not be redistributed externally, published, used for commercial projects, or uploaded to any third-party AI or LLM platform.',
            },
            {
              label: 'Strict Usage Restrictions',
              text: 'Unless expressly authorized in writing by the Partner Publisher, you must not: (a) resell, sublicense, rent, lend, publish, or distribute any report (in whole or in part) to any third party outside your licensed user group or organization; (b) remove, obscure, or alter any copyright notice, publisher branding, or buyer watermark embedded in the report; (c) copy, extract, or compile report data to build a competing product, commercial database, or public publication; or (d) use report content as legal evidence in litigation, arbitration, regulatory filings, or medico-legal disputes without prior written publisher permission.',
            },
            {
              label: 'Strict Prohibition on AI & LLM Uploads',
              text: 'Unless explicitly permitted in writing by the Partner Publisher, you must not upload, input, feed, or process any purchased report, sample, or data into any third-party Artificial Intelligence (AI) tool, Machine Learning system, Large Language Model (LLM), or external API for summarization, analysis, training, or indexing.',
            },
            {
              label: 'License Non-Compliance',
              text: 'If unauthorized sharing or license breach is detected, UVMR Group or the Partner Publisher may suspend access, revoke the license, seek injunctive relief, or invoice the buyer for the applicable license upgrade difference.',
            },
          ],
        },
        {
          h: '6. Strict No-Refund, No-Return & No-Cancellation Policy',
          items: [
            {
              label: 'All Sales Final Once Paid',
              text: 'Due to the digital, confidential, and immediately usable nature of market research reports, all orders are strictly final once payment is made. Once payment has been processed, no cancellations, returns, exchanges, or refunds will be permitted under any circumstances.',
            },
            {
              label: 'Pre-Purchase Verification Responsibility',
              text: 'Because digital intelligence cannot be returned once accessed or processed, buyers are solely responsible for reviewing the report title, Table of Contents, scope, license tier, and available samples, and clarifying any doubts with our team at contact@uvmrgroup.com prior to making payment.',
            },
            {
              label: 'No Refund for Non-Use or Scope Change',
              text: 'No full or partial refunds will be issued for non-use, partial use, internal project cancellation, dissatisfaction with subjective market estimates, or post-payment changes in buyer requirements.',
            },
            {
              label: 'Anti-Chargeback & Payment Dispute Protection',
              text: 'Initiating a credit card chargeback, bank reversal, or payment gateway dispute after placing a paid order or receiving verified digital delivery constitutes a material breach of these Terms. UVMR Group reserves the right to contest all unauthorized chargebacks by submitting order confirmations, IP and timestamp logs, invoice records, watermarked delivery proofs, and email correspondence to the relevant payment processor or bank, and to recover any associated chargeback fees or legal costs.',
            },
          ],
        },
        {
          h: '7. Disclaimer of Warranties & Zero Liability',
          items: [
            {
              label: 'Informational Purpose Only (No Professional Advice)',
              text: 'All reports, summaries, and content available through UVMR Group are provided strictly for general business information and reference purposes. Nothing on the UVMR Group website or in any Partner Publisher report constitutes legal, financial, tax, investment, medical, or regulatory advice. You are solely responsible for exercising your own independent business judgment before making any commercial or investment decision.',
            },
            {
              label: 'As-Is Basis & Disclaimer of Warranties',
              text: 'The UVMR Group website and all reports distributed through UVMR Group are provided strictly on an "AS IS" and "AS AVAILABLE" basis. To the maximum extent permitted by applicable law, UVMR Group disclaims all warranties, express or implied, including warranties of accuracy, completeness, reliability, timeliness, merchantability, fitness for a particular purpose, non-infringement, or uninterrupted and error-free website availability.',
            },
            {
              label: 'Exclusion of All Liability (Zero Liability)',
              text: 'To the maximum extent permitted by applicable law, UVMR Group, its directors, officers, employees, affiliates, and agents shall have zero liability (and shall not be liable for any amount whatsoever) for any direct, indirect, incidental, special, punitive, exemplary, or consequential damages, including without limitation loss of profits, revenue, business opportunities, goodwill, or data, arising out of or in connection with your use of the UVMR Group website, any delay or inability to access services, any reliance on Partner Publisher report content, or any transaction conducted under these Terms, regardless of the legal theory of liability. Your sole and exclusive remedy if you are dissatisfied with the website or these Terms is to discontinue using the website.',
            },
          ],
        },
        {
          h: '8. Indemnification, Compliance & Third-Party Links',
          items: [
            {
              label: 'Indemnification',
              text: 'You agree to indemnify, defend, and hold harmless UVMR Group, its directors, officers, employees, and Partner Publishers from and against any claims, losses, liabilities, damages, penalties, and reasonable legal fees arising out of your breach of these Terms, unauthorized sharing or piracy of reports, infringement of third-party intellectual property rights, or unlawful use of the UVMR Group website.',
            },
            {
              label: 'Sanctions & Legal Compliance',
              text: 'By placing an order, you represent and warrant that neither you nor your organization is subject to economic sanctions, trade embargoes, or restricted-party lists, and that your purchase and use of reports complies with all applicable local and international laws.',
            },
            {
              label: 'Third-Party Links',
              text: 'The UVMR Group website may contain links to third-party websites (such as payment gateways or Partner Publisher portals) provided solely for convenience. UVMR Group does not control, endorse, or assume responsibility for the content, availability, security, or policies of any third-party site. Accessing external sites is entirely at your own risk.',
            },
          ],
        },
        {
          h: '9. Confidentiality, Force Majeure, Suspension & Modifications',
          items: [
            {
              label: 'Confidentiality',
              text: 'Both parties agree to maintain the confidentiality of non-public commercial terms, custom pricing quotes, and proprietary inquiry information exchanged during transactions, except where disclosure is required by law or necessary for Partner Publisher order fulfillment.',
            },
            {
              label: 'Force Majeure',
              text: 'UVMR Group shall not be held responsible for any delay or failure in performance resulting from events beyond its reasonable control, including Partner Publisher operational disruptions, internet or hosting outages, cyber incidents, banking delays, natural disasters, war, strikes, or governmental restrictions.',
            },
            {
              label: 'Suspension & Termination',
              text: 'UVMR Group reserves the right to restrict website access, reject inquiries, or terminate an order or license without notice if you violate these Terms, submit fraudulent information, or engage in unauthorized distribution of reports.',
            },
            {
              label: 'Modifications to Terms',
              text: 'UVMR Group may revise these Terms at any time by posting the updated version on the UVMR Group website with a revised "Last Updated" date. The version published on the website at the time an order is placed governs that transaction. Continued use of the website after changes are posted constitutes acceptance of the revised Terms.',
            },
          ],
        },
        {
          h: '10. Governing Law, Jurisdiction & General Provisions',
          items: [
            {
              label: 'Governing Law & Jurisdiction',
              text: 'These Terms and any disputes, claims, or legal proceedings arising out of or relating to the UVMR Group website or any transaction with UVMR Group shall be governed by and construed in accordance with the laws of India, without regard to conflict-of-law principles. Any disputes shall be subject to the exclusive jurisdiction of the competent courts in India.',
            },
            {
              label: 'Severability',
              text: 'If any clause of these Terms is held invalid, illegal, or unenforceable by a competent court, that clause will be modified or severed to the minimum extent necessary, and all remaining provisions will continue in full force and effect.',
            },
            {
              label: 'No Waiver',
              text: 'Any failure or delay by UVMR Group in enforcing any right or provision under these Terms shall not operate as a waiver of that right or prevent future enforcement.',
            },
            {
              label: 'Assignment',
              text: "You may not assign or transfer your rights, licenses, or obligations under these Terms to any third party without UVMR Group's prior written consent. UVMR Group may assign its rights and obligations in connection with a corporate restructuring, merger, or business transfer.",
            },
            {
              label: 'Survival & Entire Agreement',
              text: 'Sections relating to Intellectual Property, Licensing Restrictions, No-Refunds, Zero Liability, Indemnification, Confidentiality, and Governing Law survive any termination or completion of an order. Together with our Privacy Policy and any written Order Confirmation, these Terms represent the entire agreement between you and UVMR Group.',
            },
            {
              label: 'Contact Information',
              text: 'For any questions regarding these Terms & Conditions, please contact Universal View Market Research Group (UVMR Group) at contact@uvmrgroup.com.',
            },
          ],
        },
      ],
    },
    security: {
      title: 'Security, Confidentiality & Verification Standards',
      breadcrumb: 'Security & Compliance',
      badge: 'Trust & Compliance',
      meta: 'Effective: December 2026',
      sections: [
        {
          h: '1. Zero-Leakage Buyer Identity Protection',
          p: 'Strategy teams conducting M&A due diligence utilize UVMR as a confidential procurement buffer prior to licensing execution.',
        },
        {
          h: '2. Role-Based Access Isolation',
          p: 'Public Marketplace, Customer Portal, Publisher Partner Portal, and Admin CRM enforce clear role separation and audit logging.',
        },
      ],
    },
  }[docType];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <SeoHead title={`${docs.title} | UVMR Group`} description={docs.title} />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: docs.breadcrumb }]} />
      <div className="uvmr-card p-6 sm:p-10 space-y-6">
        <div className="space-y-2 border-b border-[var(--border-subtle)] pb-5">
          <StatusBadge tone="emerald">
            <Lock className="w-3 h-3" /> {docs.badge}
          </StatusBadge>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">{docs.title}</h1>
          <p className="text-xs font-mono-telemetry text-[var(--text-muted)]">{docs.meta}</p>
        </div>
        {docs.sections.map((s) => (
          <section key={s.h} className="space-y-2.5">
            <h2 className="text-lg font-display font-bold text-[var(--text-primary)]">{s.h}</h2>
            {s.intro && <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{s.intro}</p>}
            {s.p && <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{s.p}</p>}
            {s.items && (
              <ul className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                {s.items.map((item, idx) => (
                  <li key={idx}>
                    {item.label && <strong className="text-[var(--text-primary)]">{item.label}: </strong>}
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>
            )}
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
