import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { Report } from '../../types/domain';
import { cn, formatCurrencyFromUsd, formatDateShort } from '../../utils/format';
import { StatusBadge } from '../ui/UiPrimitives';
import { MagicCard } from '../magic/MagicSurfaces';

interface ReportCardProps {
  report: Report;
  compact?: boolean;
}

export const ReportCard: React.FC<ReportCardProps> = ({ report, compact = false }) => {
  const { state } = usePlatform();

  const industry = state.industries.find((i) => i.id === report.industryId);
  const publisher = state.publishers.find((p) => p.id === report.publisherId);

  return (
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
            <Link
              to={`/reports/${report.slug}/request-sample`}
              className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              Free Sample Report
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
  );
};
