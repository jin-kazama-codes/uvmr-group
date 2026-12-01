import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Building2, Check, Eye, FileSpreadsheet, Scale, Sparkles } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { Report } from '../../types/domain';
import { cn, formatCurrencyFromUsd, formatDateShort } from '../../utils/format';
import { ModalDialog } from '../ui/ModalDialog';
import { StatusBadge } from '../ui/UiPrimitives';
import { MagicCard } from '../magic/MagicSurfaces';

interface ReportCardProps {
  report: Report;
  compact?: boolean;
}

export const ReportCard: React.FC<ReportCardProps> = ({ report, compact = false }) => {
  const { state, toggleSaveReport, toggleCompareReport } = usePlatform();
  const [previewOpen, setPreviewOpen] = useState(false);

  const industry = state.industries.find((i) => i.id === report.industryId);
  const publisher = state.publishers.find((p) => p.id === report.publisherId);
  const isSaved = state.savedReportIds.includes(report.id);
  const isCompared = state.compareReportIds.includes(report.id);

  return (
    <>
      <MagicCard
        liquidGlass
        className={cn(
          'uvmr-card-interactive overflow-hidden flex flex-col justify-between',
          compact ? 'p-4' : 'p-5 sm:p-6'
        )}
      >
        <div>
          {/* Top badges */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[0.68rem] font-mono-telemetry font-bold px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                {report.reportCode}
              </span>
              {industry && (
                <Link
                  to={`/industries/${industry.slug}`}
                  className="text-[0.7rem] font-semibold text-[var(--accent-crimson)] hover:underline"
                >
                  {industry.name}
                </Link>
              )}
              <StatusBadge tone={report.ownership === 'uvmr_original' ? 'crimson' : 'neutral'}>
                {report.ownership === 'uvmr_original' ? (
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> UVMR Original
                  </span>
                ) : (
                  publisher?.name || 'Verified Publisher'
                )}
              </StatusBadge>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleCompareReport(report.id)}
                title={isCompared ? 'Remove from comparison' : 'Add to comparison (max 3)'}
                aria-pressed={isCompared}
                className={cn(
                  'px-2 py-1 rounded-lg border text-[0.68rem] font-semibold inline-flex items-center gap-1 transition-colors',
                  isCompared
                    ? 'border-[var(--accent-crimson)] bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)]'
                    : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                )}
              >
                <Scale className="w-3 h-3" />
                <span>{isCompared ? 'Comparing' : 'Compare'}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleSaveReport(report.id)}
                title={isSaved ? 'Remove from saved reports' : 'Save report'}
                aria-label={isSaved ? 'Remove from saved reports' : 'Save report'}
                aria-pressed={isSaved}
                className={cn(
                  'w-8 h-8 rounded-lg border inline-flex items-center justify-center transition-colors',
                  isSaved
                    ? 'border-[var(--accent-crimson)] bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)]'
                    : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                )}
              >
                <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          {/* Title & Subtitle */}
          <div className="flex flex-col sm:flex-row gap-4">
            {!compact && (
              <Link
                to={`/reports/${report.slug}`}
                className="w-full sm:w-32 h-24 rounded-xl overflow-hidden border border-[var(--border-subtle)] shrink-0 bg-[var(--bg-subtle)] block"
              >
                <img
                  src={report.coverImage}
                  alt={report.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </Link>
            )}

            <div className="min-w-0 flex-1">
              <h3 className="text-base sm:text-lg font-display font-bold text-[var(--text-primary)] leading-snug">
                <Link to={`/reports/${report.slug}`} className="hover:text-[var(--accent-crimson)] transition-colors">
                  {report.title}
                </Link>
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] line-clamp-2">{report.subtitle}</p>
            </div>
          </div>

          {/* Semantic Telemetry Strip */}
          <dl className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
            <div>
              <dt className="text-[0.65rem] uppercase tracking-wider text-[var(--text-muted)]">Base ({report.baseYear})</dt>
              <dd className="text-xs font-mono-telemetry font-bold text-[var(--text-primary)] mt-0.5">
                {report.baseYearValue}
              </dd>
            </div>
            <div>
              <dt className="text-[0.65rem] uppercase tracking-wider text-[var(--text-muted)]">Forecast ({report.forecastYear})</dt>
              <dd className="text-xs font-mono-telemetry font-bold text-[var(--text-primary)] mt-0.5">
                {report.forecastValue}
              </dd>
            </div>
            <div>
              <dt className="text-[0.65rem] uppercase tracking-wider text-[var(--text-muted)]">CAGR (Mock)</dt>
              <dd className="text-xs font-mono-telemetry font-bold text-[var(--accent-emerald)] mt-0.5">
                {report.cagr}
              </dd>
            </div>
            <div>
              <dt className="text-[0.65rem] uppercase tracking-wider text-[var(--text-muted)]">Geography</dt>
              <dd className="text-xs font-semibold text-[var(--text-secondary)] mt-0.5 truncate">{report.geography}</dd>
            </div>
          </dl>
        </div>

        {/* Bottom Actions & Licensing */}
        <div className="mt-4 pt-3.5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
            <span>
              From{' '}
              <strong className="text-sm font-mono-telemetry text-[var(--text-primary)]">
                {formatCurrencyFromUsd(report.pricing.single, state.currency)}
              </strong>{' '}
              <span className="text-[0.68rem]">(Single License)</span>
            </span>
            <span className="hidden sm:inline">&bull;</span>
            <span className="hidden sm:inline">{report.pagesCount} pages</span>
            <span className="hidden md:inline">&bull;</span>
            <span className="hidden md:inline">{formatDateShort(report.publishedAt)}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
            <Link
              to={`/reports/${report.slug}/request-sample`}
              className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              Sample
            </Link>
            <Link
              to={`/reports/${report.slug}`}
              className="px-3.5 py-1.5 rounded-lg bg-[var(--accent-crimson)] text-white text-xs font-semibold hover:bg-[var(--accent-crimson-hover)] transition-colors"
            >
              View Report
            </Link>
          </div>
        </div>
      </MagicCard>

      {/* Quick Report Preview Modal */}
      <ModalDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={report.title}
        subtitle={`${report.reportCode} • ${publisher?.name || 'UVMR'} • ${report.geography} • Phase 1 Mock Dataset`}
        maxWidthClass="max-w-3xl"
        footer={
          <>
            <Link
              to={`/reports/${report.slug}/request-sample`}
              onClick={() => setPreviewOpen(false)}
              className="px-4 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-card)]"
            >
              Request Free Sample
            </Link>
            <Link
              to={`/reports/${report.slug}`}
              onClick={() => setPreviewOpen(false)}
              className="px-5 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-semibold hover:bg-[var(--accent-crimson-hover)]"
            >
              Open Full Report Dossier &rarr;
            </Link>
          </>
        }
      >
        <div className="space-y-5">
          <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {report.aeoBrief}
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
              <dt className="text-[0.65rem] uppercase text-[var(--text-muted)]">Base ({report.baseYear})</dt>
              <dd className="text-sm font-mono-telemetry font-bold text-[var(--text-primary)] mt-0.5">
                {report.baseYearValue}
              </dd>
            </div>
            <div className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
              <dt className="text-[0.65rem] uppercase text-[var(--text-muted)]">Forecast ({report.forecastYear})</dt>
              <dd className="text-sm font-mono-telemetry font-bold text-[var(--text-primary)] mt-0.5">
                {report.forecastValue}
              </dd>
            </div>
            <div className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
              <dt className="text-[0.65rem] uppercase text-[var(--text-muted)]">CAGR</dt>
              <dd className="text-sm font-mono-telemetry font-bold text-[var(--accent-emerald)] mt-0.5">{report.cagr}</dd>
            </div>
            <div className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
              <dt className="text-[0.65rem] uppercase text-[var(--text-muted)]">Study Horizon</dt>
              <dd className="text-sm font-mono-telemetry font-bold text-[var(--text-primary)] mt-0.5">
                {report.studyHorizon}
              </dd>
            </div>
          </dl>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                Table of Contents Highlights
              </h4>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                {report.toc.slice(0, 4).map((ch) => (
                  <li key={ch.number} className="flex items-start gap-2">
                    <span className="font-mono-telemetry font-bold text-[var(--accent-crimson)]">{ch.number}.</span>
                    <span>{ch.title}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[var(--accent-emerald)]" />
                Licensing Tiers ({state.currency})
              </h4>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between p-2 rounded-lg bg-[var(--bg-subtle)]">
                  <span>Single User License</span>
                  <strong className="font-mono-telemetry">
                    {formatCurrencyFromUsd(report.pricing.single, state.currency)}
                  </strong>
                </div>
                <div className="flex justify-between p-2 rounded-lg bg-[var(--accent-crimson-soft)] border border-[var(--accent-crimson)]/30">
                  <span className="font-semibold text-[var(--text-primary)]">Multi-User (5 Seats)</span>
                  <strong className="font-mono-telemetry text-[var(--accent-crimson)]">
                    {formatCurrencyFromUsd(report.pricing.multi, state.currency)}
                  </strong>
                </div>
                <div className="flex justify-between p-2 rounded-lg bg-[var(--bg-subtle)]">
                  <span>Corporate Enterprise</span>
                  <strong className="font-mono-telemetry">
                    {formatCurrencyFromUsd(report.pricing.enterprise, state.currency)}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
            {report.formats.map((f) => (
              <span key={f} className="inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-[var(--accent-emerald)]" /> {f}
              </span>
            ))}
          </div>
        </div>
      </ModalDialog>
    </>
  );
};
