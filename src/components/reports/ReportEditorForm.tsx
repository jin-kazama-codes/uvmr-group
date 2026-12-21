import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, Plus, Save, Trash2, X } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { ApprovalStatus, GeographyRegion, Report, ReportType, SitemapBucket } from '../../types/domain';
import { CURRENCY_CONFIG, cn, formatCurrencyFromUsd, slugify } from '../../utils/format';
import { RichTextEditor } from '../ui/RichTextEditor';
import { MarketTrajectoryChart } from '../charts/EditorialCharts';
import { ModalDialog } from '../ui/ModalDialog';
import { StatusBadge } from '../ui/UiPrimitives';

interface ReportEditorFormProps {
  mode: 'admin' | 'publisher';
  initialReport?: Report;
  defaultPublisherId?: string;
  onSave: (report: Report) => void;
  onCancel: () => void;
}

const STEPS = [
  '1. Core & Ownership',
  '2. Stats & Graph Generator',
  '3. Report Content',
  '4. FAQs & Media',
  '5. Pricing, SEO & Status',
];

const GEOS: GeographyRegion[] = [
  'Global',
  'North America',
  'Europe',
  'Asia-Pacific',
  'India',
  'Middle East & Africa',
  'Latin America',
];

const REPORT_TYPES: ReportType[] = [
  'Syndicated Market Report',
  'UVMR Original Research',
  'Dataset & Forecast Model',
  'Industry Benchmark',
];

