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
              depth your investment committee requires, UVMR Research Studio delivers custom econometric reports in 2â€“5 weeks.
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
                  placeholder="Describe target geographies, horizon (e.g. 2026â€“2032), key questions, and desired deliverables..."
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
      title="About Us | UVMR Group â€” Institutional B2B Market Research Platform"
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
            UVMR Group bridges fragmented global syndicated research publishing with institutional enterprise procurement.
            We pair a neutral multi-publisher marketplace with our internal UVMR Research Studio â€” ensuring strategic
            decision-makers compare methodologies transparently under strict confidentiality.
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
          Solving Market Research Fragmentation
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="uvmr-card p-6 space-y-3 border-t-4 border-t-[var(--accent-crimson)]">
            <h3 className="text-lg font-display font-bold text-[var(--text-primary)]">
              Traditional Fragmented Exploration
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>&bull; Weeks spent auditing unvetted boutique publishers individually.</li>
              <li>&bull; Conflicting market sizing numbers with opaque top-down assumptions.</li>
              <li>&bull; Strategic M&amp;A intent exposed through direct vendor inquiry forms.</li>
            </ul>
          </div>
          <div className="uvmr-card p-6 space-y-3 border-t-4 border-t-[var(--accent-emerald)]">
            <h3 className="text-lg font-display font-bold text-[var(--text-primary)]">
              Neutral, Confidential &amp; Centralized (UVMR)
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>&bull; 120+ vetted publisher catalogs + UVMR Original reports in one interface.</li>
              <li>&bull; Standardized taxonomy, AEO/Dataset schemas &amp; transparent licensing.</li>
              <li>&bull; Institutional Procurement Firewall protecting corporate buyer identity.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4-Stage Vetting Protocol */}
      <section className="space-y-6">
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">
          Our 4-Stage Publisher Vetting Protocol
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: ShieldCheck, title: '1. Institutional Integrity Check', desc: 'Corporate registry, editorial leadership verification, and financial compliance audit.' },
            { icon: FileSearch, title: '2. Primary Methodology Audit', desc: 'Review of primary interview logs, supply-chain triangulation, and forecasting rigor.' },
            { icon: Compass, title: '3. Granularity & Scope Validation', desc: 'Verification of segment breakdowns, multi-year historical baselines, and TOC depth.' },
            { icon: CheckCircle2, title: '4. Authorized Reseller Rights', desc: 'Executed legal distribution schedule guaranteeing authentic unmodified source deliverables.' },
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
    </div>

    <PlatformArchitectureSection />
  </div>
);

export const ContactUsPage: React.FC = () => {
  const { submitLead } = usePlatform();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [designation, setDesignation] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('United Kingdom');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lead = submitLead({
      type: 'Contact Inquiry',
      fullName,
      email,
      company,
      designation,
      phone,
      country,
      message,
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
            <StatusBadge tone="crimson">Global Advisory Desk</StatusBadge>
            <h1 className="mt-2 text-3xl font-display font-bold text-[var(--text-primary)]">Contact UVMR Group</h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Connect with our research procurement specialists, publisher onboarding team, or enterprise licensing desk.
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
            <span>Direct Desk: <strong>intelligence@uvmrgroup.com</strong></span>
          </div>
        </div>

        <div className="lg:col-span-7 uvmr-card p-6 sm:p-8 bg-[var(--bg-elevated)]">
          <h2 className="text-xl font-display font-bold text-[var(--text-primary)] mb-4">Send Confidential Inquiry</h2>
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
                <label htmlFor="cnt-comp" className="block text-xs font-semibold mb-1">Company *</label>
                <input id="cnt-comp" required value={company} onChange={(e) => setCompany(e.target.value)} className="uvmr-input" />
              </div>
              <div>
                <label htmlFor="cnt-des" className="block text-xs font-semibold mb-1">Role / Title *</label>
                <input id="cnt-des" required value={designation} onChange={(e) => setDesignation(e.target.value)} className="uvmr-input" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cnt-phone" className="block text-xs font-semibold mb-1">Phone *</label>
                <input id="cnt-phone" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="uvmr-input" />
              </div>
              <div>
                <label htmlFor="cnt-country" className="block text-xs font-semibold mb-1">Region</label>
                <input id="cnt-country" value={country} onChange={(e) => setCountry(e.target.value)} className="uvmr-input" />
              </div>
            </div>
            <div>
              <label htmlFor="cnt-msg" className="block text-xs font-semibold mb-1">How can our intelligence desk assist? *</label>
              <textarea id="cnt-msg" rows={4} required value={message} onChange={(e) => setMessage(e.target.value)} className="uvmr-textarea" />
            </div>
            <button type="submit" className="w-full min-h-[46px] rounded-xl bg-[var(--accent-crimson)] text-white text-sm font-bold hover:bg-[var(--accent-crimson-hover)]">
              Submit Inquiry
            </button>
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
    <SeoHead title="404 â€” Intelligence Page Not Found | UVMR Group" description="Requested page not found." robots="noindex, nofollow" />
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
