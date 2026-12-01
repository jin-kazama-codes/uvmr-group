import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Building2,
  Check,
  ChevronDown,
  Code2,
  Download,
  FileText,
  Lock,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { CurrencyCode, LicenseTier, Order } from '../../types/domain';
import { CURRENCY_CONFIG, cn, formatCurrencyFromUsd, formatDateShort } from '../../utils/format';
import { Breadcrumbs, EmptyState, StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { HorizontalBarChart, MarketTrajectoryChart } from '../../components/charts/EditorialCharts';
import { PlatformArchitectureSection } from '../../components/visuals/PlatformArchitectureSection';
import { SeoHead } from '../../components/seo/SeoHead';
import { HyperText } from '../../components/magic/TextAnimations';
import { Particles } from '../../components/magic/AtmosphereEffects';
import { BorderBeam, MagicCard, ShimmerButton } from '../../components/magic/MagicSurfaces';

const CHAPTERS = [
  { id: 'ch-overview', num: '1', label: 'Executive Overview' },
  { id: 'ch-stats', num: '2', label: 'Market Statistics' },
  { id: 'ch-trends', num: '3', label: 'Market Trends' },
  { id: 'ch-segmentation', num: '4', label: 'Segmentation' },
  { id: 'ch-players', num: '5', label: 'Key Players' },
  { id: 'ch-toc', num: '6', label: 'Table of Contents' },
  { id: 'ch-methodology', num: '7', label: 'Methodology' },
  { id: 'ch-faqs', num: '8', label: 'FAQs' },
];

export const ReportDetailPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { state, setCurrency, toggleSaveReport, createOrder } = usePlatform();
  const { pushToast } = useToast();

  const report = state.reports.find((r) => r.slug === slug);
  const [activeChapter, setActiveChapter] = useState('ch-overview');
  const [selectedTier, setSelectedTier] = useState<LicenseTier>('Multi-User');
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [openTocIdx, setOpenTocIdx] = useState<number | null>(0);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [schemaModalOpen, setSchemaModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('Corporate Card');
  const [buyerName, setBuyerName] = useState(state.session.name || '');
  const [buyerEmail, setBuyerEmail] = useState(state.session.email || '');
  const [buyerCompany, setBuyerCompany] = useState(state.session.organization || '');

  // Scrollspy tracking
  useEffect(() => {
    const els = CHAPTERS.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    if (els.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActiveChapter(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0.05 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [report?.id]);

  const industry = report ? state.industries.find((i) => i.id === report.industryId) : undefined;
  const publisher = report ? state.publishers.find((p) => p.id === report.publisherId) : undefined;
  const relatedReports = useMemo(() => {
    if (!report) return [];
    return state.reports
      .filter((r) => r.id !== report.id && r.status === 'published')
      .sort((a, b) => (a.industryId === report.industryId ? -1 : b.popularityScore - a.popularityScore))
      .slice(0, 3);
  }, [report, state.reports]);

  const jsonLdGraph = useMemo(() => {
    if (!report) return [];
    return [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://uvmrgroup.com/' },
          { '@type': 'ListItem', position: 2, name: 'Reports', item: 'https://uvmrgroup.com/reports' },
          ...(industry
            ? [
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: industry.name,
                  item: `https://uvmrgroup.com/industries/${industry.slug}`,
                },
              ]
            : []),
          { '@type': 'ListItem', position: industry ? 4 : 3, name: report.title },
        ],
      },
      {
        '@type': 'Product',
        name: report.title,
        sku: report.reportCode,
        description: report.aeoBrief,
        brand: { '@type': 'Organization', name: publisher?.name ?? 'UVMR Group' },
        offers: [
          {
            '@type': 'Offer',
            name: 'Single User License',
            price: String(report.pricing.single),
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
          },
          {
            '@type': 'Offer',
            name: 'Multi-User License',
            price: String(report.pricing.multi),
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
          },
          {
            '@type': 'Offer',
            name: 'Corporate Enterprise License',
            price: String(report.pricing.enterprise),
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
          },
        ],
      },
      {
        '@type': 'Dataset',
        name: report.seo.datasetTitle || report.title,
        description: report.seo.datasetDescription || report.aeoBrief,
        temporalCoverage: report.studyHorizon,
        spatialCoverage: report.geography,
        variableMeasured: report.seo.datasetVariables ?? ['Market Valuation', 'CAGR'],
      },
      {
        '@type': 'FAQPage',
        mainEntity: report.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ];
  }, [report, industry, publisher]);

  if (!report) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 py-12">
        <EmptyState
          title="Report Dossier Not Found"
          description="The requested report slug could not be found in the UVMR catalog."
          action={
            <Link to="/reports" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-semibold">
              Browse Reports Catalogue
            </Link>
          }
        />
      </div>
    );
  }

  const isSaved = state.savedReportIds.includes(report.id);
  const selectedUsdPrice =
    selectedTier === 'Single User'
      ? report.pricing.single
      : selectedTier === 'Multi-User'
        ? report.pricing.multi
        : report.pricing.enterprise;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const order = createOrder({
      reportId: report.id,
      licenseTier: selectedTier,
      currency: state.currency,
      paymentMethod,
      customerName: buyerName,
      customerEmail: buyerEmail,
      company: buyerCompany,
    });
    setCheckoutOpen(false);
    pushToast({
      title: `Order ${order.orderNumber} Confirmed`,
      description: `License key ${order.licenseKey} provisioned in your Customer Account.`,
    });
    navigate(`/thank-you?type=order&ref=${order.orderNumber}&report=${report.slug}`);
  };

  return (
    <>
      <SeoHead
        title={report.seo.metaTitle || `${report.title} | UVMR Group`}
        description={report.seo.metaDescription || report.aeoBrief}
        canonical={report.seo.canonicalUrl}
        robots={`${report.seo.indexable ? 'index' : 'noindex'}, ${report.seo.doFollow ? 'follow' : 'nofollow'}`}
        jsonLd={jsonLdGraph}
      />

      {/* A. HERO DOSSIER HEADER */}
      <section className="relative overflow-hidden uvmr-hero-grid border-b border-[var(--border-subtle)] py-8 sm:py-12">
        <Particles quantity={30} className="opacity-55" />
        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Reports Catalogue', to: '/reports' },
              ...(industry ? [{ label: industry.name, to: `/industries/${industry.slug}` }] : []),
              { label: report.seo.breadcrumbLabel || report.title },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Title, AEO Brief & Semantic <dl> Stat Boxes */}
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-md uvmr-liquid-glass text-xs font-mono-telemetry font-bold">
                  <HyperText text={report.reportCode} />
                </span>
                <StatusBadge tone={report.ownership === 'uvmr_original' ? 'crimson' : 'cyan'}>
                  {report.ownership === 'uvmr_original' ? 'UVMR Research Studio Original' : report.reportType}
                </StatusBadge>
                <span className="text-xs text-[var(--text-muted)]">
                  Published {formatDateShort(report.publishedAt)} &bull; {report.geography}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-display font-bold text-[var(--text-primary)] leading-tight tracking-tight">
                {report.title}
              </h1>

              {/* AEO Sizing Brief Box */}
              <div className="p-4 sm:p-5 rounded-xl bg-[var(--bg-elevated)] border-l-4 border-[var(--accent-crimson)] border border-[var(--border-subtle)] shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[0.68rem] font-bold uppercase tracking-widest text-[var(--accent-crimson)]">
                    Executive AEO Sizing Brief
                  </span>
                  <span className="text-[0.65rem] font-mono-telemetry text-[var(--text-muted)]">
                    PHASE 1 MOCK TELEMETRY
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{report.aeoBrief}</p>
              </div>

              {/* Semantic Description List (<dl>, <dt>, <dd>) Hero Stat Boxes per SEO/AEO Spec */}
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <MagicCard liquidGlass className="p-4 border-t-2 border-t-[var(--border-strong)]">
                  <dt className="text-[0.68rem] uppercase tracking-wider font-semibold text-[var(--text-muted)]">
                    Base Year ({report.baseYear})
                  </dt>
                  <dd className="mt-1 text-lg sm:text-xl font-display font-bold font-mono-telemetry text-[var(--text-primary)]">
                    {report.baseYearValue}
                  </dd>
                </MagicCard>
                <MagicCard liquidGlass className="p-4 border-t-2 border-t-[var(--accent-crimson)]">
                  <dt className="text-[0.68rem] uppercase tracking-wider font-semibold text-[var(--text-muted)]">
                    Forecast ({report.forecastYear})
                  </dt>
                  <dd className="mt-1 text-lg sm:text-xl font-display font-bold font-mono-telemetry text-[var(--text-primary)]">
                    {report.forecastValue}
                  </dd>
                </MagicCard>
                <MagicCard liquidGlass className="p-4 border-t-2 border-t-[var(--accent-emerald)]">
                  <dt className="text-[0.68rem] uppercase tracking-wider font-semibold text-[var(--text-muted)]">
                    Forecast CAGR
                  </dt>
                  <dd className="mt-1 text-lg sm:text-xl font-display font-bold font-mono-telemetry text-[var(--accent-emerald)]">
                    {report.cagr}
                  </dd>
                </MagicCard>
                <MagicCard liquidGlass className="p-4 border-t-2 border-t-[var(--border-strong)]">
                  <dt className="text-[0.68rem] uppercase tracking-wider font-semibold text-[var(--text-muted)]">
                    Study Horizon
                  </dt>
                  <dd className="mt-1 text-lg sm:text-xl font-display font-bold font-mono-telemetry text-[var(--text-primary)]">
                    {report.studyHorizon}
                  </dd>
                </MagicCard>
              </dl>
            </div>

            {/* Right Floating Visual Metadata Card */}
            <aside className="lg:col-span-4 uvmr-card overflow-hidden shadow-[var(--shadow-lg)] bg-[var(--bg-elevated)]">
              <div className="relative h-40 overflow-hidden">
                <img src={report.coverImage} alt={report.title} className="w-full h-full object-cover" />
                <div
                  className="absolute inset-0"
                  style={{
                    background: 'linear-gradient(180deg, rgba(6,12,24,0.25) 0%, rgba(6,12,24,0.92) 100%)',
                  }}
                />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-white">
                  <div>
                    <span className="text-[0.65rem] font-mono-telemetry uppercase tracking-wider text-slate-300 block">
                      {report.reportCode} &bull; {report.pagesCount} PAGES
                    </span>
                    <span className="text-xs font-bold line-clamp-1">{report.title}</span>
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-4">
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--text-muted)]">Publisher</dt>
                    <dd className="font-semibold text-right">
                      {publisher ? (
                        <Link to={`/publishers/${publisher.slug}`} className="text-[var(--text-primary)] hover:text-[var(--accent-crimson)] hover:underline">
                          {publisher.name}
                        </Link>
                      ) : (
                        'UVMR Group'
                      )}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--text-muted)]">Published Date</dt>
                    <dd className="font-mono-telemetry font-semibold text-[var(--text-primary)]">
                      {formatDateShort(report.publishedAt)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--text-muted)]">Deliverables</dt>
                    <dd className="font-semibold text-[var(--text-primary)] text-right">{report.formats.join(', ')}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--text-muted)]">Coverage</dt>
                    <dd className="font-semibold text-[var(--text-primary)] text-right">{report.regions.join(', ')}</dd>
                  </div>
                </dl>

                <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
                  <ShimmerButton to={`/reports/${report.slug}/request-sample`} variant="crimson" className="w-full">
                    <FileText className="w-4 h-4" />
                    <span>Request Free Sample</span>
                  </ShimmerButton>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to={`/reports/${report.slug}/download-brochure`}
                      className="min-h-[40px] px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Brochure</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleSaveReport(report.id)}
                      className={cn(
                        'min-h-[40px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors',
                        isSaved
                          ? 'border-[var(--accent-crimson)] bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)]'
                          : 'border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                      )}
                    >
                      <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSchemaModalOpen(true)}
                    className="w-full py-1.5 text-[0.7rem] font-mono-telemetry text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Inspect Live AEO/JSON-LD Schema</span>
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* B. 2-COLUMN DOSSIER CONTENT LAYOUT (STICKY CHAPTER SCROLLSPY + 8 CHAPTERS) */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sticky Scrollspy Sidebar */}
        <aside className="lg:col-span-3 lg:sticky lg:top-20 uvmr-card p-4 space-y-4">
          <p className="text-[0.68rem] font-bold uppercase tracking-widest text-[var(--text-muted)] px-2">
            Dossier Chapters
          </p>
          <nav aria-label="Report chapters" className="space-y-1">
            {CHAPTERS.map((ch) => {
              const active = activeChapter === ch.id;
              return (
                <a
                  key={ch.id}
                  href={`#${ch.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveChapter(ch.id);
                    document.getElementById(ch.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all',
                    active
                      ? 'bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)] border-l-2 border-[var(--accent-crimson)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  )}
                >
                  <span className="font-mono-telemetry text-[0.7rem] opacity-75">{ch.num}.</span>
                  <span className="truncate">{ch.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
            <a
              href="#licensing-procurement-section"
              className="w-full min-h-[40px] px-3 rounded-xl bg-[var(--accent-navy)] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Licensing Options</span>
            </a>
            <Link
              to={`/reports/${report.slug}/request-sample`}
              className="w-full min-h-[38px] px-3 rounded-xl border border-[var(--border-strong)] text-xs font-semibold text-center flex items-center justify-center hover:bg-[var(--bg-subtle)]"
            >
              Request Free Sample
            </Link>
            <Link
              to={`/reports/${report.slug}/download-brochure`}
              className="w-full min-h-[38px] px-3 rounded-xl border border-[var(--border-strong)] text-xs font-semibold text-center flex items-center justify-center hover:bg-[var(--bg-subtle)]"
            >
              Download Brochure
            </Link>
          </div>
        </aside>

        {/* Right Main Research Content */}
        <div className="lg:col-span-9 space-y-10">
          {/* Pre-Overview CTA Banner */}
          <div className="uvmr-card p-5 sm:p-6 bg-gradient-to-r from-[var(--accent-navy-soft)] via-[var(--bg-card)] to-[var(--accent-crimson-soft)] border-[var(--border-strong)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[0.68rem] font-bold uppercase tracking-widest text-[var(--accent-crimson)]">
                Get Priority Delivery Today
              </span>
              <h2 className="text-base sm:text-lg font-display font-bold text-[var(--text-primary)] mt-0.5">
                Evaluate methodology &amp; sample databook tables before procuring.
              </h2>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link
                to={`/reports/${report.slug}/request-sample`}
                className="px-4 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-semibold hover:bg-[var(--accent-crimson-hover)]"
              >
                Request Free Sample
              </Link>
              <Link
                to={`/reports/${report.slug}/download-brochure`}
                className="px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-primary)]"
              >
                Download Brochure
              </Link>
            </div>
          </div>

          {/* Chapter 1: Executive Overview */}
          <article id="ch-overview" className="scroll-mt-24 space-y-3">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[var(--text-primary)]">
              1. Executive Overview
            </h2>
            <div className="uvmr-card p-6 space-y-4 text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
              {report.executiveOverview}
            </div>
          </article>

          {/* Chapter 2: Market Statistics & Live Chart */}
          <article id="ch-stats" className="scroll-mt-24 space-y-4">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[var(--text-primary)]">
              2. Market Statistics &amp; Sizing Projections
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{report.marketStatsOverview}</p>
            <MarketTrajectoryChart
              data={report.marketStats}
              unit={report.marketStatsUnit}
              title={`${report.title.split(':')[0]} — Projected Trajectory (${report.studyHorizon})`}
            />
          </article>

          {/* Chapter 3: Trends, Drivers, Restraints & Opportunities */}
          <article id="ch-trends" className="scroll-mt-24 space-y-4">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[var(--text-primary)]">
              3. Market Trends, Drivers &amp; Catalysts
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{report.trendsOverview}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="uvmr-card p-5 space-y-2.5 border-t-2 border-t-[var(--accent-emerald)]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-emerald)]">
                  Key Growth Drivers
                </h3>
                <ul className="space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {report.drivers.map((d, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-[var(--accent-emerald)] font-bold">+</span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="uvmr-card p-5 space-y-2.5 border-t-2 border-t-[var(--accent-crimson)]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-crimson)]">
                  Restraints &amp; Risks
                </h3>
                <ul className="space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {report.restraints.map((r, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-[var(--accent-crimson)] font-bold">−</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="uvmr-card p-5 space-y-2.5 border-t-2 border-t-[var(--border-strong)]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Strategic Opportunities
                </h3>
                <ul className="space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {report.opportunities.map((o, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-[var(--text-muted)] font-bold">&rarr;</span>
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>

          {/* Chapter 4: Segmentation */}
          <article id="ch-segmentation" className="scroll-mt-24 space-y-4">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[var(--text-primary)]">
              4. Market Segmentation Breakdown
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{report.segmentationOverview}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {report.segments.map((group) => (
                <div key={group.category} className="uvmr-card p-5 space-y-4">
                  <h3 className="text-sm font-display font-bold text-[var(--text-primary)]">{group.category}</h3>
                  <HorizontalBarChart
                    items={group.items.map((it) => ({
                      label: it.name,
                      value: it.sharePct,
                      displayValue: `${it.sharePct}% (${it.valueLabel})`,
                      sublabel: `Simulated Segment CAGR: ${it.cagrPct}%`,
                    }))}
                  />
                </div>
              ))}
            </div>
          </article>

          {/* Chapter 5: Key Players */}
          <article id="ch-players" className="scroll-mt-24 space-y-4">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[var(--text-primary)]">
              5. Competitive Landscape &amp; Key Players
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{report.competitiveOverview}</p>
            <div className="uvmr-table-region">
              <table className="uvmr-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Headquarters</th>
                    <th>Tier</th>
                    <th>Primary Specialization</th>
                    <th className="!text-right">Mock Share %</th>
                  </tr>
                </thead>
                <tbody>
                  {report.keyPlayers.map((kp) => (
                    <tr key={kp.name}>
                      <th className="font-semibold text-[var(--text-primary)]">{kp.name}</th>
                      <td>{kp.headquarters}</td>
                      <td>
                        <StatusBadge tone={kp.tier === 'Tier 1 Leader' ? 'emerald' : 'neutral'}>{kp.tier}</StatusBadge>
                      </td>
                      <td>{kp.specialty}</td>
                      <td className="text-right font-mono-telemetry font-bold text-[var(--text-primary)]">
                        {kp.marketSharePct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          {/* Chapter 6: Table of Contents */}
          <article id="ch-toc" className="scroll-mt-24 space-y-4">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[var(--text-primary)]">
              6. Dossier Table of Contents
            </h2>
            <div className="space-y-2.5">
              {report.toc.map((ch, idx) => {
                const open = openTocIdx === idx;
                return (
                  <div key={ch.number} className="uvmr-card overflow-hidden">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenTocIdx(open ? null : idx)}
                      className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-subtle)] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-0.5 rounded bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)] text-xs font-mono-telemetry font-bold">
                          Ch. {ch.number}
                        </span>
                        <span className="text-sm font-display font-bold text-[var(--text-primary)]">{ch.title}</span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {ch.pages && <span className="text-xs font-mono-telemetry text-[var(--text-muted)]">{ch.pages}</span>}
                        <ChevronDown className={cn('w-4 h-4 transition-transform', open && 'rotate-180')} />
                      </div>
                    </button>
                    {open && (
                      <ul className="px-6 py-3 bg-[var(--bg-subtle)]/50 border-t border-[var(--border-subtle)] space-y-1.5 text-xs text-[var(--text-secondary)]">
                        {ch.sections.map((sec) => (
                          <li key={sec}>{sec}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </article>

          {/* Chapter 7: Research Methodology */}
          <article id="ch-methodology" className="scroll-mt-24 space-y-3">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[var(--text-primary)]">
              7. Research Methodology
            </h2>
            <div className="uvmr-card p-6 text-sm text-[var(--text-secondary)] leading-relaxed space-y-3">
              <p>{report.methodology}</p>
            </div>
          </article>

          {/* Chapter 8: FAQs Accordion */}
          <article id="ch-faqs" className="scroll-mt-24 space-y-4">
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[var(--text-primary)]">
              8. Frequently Asked Questions
            </h2>
            <div className="space-y-2.5">
              {report.faqs.map((faq) => {
                const open = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="uvmr-card overflow-hidden">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenFaqId(open ? null : faq.id)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left font-display font-bold text-sm text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown className={cn('w-4 h-4 shrink-0 transition-transform', open && 'rotate-180')} />
                    </button>
                    {open && (
                      <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed border-t border-[var(--border-subtle)]">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </article>

          {/* C. COMMERCIAL PROCUREMENT & LICENSING SECTION */}
          <section id="licensing-procurement-section" className="scroll-mt-24 pt-6 border-t border-[var(--border-subtle)] space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent-crimson)]">
                  Commercial Procurement
                </span>
                <h2 className="mt-1 text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)]">
                  Select License &amp; Instant Delivery
                </h2>
              </div>

              {/* Currency Switcher */}
              <div className="inline-flex rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-1">
                {(Object.keys(CURRENCY_CONFIG) as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-mono-telemetry font-bold transition-colors',
                      state.currency === code
                        ? 'bg-[var(--accent-crimson)] text-white'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    )}
                  >
                    {CURRENCY_CONFIG[code].label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3 Horizontal License Tier Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {(
                [
                  {
                    tier: 'Single User' as LicenseTier,
                    usd: report.pricing.single,
                    desc: 'Individual executive license (1 named seat). Non-transferable PDF + Databook.',
                    features: ['1 Named Analyst Seat', 'Full PDF + Excel Model', '12 Months Analyst Support'],
                  },
                  {
                    tier: 'Multi-User' as LicenseTier,
                    usd: report.pricing.multi,
                    popular: true,
                    desc: 'Departmental strategy team license covering up to 5 concurrent users.',
                    features: ['Up to 5 Team Seats', 'Editable Excel + PPT Deck', '15% Custom Scope Credit'],
                  },
                  {
                    tier: 'Corporate Enterprise' as LicenseTier,
                    usd: report.pricing.enterprise,
                    desc: 'Organization-wide global intranet rights across subsidiaries and divisions.',
                    features: ['Unlimited Global Seats', 'Boardroom Redistribution Rights', 'Dedicated Analyst Briefing Call'],
                  },
                ]
              ).map((card) => {
                const selected = selectedTier === card.tier;
                const innerCard = (
                  <MagicCard
                    liquidGlass
                    onClick={() => setSelectedTier(card.tier)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedTier(card.tier);
                      }
                    }}
                    className={cn(
                      'relative h-full p-6 flex flex-col justify-between gap-5 cursor-pointer transition-all',
                      selected
                        ? 'border-2 border-[var(--accent-emerald)] shadow-[var(--shadow-neon-emerald)]'
                        : 'hover:border-[var(--border-strong)]'
                    )}
                  >
                    {card.popular && (
                      <span className="inline-block self-start px-3 py-0.5 rounded-full bg-[var(--accent-crimson)] text-white text-[0.65rem] font-bold uppercase tracking-wider shadow">
                        Most Popular
                      </span>
                    )}

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-display font-bold text-[var(--text-primary)]">{card.tier}</h3>
                        <span
                          className={cn(
                            'w-5 h-5 rounded-full border flex items-center justify-center',
                            selected
                              ? 'bg-[var(--accent-emerald)] border-[var(--accent-emerald)] text-[#04111d]'
                              : 'border-[var(--border-strong)]'
                          )}
                        >
                          {selected && <Check className="w-3 h-3" />}
                        </span>
                      </div>

                      <div className="text-2xl sm:text-3xl font-display font-bold font-mono-telemetry text-[var(--text-primary)]">
                        {formatCurrencyFromUsd(card.usd, state.currency)}
                      </div>

                      <p className="text-xs text-[var(--text-muted)] leading-relaxed">{card.desc}</p>

                      <ul className="space-y-1.5 pt-2 text-xs text-[var(--text-secondary)]">
                        {card.features.map((f) => (
                          <li key={f} className="flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[var(--accent-emerald)] shrink-0" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTier(card.tier);
                        setCheckoutOpen(true);
                      }}
                      className={cn(
                        'w-full min-h-[42px] rounded-xl text-xs font-bold transition-colors',
                        selected
                          ? 'bg-[var(--accent-crimson)] text-white hover:bg-[var(--accent-crimson-hover)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:bg-[var(--accent-crimson)] hover:text-white'
                      )}
                    >
                      Buy {card.tier}
                    </button>
                  </MagicCard>
                );

                return card.popular ? (
                  <BorderBeam key={card.tier} className="h-full">
                    {innerCard}
                  </BorderBeam>
                ) : (
                  <div key={card.tier}>{innerCard}</div>
                );
              })}
            </div>

            {/* Trust Guarantees & Secondary CTAs */}
            <div className="uvmr-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 bg-[var(--bg-subtle)]">
              <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-[var(--accent-emerald)]" /> Instant Encrypted Delivery
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[var(--text-secondary)]" /> Corporate PO &amp; Wire Supported
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[var(--accent-crimson)]" /> Confidential Procurement Firewall
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Link
                  to={`/reports/${report.slug}/request-sample`}
                  className="text-xs font-bold text-[var(--accent-crimson)] hover:underline"
                >
                  Request Sample First &rarr;
                </Link>
              </div>
            </div>
          </section>

          {/* Related Reports */}
          {relatedReports.length > 0 && (
            <section className="pt-6 border-t border-[var(--border-subtle)] space-y-4">
              <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">
                Related Intelligence Dossiers
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {relatedReports.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/reports/${rel.slug}`}
                    className="uvmr-card uvmr-card-interactive p-5 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <span className="text-[0.68rem] font-mono-telemetry text-[var(--text-muted)]">{rel.reportCode}</span>
                      <h3 className="text-sm font-display font-bold text-[var(--text-primary)] leading-snug">
                        {rel.title}
                      </h3>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-[var(--border-subtle)]">
                      <span className="font-mono-telemetry font-bold text-[var(--accent-emerald)]">{rel.cagr} CAGR</span>
                      <span className="text-[var(--accent-crimson)] font-semibold inline-flex items-center gap-1">
                        View <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </section>

      <PlatformArchitectureSection />

      {/* Checkout Modal */}
      <ModalDialog
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        title="Complete Institutional License Order"
        subtitle={`${report.reportCode} • ${selectedTier} • Phase 1 Simulated Checkout`}
      >
        <form onSubmit={handleCheckoutSubmit} className="space-y-4">
          <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[var(--text-primary)]">{report.title}</p>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">License: {selectedTier}</p>
            </div>
            <div className="text-xl font-display font-bold font-mono-telemetry text-[var(--accent-crimson)]">
              {formatCurrencyFromUsd(selectedUsdPrice, state.currency)}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="chk-name" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Full Name *
              </label>
              <input
                id="chk-name"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                className="uvmr-input"
              />
            </div>
            <div>
              <label htmlFor="chk-email" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Corporate Email *
              </label>
              <input
                id="chk-email"
                type="email"
                required
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                className="uvmr-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="chk-company" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Organization / Company *
            </label>
            <input
              id="chk-company"
              required
              value={buyerCompany}
              onChange={(e) => setBuyerCompany(e.target.value)}
              className="uvmr-input"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">Settlement Method</span>
            <div className="grid grid-cols-3 gap-2">
              {(['Corporate Card', 'Wire Transfer', 'PO / Net-30'] as Order['paymentMethod'][]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={cn(
                    'px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors',
                    paymentMethod === m
                      ? 'border-[var(--accent-crimson)] bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCheckoutOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-[var(--border-strong)] text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold hover:bg-[var(--accent-crimson-hover)] inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Authorize Order ({formatCurrencyFromUsd(selectedUsdPrice, state.currency)})</span>
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Dynamic JSON-LD Schema Inspector Modal */}
      <ModalDialog
        open={schemaModalOpen}
        onClose={() => setSchemaModalOpen(false)}
        title="Dynamic AEO / GEO JSON-LD Output"
        subtitle="Generated directly from central report record for Search & AI bots"
        maxWidthClass="max-w-3xl"
      >
        <pre className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[0.72rem] font-mono-telemetry overflow-x-auto text-[var(--text-secondary)]">
          {JSON.stringify({ '@context': 'https://schema.org', '@graph': jsonLdGraph }, null, 2)}
        </pre>
      </ModalDialog>
    </>
  );
};