export const ReportEditorForm: React.FC<ReportEditorFormProps> = ({
  mode,
  initialReport,
  defaultPublisherId,
  onSave,
  onCancel,
}) => {
  const { state, saveReport } = usePlatform();
  const [step, setStep] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [countryInput, setCountryInput] = useState('');
  const [deliverablesInput, setDeliverablesInput] = useState(() =>
    (initialReport?.formats ?? ['PDF', 'Excel Databook', 'PPT Executive Deck']).join(', ')
  );
  const [autosavedAt, setAutosavedAt] = useState<string | null>(null);

  const nextCode = `UVMR-${101 + state.reports.length}`;
  const defaultInd = state.industries[0];

  const [form, setForm] = useState<Report>(() => {
    if (initialReport) return initialReport;
    const pubId = defaultPublisherId ?? state.publishers[0]?.id ?? 'pub-uvmr-studio';
    const pub = state.publishers.find((p) => p.id === pubId);
    return {
      id: `rep-${Date.now()}`,
      reportCode: nextCode,
      slug: '',
      title: '',
      subtitle: '',
      industryId: defaultInd?.id ?? 'ind-logistics',
      geography: 'Global',
      regions: ['Global', 'North America', 'Europe'],
      reportType: pub?.isInternalStudio ? 'UVMR Original Research' : 'Syndicated Market Report',
      ownership: pub?.isInternalStudio ? 'uvmr_original' : 'third_party',
      publisherId: pubId,
      authorId: state.authors.find((a) => a.active)?.id ?? state.authors[0]?.id,
      publishedAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
      formats: ['PDF', 'Excel Databook', 'PPT Executive Deck'],
      pagesCount: 220,
      coverImage: defaultInd?.image ?? '/assets/images/transportation-logistics.jpg',
      status: mode === 'admin' ? 'published' : 'pending_review',
      popularityScore: 80,
      historicalPeriod: '2021 - 2025',
      baseYear: '2025',
      baseYearValue: 'US$ 42.5 Bn',
      forecastYear: '2032',
      forecastValue: 'US$ 96.8 Bn',
      cagr: '12.48%',
      studyHorizon: '2021 - 2032',
      // 8 Chapters Content
      summaryHeading: 'Market Overview',
      aeoBrief: '',
      executiveOverview: '',
      marketStatsOverview: 'Annual simulated market sizing trajectory.',
      marketStatsUnit: 'USD Billion',
      marketStats: [
        { year: '2023', value: 33.4 },
        { year: '2025', value: 42.5 },
        { year: '2028', value: 60.2 },
        { year: '2030', value: 76.4 },
        { year: '2032', value: 96.8 },
      ],
      trendsOverview: '',
      drivers: ['Accelerated enterprise CapEx adoption'],
      restraints: ['Supply-chain qualification lead times'],
      opportunities: ['Emerging APAC and EMEA regional expansion'],
      segmentationOverview: '',
      segments: [
        {
          category: 'By Primary Offering',
          items: [
            { name: 'Core Platform / Hardware', sharePct: 58, cagrPct: 11.4, valueLabel: '$24.6 Bn' },
            { name: 'Services & Analytics', sharePct: 42, cagrPct: 13.8, valueLabel: '$17.9 Bn' },
          ],
        },
      ],
      competitiveOverview: '',
      keyPlayers: [
        { name: 'Tier-1 Incumbent Leader (Mock)', headquarters: 'USA', marketSharePct: 22.5, specialty: 'Enterprise Scale', tier: 'Tier 1 Leader' },
      ],
      toc: [
        { number: '1', title: 'Executive Overview & Market Bridge', sections: ['1.1 Scope', '1.2 Macro Sizing'], pages: 'pp. 1-24' },
        { number: '2', title: 'Forecast Statistics & Regional Attribution', sections: ['2.1 Base vs Bull Models'], pages: 'pp. 25-110' },
      ],
      methodology: 'UVMR 4-tier primary interview & econometric triangulation framework.',
      faqs: [
        {
          id: `faq-${Date.now()}`,
          question: 'What is the forecast horizon covered by this study?',
          answer: 'The study models historical baseline data from 2021 through the 2032 forecast horizon.',
        },
      ],
      pricing: { single: 3800, multi: 5800, enterprise: 8600 },
      seo: {
        metaTitle: '',
        metaDescription: '',
        canonicalUrl: '',
        breadcrumbLabel: '',
        indexable: true,
        doFollow: true,
        sitemapBucket: 'global-reports.xml',
        datasetTitle: '',
        datasetDescription: '',
        datasetVariables: ['Market Valuation', 'CAGR %', 'Segment Share'],
      },
      intelligenceMeta: {
        structuredGranularity: 'segment-year-region',
        embeddingEligible: true,
        schemaVersion: 'uvmr-schema-v1.0',
      },
    };
  });

  const handleTitleChange = (title: string) => {
    const autoSlug = !initialReport ? slugify(title) : form.slug || slugify(title);
    setForm((prev) => ({
      ...prev,
      title,
      slug: autoSlug,
      seo: {
        ...prev.seo,
        metaTitle: prev.seo.metaTitle || (title ? `${title} | UVMR Group` : ''),
        canonicalUrl: `https://uvmrgroup.com/reports/${autoSlug}`,
        breadcrumbLabel: prev.seo.breadcrumbLabel || title,
        datasetTitle: prev.seo.datasetTitle || `${title} Dataset`,
      },
    }));
  };

  const autosaveCurrentStep = (currentForm: Report) => {
    const draftPayload: Report = {
      ...currentForm,
      slug: currentForm.slug || slugify(currentForm.title || currentForm.reportCode),
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    try {
      localStorage.setItem(`uvmr_report_draft_${draftPayload.id}`, JSON.stringify(draftPayload));
    } catch {
      // ignore storage quota errors
    }
    if (initialReport || draftPayload.title.trim().length > 0) {
      saveReport(draftPayload);
    }
    setAutosavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  };

  const goToStep = (nextStep: number) => {
    if (nextStep !== step) {
      autosaveCurrentStep(form);
    }
    setStep(nextStep);
  };

  const handleAddCountry = () => {
    const trimmed = countryInput.trim();
    if (!trimmed) return;
    if (!form.regions.includes(trimmed)) {
      setForm({ ...form, regions: [...form.regions, trimmed] });
    }
    setCountryInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalSlug = form.slug || slugify(form.title || form.reportCode);
    const finalReport: Report = {
      ...form,
      slug: finalSlug,
      aeoBrief:
        form.aeoBrief ||
        `Phase 1 Mock Sizing Brief: ${form.title} reached ${form.baseYearValue} in ${form.baseYear} and is forecast to reach ${form.forecastValue} by ${form.forecastYear} (${form.cagr} CAGR).`,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    try {
      localStorage.removeItem(`uvmr_report_draft_${finalReport.id}`);
    } catch {
      // ignore
    }
    onSave(finalReport);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Stepper Header */}
      <div className="uvmr-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => goToStep(idx)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                step === idx
                  ? 'bg-[var(--accent-crimson)] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          {autosavedAt && (
            <span className="text-[0.68rem] font-mono-telemetry text-[var(--accent-emerald)] px-2.5 py-1 rounded-lg bg-[var(--accent-emerald-soft)]">
              Autosaved {autosavedAt}
            </span>
          )}
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[var(--accent-cyan)]"
          >
            <Eye className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
            <span>Live Report Preview</span>
          </button>
        </div>
      </div>

      {/* Step Panels */}
      <div className="uvmr-card p-6 space-y-5">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-display font-bold">1. Basic Report Information, Industry &amp; Ownership</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">Report Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Global Solid-State Battery Electrolytes Market"
                  className="uvmr-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Report ID (Editable) *</label>
                <input
                  required
                  value={form.reportCode}
                  onChange={(e) => setForm({ ...form, reportCode: e.target.value })}
                  className="uvmr-input font-mono-telemetry"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Short Report Name (Breadcrumb)</label>
                <input
                  value={form.shortName ?? ''}
                  onChange={(e) => setForm({ ...form, shortName: e.target.value })}
                  placeholder="e.g. Solid-State Electrolytes"
                  className="uvmr-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">URL Slug *</label>
                <input
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                  placeholder="auto-generated-url-slug"
                  className="uvmr-input font-mono-telemetry text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Report Subtitle / Scope Summary</label>
                <input
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  placeholder="By Substrate, End-Use, Region & Forecast Horizon"
                  className="uvmr-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Industry Vertical *</label>
                <select
                  value={form.industryId}
                  onChange={(e) => {
                    const ind = state.industries.find((i) => i.id === e.target.value);
                    setForm({
                      ...form,
                      industryId: e.target.value,
                      coverImage: ind?.image ?? form.coverImage,
                    });
                  }}
                  className="uvmr-select"
                >
                  {state.industries.map((ind) => (
                    <option key={ind.id} value={ind.id}>
                      {ind.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Primary Geography *</label>
                <select
                  value={form.geography}
                  onChange={(e) => setForm({ ...form, geography: e.target.value as GeographyRegion })}
                  className="uvmr-select"
                >
                  {GEOS.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Report Type</label>
                <select
                  value={form.reportType}
                  onChange={(e) => setForm({ ...form, reportType: e.target.value as ReportType })}
                  className="uvmr-select"
                >
                  {REPORT_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--border-subtle)]">
              <div>
                <label className="block text-xs font-semibold mb-1">Published Date</label>
                <input
                  type="date"
                  value={form.publishedAt}
                  onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
                  className="uvmr-input text-xs font-mono-telemetry"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Deliverables (Comma-separated)</label>
                <input
                  type="text"
                  value={deliverablesInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setDeliverablesInput(raw);
                    const parsed = raw
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean);
                    setForm({ ...form, formats: parsed.length > 0 ? parsed : ['PDF'] });
                  }}
                  placeholder="PDF, Excel Databook, PPT Executive Deck"
                  className="uvmr-input text-xs"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2.5">
              <label className="block text-xs font-semibold">Regions &amp; Countries Covered</label>
              <div className="flex flex-wrap gap-1.5">
                {GEOS.map((g) => {
                  const active = form.regions.includes(g);
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          regions: active ? form.regions.filter((x) => x !== g) : [...form.regions, g],
                        })
                      }
                      className={cn(
                        'px-2.5 py-1 rounded-md text-[0.7rem] font-semibold border',
                        active
                          ? 'bg-[var(--accent-cyan-soft)] border-[var(--accent-cyan)] text-[var(--accent-cyan)]'
                          : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                      )}
                    >
                      {g}
                    </button>
                  );
                })}
                {form.regions
                  .filter((r) => !GEOS.includes(r as GeographyRegion))
                  .map((customCountry) => (
                    <span
                      key={customCountry}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[0.7rem] font-semibold border bg-[var(--accent-crimson-soft)] border-[var(--accent-crimson)]/40 text-[var(--accent-crimson)]"
                    >
                      {customCountry}
                      <button
                        type="button"
                        aria-label={`Remove ${customCountry}`}
                        onClick={() =>
                          setForm({ ...form, regions: form.regions.filter((x) => x !== customCountry) })
                        }
                        className="hover:opacity-75"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
              </div>
              <div className="flex items-center gap-2 max-w-sm">
                <input
                  type="text"
                  value={countryInput}
                  onChange={(e) => setCountryInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCountry();
                    }
                  }}
                  placeholder="Add Country (e.g. Germany, UAE, Brazil)"
                  className="uvmr-input !min-h-[36px] text-xs flex-1"
                />
                <button
                  type="button"
                  onClick={handleAddCountry}
                  className="px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold hover:border-[var(--accent-crimson)] shrink-0"
                >
                  Add Country
                </button>
              </div>
            </div>

            {mode === 'admin' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--border-subtle)]">
                <div>
                  <label className="block text-xs font-semibold mb-1">Publisher &amp; Ownership</label>
                  <select
                    value={form.publisherId}
                    onChange={(e) => {
                      const pub = state.publishers.find((p) => p.id === e.target.value);
                      setForm({
                        ...form,
                        publisherId: e.target.value,
                        ownership: pub?.isInternalStudio ? 'uvmr_original' : 'third_party',
                      });
                    }}
                    className="uvmr-select"
                  >
                    {state.publishers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.isInternalStudio ? 'UVMR Original' : '3rd-Party'})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Report Author</label>
                  <select
                    value={form.authorId ?? ''}
                    onChange={(e) => setForm({ ...form, authorId: e.target.value || undefined })}
                    className="uvmr-select"
                  >
                    <option value="">Select Author</option>
                    {state.authors
                      .filter((a) => a.active)
                      .map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} — {a.designation}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-lg font-display font-bold">2. Hero Stat Boxes &amp; Graph Image</h2>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Base Year</label>
                <input value={form.baseYear} onChange={(e) => setForm({ ...form, baseYear: e.target.value })} className="uvmr-input" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Base Year Value</label>
                <input value={form.baseYearValue} onChange={(e) => setForm({ ...form, baseYearValue: e.target.value })} className="uvmr-input" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Forecast Year</label>
                <input value={form.forecastYear} onChange={(e) => setForm({ ...form, forecastYear: e.target.value })} className="uvmr-input" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Forecast Value</label>
                <input value={form.forecastValue} onChange={(e) => setForm({ ...form, forecastValue: e.target.value })} className="uvmr-input" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">CAGR %</label>
                <input value={form.cagr} onChange={(e) => setForm({ ...form, cagr: e.target.value })} className="uvmr-input" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Historical Period</label>
                <input value={form.historicalPeriod} onChange={(e) => setForm({ ...form, historicalPeriod: e.target.value })} className="uvmr-input" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Forecast Period</label>
                <input value={form.studyHorizon} onChange={(e) => setForm({ ...form, studyHorizon: e.target.value })} className="uvmr-input" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Graph Value Unit</label>
                <input value={form.marketStatsUnit} onChange={(e) => setForm({ ...form, marketStatsUnit: e.target.value })} className="uvmr-input" />
              </div>
            </div>

            {/* CMS-Managed Graph Image Upload + Alt Text (auto-hidden on frontend if empty) */}
            <div className="p-4 rounded-xl bg-[var(--bg-subtle)]/60 border border-[var(--border-subtle)] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    CMS-Managed Graph Image (Optional)
                  </h3>
                  <p className="text-[0.68rem] text-[var(--text-muted)]">
                    If left empty, the static graph image block is automatically hidden on the frontend.
                  </p>
                </div>
                {form.graphImage && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, graphImage: '', graphAlt: '' })}
                    className="text-xs font-semibold text-[var(--accent-crimson)] hover:underline"
                  >
                    Remove Image
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setForm((prev) => ({ ...prev, graphImage: reader.result as string }));
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                      className="text-xs"
                    />
                    {form.graphImage && (
                      <img
                        src={form.graphImage}
                        alt={form.graphAlt || 'Graph preview'}
                        className="h-12 w-20 rounded-lg object-cover border border-[var(--border-subtle)] bg-white"
                      />
                    )}
                  </div>
                  <input
                    value={form.graphImage ?? ''}
                    onChange={(e) => setForm({ ...form, graphImage: e.target.value })}
                    placeholder="Or paste graph image URL (/assets/images/...)"
                    className="uvmr-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Graph Image Alt Text</label>
                  <input
                    value={form.graphAlt ?? ''}
                    onChange={(e) => setForm({ ...form, graphAlt: e.target.value })}
                    placeholder="e.g. Global market trajectory 2025-2032"
                    className="uvmr-input text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Graph Generator Table + Live Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start pt-2 border-t border-[var(--border-subtle)]">
              <div className="lg:col-span-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Market Statistics Data Rows
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        marketStats: [...form.marketStats, { year: '2033', value: 110 }],
                      })
                    }
                    className="px-2.5 py-1 rounded-lg bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Year
                  </button>
                </div>

                <div className="space-y-2">
                  {form.marketStats.map((pt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        value={pt.year}
                        onChange={(e) => {
                          const next = [...form.marketStats];
                          next[idx] = { ...pt, year: e.target.value };
                          setForm({ ...form, marketStats: next });
                        }}
                        placeholder="Year"
                        className="uvmr-input !min-h-[36px] text-xs font-mono-telemetry"
                      />
                      <input
                        type="number"
                        step="0.1"
                        value={pt.value}
                        onChange={(e) => {
                          const next = [...form.marketStats];
                          next[idx] = { ...pt, value: Number(e.target.value) };
                          setForm({ ...form, marketStats: next });
                        }}
                        placeholder="Value"
                        className="uvmr-input !min-h-[36px] text-xs font-mono-telemetry"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({ ...form, marketStats: form.marketStats.filter((_, i) => i !== idx) })
                        }
                        aria-label="Remove row"
                        className="p-2 text-[var(--text-muted)] hover:text-[var(--accent-crimson)]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7">
                <MarketTrajectoryChart
                  data={form.marketStats}
                  unit={form.marketStatsUnit}
                  title="Live Frontend Chart Preview"
                  height={230}
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-display font-bold">3. Report Content (Rich Text HTML)</h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Outputs clean semantic HTML and automatically syncs all &lt;h2&gt; headings from the main box and extra sections to the frontend left navigation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Summary Section Heading</label>
                <input
                  type="text"
                  value={form.summaryHeading ?? 'Market Overview'}
                  onChange={(e) => setForm({ ...form, summaryHeading: e.target.value })}
                  placeholder="Market Overview"
                  className="uvmr-input text-xs"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">Summary / AEO Brief (Highlight Callout)</label>
                <textarea
                  rows={2}
                  value={form.aeoBrief}
                  onChange={(e) => setForm({ ...form, aeoBrief: e.target.value })}
                  placeholder="Concise 1-2 sentence summary of base valuation, forecast valuation, and CAGR..."
                  className="uvmr-textarea"
                />
              </div>
            </div>

            {/* Main Content Box with Hide / Unhide Toggle */}
            <div className={cn('p-4 rounded-xl border space-y-3', form.mainContentHidden ? 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 opacity-75' : 'border-[var(--border-strong)] bg-[var(--bg-card)]')}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    Main Report Content
                  </span>
                  {form.mainContentHidden && <StatusBadge tone="neutral">Hidden on Live Page</StatusBadge>}
                </div>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, mainContentHidden: !form.mainContentHidden })}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[var(--accent-crimson)]"
                >
                  {form.mainContentHidden ? <Eye className="w-3.5 h-3.5 text-[var(--accent-emerald)]" /> : <EyeOff className="w-3.5 h-3.5 text-[var(--text-muted)]" />}
                  <span>{form.mainContentHidden ? 'Unhide' : 'Hide'}</span>
                </button>
              </div>
              <RichTextEditor
                value={form.contentHtml ?? (form.executiveOverview ? `<h2>Executive Overview</h2><p>${form.executiveOverview}</p>` : '')}
                onChange={(html) => setForm({ ...form, contentHtml: html })}
                minHeightClass="min-h-[300px]"
              />
            </div>

            {/* Additional Dynamic Sections */}
            {(form.extraSections ?? []).map((sec, idx) => (
              <div
                key={sec.id}
                className={cn(
                  'p-4 rounded-xl border space-y-3',
                  sec.hidden ? 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 opacity-75' : 'border-[var(--border-strong)] bg-[var(--bg-card)]'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                      Additional Section #{idx + 1}
                    </span>
                    {sec.hidden && <StatusBadge tone="neutral">Hidden on Live Page</StatusBadge>}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...(form.extraSections ?? [])];
                        next[idx] = { ...sec, hidden: !sec.hidden };
                        setForm({ ...form, extraSections: next });
                      }}
                      className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[var(--accent-crimson)]"
                    >
                      {sec.hidden ? <Eye className="w-3.5 h-3.5 text-[var(--accent-emerald)]" /> : <EyeOff className="w-3.5 h-3.5 text-[var(--text-muted)]" />}
                      <span>{sec.hidden ? 'Unhide' : 'Hide'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          extraSections: (form.extraSections ?? []).filter((s) => s.id !== sec.id),
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--accent-crimson)] hover:bg-[var(--accent-crimson-soft)] inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
                <RichTextEditor
                  value={sec.html}
                  onChange={(html) => {
                    const next = [...(form.extraSections ?? [])];
                    next[idx] = { ...sec, html };
                    setForm({ ...form, extraSections: next });
                  }}
                  minHeightClass="min-h-[200px]"
                />
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  extraSections: [
                    ...(form.extraSections ?? []),
                    { id: `sec-${Date.now()}`, html: '<h2>New Section</h2><p></p>', hidden: false },
                  ],
                })
              }
              className="px-4 py-2.5 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)]/50 hover:border-[var(--accent-crimson)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4 text-[var(--accent-crimson)]" />
              <span>Add Section</span>
            </button>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-lg font-display font-bold">4. Dynamic FAQs &amp; Report Media</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Cover Image Asset</label>
                <select
                  value={form.coverImage}
                  onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                  className="uvmr-select"
                >
                  {state.industries.map((ind) => (
                    <option key={ind.id} value={ind.image}>
                      {ind.name} ({ind.image.split('/').pop()})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Total Pages Count</label>
                <input
                  type="text"
                  value={String(form.pagesCount)}
                  onChange={(e) => setForm({ ...form, pagesCount: e.target.value })}
                  placeholder="e.g. 220 or XX"
                  className="uvmr-input"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Dynamic FAQs (Generates FAQPage JSON-LD)
                  </h3>
                  {form.faqsHidden && <StatusBadge tone="neutral">Hidden on Live Page</StatusBadge>}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, faqsHidden: !form.faqsHidden })}
                    className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[var(--accent-crimson)]"
                  >
                    {form.faqsHidden ? <Eye className="w-3.5 h-3.5 text-[var(--accent-emerald)]" /> : <EyeOff className="w-3.5 h-3.5 text-[var(--text-muted)]" />}
                    <span>{form.faqsHidden ? 'Unhide' : 'Hide'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        faqs: [
                          ...form.faqs,
                          { id: `faq-${Date.now()}`, question: '', answer: '' },
                        ],
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)] text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add FAQ Question
                  </button>
                </div>
              </div>

              {form.faqs.map((faq, idx) => (
                <div key={faq.id} className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--text-muted)]">FAQ #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, faqs: form.faqs.filter((f) => f.id !== faq.id) })}
                      className="text-xs text-[var(--accent-crimson)] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    value={faq.question}
                    onChange={(e) => {
                      const next = [...form.faqs];
                      next[idx] = { ...faq, question: e.target.value };
                      setForm({ ...form, faqs: next });
                    }}
                    placeholder="Question..."
                    className="uvmr-input !min-h-[38px] text-xs"
                  />
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => {
                      const next = [...form.faqs];
                      next[idx] = { ...faq, answer: e.target.value };
                      setForm({ ...form, faqs: next });
                    }}
                    placeholder="Comprehensive AEO Answer..."
                    className="uvmr-textarea text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <h2 className="text-lg font-display font-bold">5. Commercial Pricing, SEO Metadata, Dataset Schema &amp; Status</h2>

            {/* Pricing Tiers */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Single User License (USD $)</label>
                <input
                  type="number"
                  value={form.pricing.single}
                  onChange={(e) =>
                    setForm({ ...form, pricing: { ...form.pricing, single: Number(e.target.value) } })
                  }
                  className="uvmr-input font-mono-telemetry"
                />
                <span className="text-[0.68rem] text-[var(--text-muted)]">
                  EUR preview: {formatCurrencyFromUsd(form.pricing.single, 'EUR')}
                </span>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Multi-User License (USD $)</label>
                <input
                  type="number"
                  value={form.pricing.multi}
                  onChange={(e) =>
                    setForm({ ...form, pricing: { ...form.pricing, multi: Number(e.target.value) } })
                  }
                  className="uvmr-input font-mono-telemetry"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Corporate Enterprise (USD $)</label>
                <input
                  type="number"
                  value={form.pricing.enterprise}
                  onChange={(e) =>
                    setForm({ ...form, pricing: { ...form.pricing, enterprise: Number(e.target.value) } })
                  }
                  className="uvmr-input font-mono-telemetry"
                />
              </div>
            </div>

            {/* SEO & Dataset Schema */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[var(--border-subtle)]">
              <div>
                <label className="block text-xs font-semibold mb-1">SEO Meta Title</label>
                <input
                  value={form.seo.metaTitle}
                  onChange={(e) => setForm({ ...form, seo: { ...form.seo, metaTitle: e.target.value } })}
                  className="uvmr-input text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Canonical URL</label>
                <input
                  value={form.seo.canonicalUrl}
                  onChange={(e) => setForm({ ...form, seo: { ...form.seo, canonicalUrl: e.target.value } })}
                  className="uvmr-input font-mono-telemetry text-xs"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">SEO Meta Description</label>
                <textarea
                  rows={2}
                  value={form.seo.metaDescription}
                  onChange={(e) => setForm({ ...form, seo: { ...form.seo, metaDescription: e.target.value } })}
                  className="uvmr-textarea text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Dataset Title (Google Dataset Schema)</label>
                <input
                  value={form.seo.datasetTitle || ''}
                  onChange={(e) => setForm({ ...form, seo: { ...form.seo, datasetTitle: e.target.value } })}
                  className="uvmr-input text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Target Sitemap XML File</label>
                <select
                  value={form.seo.sitemapBucket}
                  onChange={(e) =>
                    setForm({ ...form, seo: { ...form.seo, sitemapBucket: e.target.value as SitemapBucket } })
                  }
                  className="uvmr-select text-xs"
                >
                  <option value="global-reports.xml">global-reports.xml</option>
                  <option value="regional-reports.xml">regional-reports.xml</option>
                  <option value="sitemap-reports.xml">sitemap-reports.xml</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">Dataset Content</label>
                <textarea
                  rows={3}
                  value={form.seo.datasetDescription || ''}
                  onChange={(e) => setForm({ ...form, seo: { ...form.seo, datasetDescription: e.target.value } })}
                  placeholder="Enter dataset contents, variables, or structured data overview..."
                  className="uvmr-textarea text-xs"
                />
              </div>
            </div>

            {/* Directives & Status */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.seo.indexable}
                    onChange={(e) => setForm({ ...form, seo: { ...form.seo, indexable: e.target.checked } })}
                  />
                  <span className="font-semibold">Index (Robots)</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.seo.doFollow}
                    onChange={(e) => setForm({ ...form, seo: { ...form.seo, doFollow: e.target.checked } })}
                  />
                  <span className="font-semibold">Do-Follow</span>
                </label>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[var(--text-muted)]">Workflow Status:</span>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as ApprovalStatus })}
                  className="uvmr-select !w-auto !min-h-[38px] text-xs font-bold"
                >
                  {mode === 'admin' ? (
                    <>
                      <option value="published">Published (Live Marketplace)</option>
                      <option value="pending_review">Pending Review</option>
                      <option value="changes_requested">Changes Requested</option>
                      <option value="draft">Draft</option>
                      <option value="unpublished">Unpublished</option>
                    </>
                  ) : (
                    <>
                      <option value="pending_review">Submit for UVMR Review</option>
                      <option value="draft">Save as Draft</option>
                    </>
                  )}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => goToStep(Math.max(0, step - 1))}
            className="px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold disabled:opacity-40"
          >
            &larr; Previous Step
          </button>
          {step < STEPS.length - 1 && (
            <button
              type="button"
              onClick={() => goToStep(Math.min(STEPS.length - 1, step + 1))}
              className="px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] text-xs font-semibold"
            >
              Next Step &rarr;
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold hover:bg-[var(--accent-crimson-hover)] inline-flex items-center gap-2 shadow-[var(--shadow-crimson)]"
          >
            <Save className="w-4 h-4" />
            <span>
              {mode === 'publisher' ? 'Save & Submit Report' : 'Save & Sync Live Marketplace'}
            </span>
          </button>
        </div>
      </div>

      {/* Live Preview Modal */}
      <ModalDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={form.title || 'Untitled Report'}
        subtitle={`${form.reportCode} \u2022 ${form.geography} \u2022 ${form.status.toUpperCase()}`}
        maxWidthClass="max-w-3xl"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <StatusBadge tone="crimson">{form.ownership === 'uvmr_original' ? 'UVMR Original' : '3rd-Party Publisher'}</StatusBadge>
            <StatusBadge tone="cyan">{form.seo.sitemapBucket}</StatusBadge>
          </div>
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-[var(--bg-subtle)]">
              <dt className="text-[0.65rem] text-[var(--text-muted)]">Base ({form.baseYear})</dt>
              <dd className="text-sm font-mono-telemetry font-bold">{form.baseYearValue}</dd>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-subtle)]">
              <dt className="text-[0.65rem] text-[var(--text-muted)]">Forecast ({form.forecastYear})</dt>
              <dd className="text-sm font-mono-telemetry font-bold">{form.forecastValue}</dd>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-subtle)]">
              <dt className="text-[0.65rem] text-[var(--text-muted)]">CAGR</dt>
              <dd className="text-sm font-mono-telemetry font-bold text-[var(--accent-emerald)]">{form.cagr}</dd>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-subtle)]">
              <dt className="text-[0.65rem] text-[var(--text-muted)]">Single / Ent</dt>
              <dd className="text-sm font-mono-telemetry font-bold">
                ${form.pricing.single} / ${form.pricing.enterprise}
              </dd>
            </div>
          </dl>
          <MarketTrajectoryChart data={form.marketStats} unit={form.marketStatsUnit} height={210} />
        </div>
      </ModalDialog>
    </form>
  );
};
