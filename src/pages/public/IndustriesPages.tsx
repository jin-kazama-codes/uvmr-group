import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { MacroCluster } from '../../types/domain';
import { cn } from '../../utils/format';
import { Breadcrumbs } from '../../components/ui/UiPrimitives';
import { SeoHead } from '../../components/seo/SeoHead';

export const IndustriesDirectoryPage: React.FC = () => {
  const { state } = usePlatform();
  const navigate = useNavigate();
  const [cluster, setCluster] = useState<'all' | MacroCluster>('all');
  const [reportQuery, setReportQuery] = useState('');

  const visibleIndustries = useMemo(
    () => state.industries.filter((ind) => cluster === 'all' || ind.cluster === cluster),
    [state.industries, cluster]
  );

  const handleReportSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = reportQuery.trim();
    navigate(q ? `/reports?q=${encodeURIComponent(q)}` : '/reports');
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <SeoHead
        title="15 Strategic Industry Verticals Directory | UVMR Group"
        description="Browse all 15 strategic market research sectors covered by UVMR Group across global publishers and proprietary research."
        canonical="https://uvmrgroup.com/industries"
      />

      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Industry Directory' }]} />

      <div className="flex flex-col gap-5 pb-6 border-b border-[var(--border-subtle)]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent-crimson)]">
              Global Sector Taxonomy
            </span>
            <h1 className="mt-1 text-2xl sm:text-4xl font-display font-bold text-[var(--text-primary)] tracking-tight">
              15 Strategic Industry Verticals
            </h1>
          </div>

          <form onSubmit={handleReportSearch} className="flex items-center gap-2 w-full lg:w-auto lg:min-w-[360px]">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={reportQuery}
                onChange={(e) => setReportQuery(e.target.value)}
                placeholder="Search market intelligence report..."
                className="uvmr-input !pl-9 !min-h-[42px] text-xs"
              />
            </div>
            <button
              type="submit"
              className="min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-[#C81E32] to-[#E54B5D] text-white text-xs font-bold shadow-[0_6px_18px_rgba(200,30,50,0.28)] hover:brightness-110 transition-all shrink-0"
            >
              Search Reports
            </button>
          </form>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All Verticals (15)' },
            { id: 'tech', label: 'Tech & Mobility' },
            { id: 'infra', label: 'Infrastructure & BFSI' },
            { id: 'industry', label: 'Industrial & Logistics' },
            { id: 'consumer', label: 'Health & Consumer' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setCluster(btn.id as 'all' | MacroCluster)}
              className={cn(
                'px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors',
                cluster === btn.id
                  ? 'bg-[var(--accent-crimson)] text-white border-[var(--accent-crimson)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
              )}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleIndustries.map((ind) => {
          const liveReports = state.reports.filter(
            (r) => r.industryId === ind.id && r.status === 'published'
          ).length;
          return (
            <article key={ind.id} className="uvmr-card uvmr-card-interactive overflow-hidden flex flex-col">
              <div className="relative h-48 overflow-hidden">
                <img src={ind.image} alt={ind.name} className="w-full h-full object-cover" loading="lazy" />
                <div
                  className="absolute inset-0"
                  style={{
                    background: 'linear-gradient(180deg, rgba(6,12,24,0.2) 0%, rgba(6,12,24,0.88) 100%)',
                  }}
                />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                  <div>
                    <span className="text-[0.65rem] font-mono-telemetry uppercase tracking-wider text-cyan-300">
                      {ind.clusterLabel}
                    </span>
                    <h2 className="text-lg font-display font-bold text-white">{ind.name}</h2>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-black/60 text-white text-[0.7rem] font-mono-telemetry">
                    {ind.baselineReportsCount + liveReports} Reports
                  </span>
                </div>
              </div>

              <div className="p-5">
                <Link
                  to={`/reports?industry=${ind.slug}`}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#C81E32] to-[#E54B5D] text-white text-sm font-bold shadow-[0_6px_18px_rgba(200,30,50,0.28)] hover:brightness-110 transition-all flex items-center justify-center gap-2"
                >
                  <span>Reports</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
