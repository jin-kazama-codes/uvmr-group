import React, { useMemo, useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart2,
  BookMarked,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FilePlus,
  FlaskConical,
  FolderKanban,
  LayoutDashboard,
  Plus,
  Sparkles,
} from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { GeographyRegion, ResearchProject, StudioStage } from '../../types/domain';
import { cn, formatDateShort } from '../../utils/format';
import { PortalShell, type PortalNavGroup } from '../../components/layout/PortalShell';
import { KpiCard, StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import { HorizontalBarChart } from '../../components/charts/EditorialCharts';
import { SeoHead } from '../../components/seo/SeoHead';

export const STUDIO_STAGE_ORDER: { key: StudioStage; label: string }[] = [
  { key: 'brief', label: 'Brief' },
  { key: 'sources', label: 'Sources' },
  { key: 'analysis', label: 'Analysis' },
  { key: 'market_model', label: 'Market Model' },
  { key: 'draft_report', label: 'Draft Report' },
  { key: 'analyst_review', label: 'Analyst Review' },
  { key: 'editorial_approval', label: 'Editorial Approval' },
  { key: 'publish', label: 'Publish' },
];

export const StudioLayout: React.FC = () => {
  const { state } = usePlatform();
  const activeCount = state.studioProjects.filter((p) => p.stage !== 'publish').length;

  const navGroups: PortalNavGroup[] = [
    {
      group: 'Research Studio',
      items: [
        { to: '/studio', end: true, label: 'Studio Dashboard', icon: LayoutDashboard },
        { to: '/studio/projects', end: true, label: 'Research Projects', icon: FolderKanban, badge: state.studioProjects.length },
        { to: '/studio/projects/new', label: 'Create Project', icon: FilePlus },
      ],
    },
    {
      group: 'Studio Repositories',
      items: [
        { to: '/studio/sources', label: 'Source & Evidence Library', icon: BookMarked },
        { to: '/studio/models', label: 'Market Sizing Models', icon: BarChart2 },
        { to: '/studio/approvals', label: 'Editorial Approval Queue', icon: ClipboardCheck, badge: activeCount },
      ],
    },
  ];

  return (
    <PortalShell
      subtitle="RESEARCH STUDIO"
      portalKey="studio"
      navGroups={navGroups}
      headerExtra={
        <div className="flex items-center gap-2.5">
          <StatusBadge tone="amber">
            <FlaskConical className="w-3.5 h-3.5" /> Internal UVMR Original Research Engine
          </StatusBadge>
        </div>
      }
    >
      <Outlet />
    </PortalShell>
  );
};

export const StudioDashboardPage: React.FC = () => {
  const { state } = usePlatform();
  const projects = state.studioProjects;

  const stageCounts = STUDIO_STAGE_ORDER.map((s) => ({
    label: s.label,
    value: projects.filter((p) => p.stage === s.key).length,
    displayValue: `${projects.filter((p) => p.stage === s.key).length} Projects`,
  }));

  const pendingApprovals = projects.filter((p) => p.stage === 'editorial_approval' || p.stage === 'analyst_review').length;
  const totalSources = projects.reduce((acc, p) => acc + p.sources.length, 0);

  return (
    <div className="space-y-6">
      <SeoHead title="UVMR Research Studio Dashboard | Internal Authoring" description="Internal UVMR original research production platform." />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <StatusBadge tone="crimson">Internal Proprietary Publishing</StatusBadge>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-display font-bold">UVMR Research Studio</h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Guided production from Research Brief through Econometric Market Model to Live Marketplace Publication.
          </p>
        </div>

        <Link
          to="/studio/projects/new"
          className="px-4 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold hover:bg-[var(--accent-crimson-hover)] inline-flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" /> New Research Project
        </Link>
      </div>

      {/* Phase 1 Clear Labeling Banner */}
      <div className="p-3.5 rounded-xl uvmr-liquid-glass border border-[var(--border-strong)] text-xs text-[var(--text-secondary)] flex items-center justify-between gap-3">
        <span>
          <strong className="text-[var(--text-primary)]">Phase 1 UI Note:</strong> All market sizing tables, source logs, and forecast curves in Studio are clearly labeled simulated mock workspaces ready for Phase 2 database &amp; AI indexing.
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Studio Projects" value={projects.length} icon={<FolderKanban className="w-5 h-5" />} accent="cyan" />
        <KpiCard label="Awaiting Editorial Approval" value={pendingApprovals} icon={<ClipboardCheck className="w-5 h-5" />} accent="amber" />
        <KpiCard label="Published Original Reports" value={projects.filter((p) => p.stage === 'publish').length} icon={<CheckCircle2 className="w-5 h-5" />} accent="emerald" />
        <KpiCard label="Evidence Sources Logged" value={totalSources} sublabel="Mock primary & filings" icon={<Database className="w-5 h-5" />} accent="crimson" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 uvmr-card p-6 space-y-4">
          <h2 className="text-base font-display font-bold">8-Stage Production Pipeline</h2>
          <HorizontalBarChart items={stageCounts} />
        </div>

        <div className="lg:col-span-7 uvmr-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-display font-bold">Active Research Dossiers</h2>
            <Link to="/studio/projects" className="text-xs font-semibold text-[var(--accent-crimson)] hover:underline">
              All Projects &rarr;
            </Link>
          </div>
          <div className="space-y-3">
            {projects.map((p) => {
              const ind = state.industries.find((i) => i.id === p.industryId);
              const stageIndex = STUDIO_STAGE_ORDER.findIndex((s) => s.key === p.stage);
              const pct = Math.round(((stageIndex + 1) / STUDIO_STAGE_ORDER.length) * 100);
              return (
                <Link
                  key={p.id}
                  to={`/studio/projects/${p.id}`}
                  className="uvmr-card p-4 block hover:border-[var(--accent-crimson)] space-y-2.5 bg-[var(--bg-subtle)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono-telemetry font-bold text-[var(--accent-crimson)]">{p.projectCode}</span>
                      <StatusBadge tone={p.priority === 'Flagship' ? 'crimson' : 'cyan'}>{p.priority}</StatusBadge>
                      <span className="text-xs text-[var(--text-muted)]">{ind?.name}</span>
                    </div>
                    <StatusBadge tone={p.stage === 'publish' ? 'emerald' : 'amber'}>
                      {STUDIO_STAGE_ORDER[stageIndex]?.label} ({pct}%)
                    </StatusBadge>
                  </div>
                  <h3 className="text-sm font-display font-bold text-[var(--text-primary)]">{p.title}</h3>
                  <div className="h-1.5 rounded-full bg-[var(--bg-card)] overflow-hidden">
                    <div className="h-full bg-[var(--accent-crimson)] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex justify-between text-[0.7rem] text-[var(--text-muted)]">
                    <span>Lead: {p.leadAnalyst}</span>
                    <span>Target Release: {formatDateShort(p.targetPublishDate)}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export const StudioProjectListPage: React.FC = () => {
  const { state } = usePlatform();
  const [stageFilter, setStageFilter] = useState<'all' | StudioStage>('all');

  const filtered = useMemo(
    () => state.studioProjects.filter((p) => stageFilter === 'all' || p.stage === stageFilter),
    [state.studioProjects, stageFilter]
  );

  return (
    <div className="space-y-6">
      <SeoHead title="Research Project List | UVMR Studio" description="Manage internal research projects." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-display font-bold">Research Project List</h1>
        <Link
          to="/studio/projects/new"
          className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Create Research Project
        </Link>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setStageFilter('all')}
          className={cn(
            'px-3 py-1.5 rounded-lg text-xs font-semibold border',
            stageFilter === 'all'
              ? 'bg-[var(--accent-crimson)] text-white border-[var(--accent-crimson)]'
              : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
          )}
        >
          All Stages ({state.studioProjects.length})
        </button>
        {STUDIO_STAGE_ORDER.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setStageFilter(s.key)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-semibold border',
              stageFilter === s.key
                ? 'bg-[var(--accent-crimson)] text-white border-[var(--accent-crimson)]'
                : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((p) => {
          const ind = state.industries.find((i) => i.id === p.industryId);
          return (
            <div key={p.id} className="uvmr-card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono-telemetry font-bold text-[var(--accent-crimson)]">
                    {p.projectCode} &rarr; {p.targetReportCode}
                  </span>
                  <StatusBadge tone={p.stage === 'publish' ? 'emerald' : 'cyan'}>
                    {STUDIO_STAGE_ORDER.find((s) => s.key === p.stage)?.label}
                  </StatusBadge>
                </div>
                <h2 className="text-base font-display font-bold text-[var(--text-primary)]">{p.title}</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {ind?.name} &bull; {p.geographies.join(', ')}
                </p>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{p.brief.objective}</p>
              </div>
              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <span className="text-[var(--text-muted)]">Lead: {p.leadAnalyst}</span>
                <Link
                  to={`/studio/projects/${p.id}`}
                  className="font-bold text-[var(--accent-crimson)] hover:underline inline-flex items-center gap-1"
                >
                  Open Studio Workspace <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const GEO_OPTIONS: GeographyRegion[] = [
  'Global',
  'North America',
  'Europe',
  'Asia-Pacific',
  'India',
  'Middle East & Africa',
  'Latin America',
];

export const StudioCreateProjectPage: React.FC = () => {
  const { state, createStudioProject } = usePlatform();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [industryId, setIndustryId] = useState(state.industries[0]?.id ?? 'ind-logistics');
  const [geographies, setGeographies] = useState<GeographyRegion[]>(['Global', 'North America']);
  const [leadAnalyst, setLeadAnalyst] = useState('Dr. Meera Subramanian');
  const [reviewer, setReviewer] = useState('Elena Vance');
  const [priority, setPriority] = useState<ResearchProject['priority']>('Flagship');
  const [targetPublishDate, setTargetPublishDate] = useState('2027-02-15');
  const [objective, setObjective] = useState('');
  const [hypothesis, setHypothesis] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const project = createStudioProject({
      title,
      industryId,
      geographies,
      leadAnalyst,
      reviewer,
      priority,
      targetPublishDate,
      objective,
      hypothesis,
    });
    pushToast({
      title: `Created Studio Project ${project.projectCode}`,
      description: 'Entering guided 8-stage research workspace.',
    });
    navigate(`/studio/projects/${project.id}`);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <SeoHead title="Create Research Project | UVMR Studio" description="Initialize new UVMR original research dossier." />
      <div>
        <StatusBadge tone="crimson">Stage 1: Research Initiation</StatusBadge>
        <h1 className="mt-1.5 text-2xl font-display font-bold">Create Internal Research Project</h1>
      </div>

      <form onSubmit={handleSubmit} className="uvmr-card p-6 space-y-5">
        <div>
          <label className="block text-xs font-semibold mb-1">Research Dossier Title *</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Global Industrial Heat Pumps & Waste-Heat Recovery Market"
            className="uvmr-input"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Industry Vertical *</label>
            <select value={industryId} onChange={(e) => setIndustryId(e.target.value)} className="uvmr-select">
              {state.industries.map((ind) => (
                <option key={ind.id} value={ind.id}>
                  {ind.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Priority Tier</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as ResearchProject['priority'])}
              className="uvmr-select"
            >
              <option value="Flagship">Flagship</option>
              <option value="High">High</option>
              <option value="Standard">Standard</option>
            </select>
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold mb-1.5">Geography Coverage</span>
          <div className="flex flex-wrap gap-1.5">
            {GEO_OPTIONS.map((g) => {
              const active = geographies.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() =>
                    setGeographies(active ? geographies.filter((x) => x !== g) : [...geographies, g])
                  }
                  className={cn(
                    'px-3 py-1 rounded-lg text-xs font-semibold border',
                    active
                      ? 'bg-[var(--accent-crimson-soft)] border-[var(--accent-crimson)] text-[var(--accent-crimson)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                  )}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Lead Analyst</label>
            <input value={leadAnalyst} onChange={(e) => setLeadAnalyst(e.target.value)} className="uvmr-input" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Editorial Reviewer</label>
            <input value={reviewer} onChange={(e) => setReviewer(e.target.value)} className="uvmr-input" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Target Publication</label>
            <input type="date" value={targetPublishDate} onChange={(e) => setTargetPublishDate(e.target.value)} className="uvmr-input" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Research Objective &amp; Scope *</label>
          <textarea
            rows={3}
            required
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            placeholder="Define market boundaries, primary value-chain nodes, and modeling targets..."
            className="uvmr-textarea"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Initial Core Hypothesis</label>
          <input
            value={hypothesis}
            onChange={(e) => setHypothesis(e.target.value)}
            placeholder="Primary demand inflection driver hypothesis..."
            className="uvmr-input"
          />
        </div>

        <div className="flex justify-end gap-2">
          <Link to="/studio/projects" className="px-4 py-2.5 rounded-xl border border-[var(--border-strong)] text-xs font-semibold">
            Cancel
          </Link>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold inline-flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" /> Create Project &amp; Launch Studio
          </button>
        </div>
      </form>
    </div>
  );
};

export const StudioSourcesDirectoryPage: React.FC = () => {
  const { state } = usePlatform();
  return (
    <div className="space-y-6">
      <SeoHead title="Global Source & Evidence Library | UVMR Studio" description="Cross-project evidence log." />
      <h1 className="text-2xl font-display font-bold">Studio Source &amp; Evidence Library (Mock Logs)</h1>
      <div className="uvmr-table-region">
        <table className="uvmr-table">
          <thead>
            <tr>
              <th>Project</th>
              <th>Source Title</th>
              <th>Type</th>
              <th>Citation</th>
              <th>Verified</th>
            </tr>
          </thead>
          <tbody>
            {state.studioProjects.flatMap((p) =>
              p.sources.map((s) => (
                <tr key={s.id}>
                  <td>
                    <Link to={`/studio/projects/${p.id}`} className="font-mono-telemetry font-bold text-[var(--accent-crimson)] hover:underline">
                      {p.projectCode}
                    </Link>
                  </td>
                  <th className="font-semibold text-[var(--text-primary)]">{s.title}</th>
                  <td><StatusBadge tone="neutral">{s.type}</StatusBadge></td>
                  <td className="text-xs">{s.citation}</td>
                  <td><StatusBadge tone={s.verified ? 'emerald' : 'amber'}>{s.verified ? 'Verified' : 'Pending'}</StatusBadge></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const StudioModelsDirectoryPage: React.FC = () => {
  const { state } = usePlatform();
  return (
    <div className="space-y-6">
      <SeoHead title="Market Sizing & Forecast Models | UVMR Studio" description="Active econometric TAM/SAM/SOM models." />
      <h1 className="text-2xl font-display font-bold">Market Sizing &amp; Forecast Models (Simulated Mock)</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.studioProjects.map((p) => (
          <div key={p.id} className="uvmr-card p-5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono-telemetry font-bold text-[var(--accent-crimson)]">{p.projectCode}</span>
              <StatusBadge tone="neutral">Scenario: {p.marketModel.activeScenario.toUpperCase()}</StatusBadge>
            </div>
            <h2 className="text-base font-display font-bold">{p.title}</h2>
            <dl className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[var(--bg-subtle)] text-xs font-mono-telemetry">
              <div>
                <dt className="text-[var(--text-muted)]">Base ({p.marketModel.baseYear})</dt>
                <dd className="font-bold">${p.marketModel.baseValue}B</dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">Base CAGR</dt>
                <dd className="font-bold text-[var(--accent-emerald)]">{p.marketModel.baseCagr}%</dd>
              </div>
              <div>
                <dt className="text-[var(--text-muted)]">TAM / SAM</dt>
                <dd className="font-bold">${p.marketModel.tamUsd}B / ${p.marketModel.samUsd}B</dd>
              </div>
            </dl>
            <Link to={`/studio/projects/${p.id}`} className="text-xs font-bold text-[var(--accent-crimson)] hover:underline inline-block">
              Open Model Builder &rarr;
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export const StudioApprovalsQueuePage: React.FC = () => {
  const { state, publishStudioProjectToMarketplace } = usePlatform();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <SeoHead title="Editorial Approval Queue | UVMR Studio" description="Approve and publish internal research dossiers." />
      <h1 className="text-2xl font-display font-bold">Editorial Review &amp; Approval Queue</h1>
      <div className="space-y-3">
        {state.studioProjects.map((p) => (
          <div key={p.id} className="uvmr-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono-telemetry font-bold text-[var(--accent-crimson)]">{p.projectCode}</span>
                <StatusBadge tone={p.stage === 'publish' ? 'emerald' : 'amber'}>
                  {STUDIO_STAGE_ORDER.find((s) => s.key === p.stage)?.label}
                </StatusBadge>
              </div>
              <h2 className="text-base font-display font-bold mt-1">{p.title}</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Lead: {p.leadAnalyst} &bull; Reviewer: {p.reviewer}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link to={`/studio/projects/${p.id}`} className="px-3.5 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-semibold">
                Inspect Workspace
              </Link>
              {p.stage !== 'publish' && (
                <button
                  type="button"
                  onClick={() => {
                    const rep = publishStudioProjectToMarketplace(p.id);
                    if (rep) {
                      pushToast({ title: 'Published to Marketplace!', description: `${rep.reportCode} is now live.` });
                      navigate(`/reports/${rep.slug}`);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold"
                >
                  Approve &amp; Publish
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
