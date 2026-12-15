import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BarChart2,
  BookMarked,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Eye,
  FileEdit,
  Globe,
  ListChecks,
  MessageSquare,
  Plus,
  Rocket,
  StickyNote,
  Target,
  Trash2,
} from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { GeographyRegion, StudioChartConfig, StudioSource } from '../../types/domain';
import { calcForecastValue, cn } from '../../utils/format';
import { STUDIO_STAGE_ORDER } from './ResearchStudioPages';
import { EmptyState, StatusBadge, useToast } from '../../components/ui/UiPrimitives';
import { RichTextEditor } from '../../components/ui/RichTextEditor';
import { DonutBreakdownChart, MarketTrajectoryChart } from '../../components/charts/EditorialCharts';
import { SeoHead } from '../../components/seo/SeoHead';

type StudioTab =
  | 'overview'
  | 'brief'
  | 'milestones'
  | 'sources'
  | 'notes'
  | 'tables'
  | 'model'
  | 'editor'
  | 'charts'
  | 'review'
  | 'approval'
  | 'preview'
  | 'publish';

const STUDIO_TABS: { id: StudioTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Project Details', icon: Target },
  { id: 'brief', label: 'Brief & Scope', icon: FileEdit },
  { id: 'milestones', label: 'Milestones & Tasks', icon: ListChecks },
  { id: 'sources', label: 'Source Library', icon: BookMarked },
  { id: 'notes', label: 'Research Notes', icon: StickyNote },
  { id: 'tables', label: 'Market Data Tables', icon: Database },
  { id: 'model', label: 'Market Model', icon: BarChart2 },
  { id: 'editor', label: 'Section Editor', icon: FileEdit },
  { id: 'charts', label: 'Chart Builder', icon: BarChart2 },
  { id: 'review', label: 'Editorial Review', icon: MessageSquare },
  { id: 'approval', label: 'Approval Workflow', icon: ClipboardCheck },
  { id: 'preview', label: 'Report Preview', icon: Eye },
  { id: 'publish', label: 'Publish to Marketplace', icon: Rocket },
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

export const StudioProjectWorkspacePage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, updateStudioProject, advanceStudioStage, publishStudioProjectToMarketplace } = usePlatform();
  const { pushToast } = useToast();

  const project = state.studioProjects.find((p) => p.id === id);
  const [tab, setTab] = useState<StudioTab>('overview');

  // Form states for quick inline creation
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newSourceTitle, setNewSourceTitle] = useState('');
  const [newSourceCitation, setNewSourceCitation] = useState('');
  const [newSourceType, setNewSourceType] = useState<StudioSource['type']>('Primary Interview');
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteBody, setNewNoteBody] = useState('');
  const [newComment, setNewComment] = useState('');
  const [newCommentChapter, setNewCommentChapter] = useState('Chapter 2: Market Statistics');

  const modeledSeries = useMemo(() => {
    if (!project) return [];
    const m = project.marketModel;
    const cagr =
      m.activeScenario === 'conservative'
        ? m.conservativeCagr
        : m.activeScenario === 'optimistic'
          ? m.optimisticCagr
          : m.baseCagr;
    const span = Math.max(1, m.forecastYear - m.baseYear);
    return Array.from({ length: span + 1 }, (_, i) => ({
      year: String(m.baseYear + i),
      value: calcForecastValue(m.baseValue, cagr, i),
    }));
  }, [project]);

  if (!project) {
    return (
      <EmptyState
        title="Studio Project Not Found"
        description="The requested Research Studio project does not exist."
        action={
          <Link to="/studio/projects" className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold">
            Back to Studio Projects
          </Link>
        }
      />
    );
  }

  const industry = state.industries.find((i) => i.id === project.industryId);
  const activeStageIdx = STUDIO_STAGE_ORDER.findIndex((s) => s.key === project.stage);
  const activeCagr =
    project.marketModel.activeScenario === 'conservative'
      ? project.marketModel.conservativeCagr
      : project.marketModel.activeScenario === 'optimistic'
        ? project.marketModel.optimisticCagr
        : project.marketModel.baseCagr;
  const forecastHorizonYears = Math.max(1, project.marketModel.forecastYear - project.marketModel.baseYear);
  const forecastVal = calcForecastValue(project.marketModel.baseValue, activeCagr, forecastHorizonYears);

  const handlePublish = () => {
    const published = publishStudioProjectToMarketplace(project.id);
    if (published) {
      pushToast({
        title: 'Published to UVMR Marketplace!',
        description: `${published.reportCode} is now live across Public Catalog, Industry Hub & JSON-LD Search.`,
      });
      navigate(`/reports/${published.slug}`);
    }
  };

  return (
    <div className="space-y-6">
      <SeoHead title={`${project.projectCode} â€” UVMR Research Studio`} description={project.title} />

      {/* Top Project Header + 8-Stage Pipeline Stepper */}
      <div className="uvmr-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono-telemetry font-bold px-2.5 py-0.5 rounded bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)]">
                {project.projectCode} &rarr; {project.targetReportCode}
              </span>
              <StatusBadge tone="neutral">{industry?.name}</StatusBadge>
              <StatusBadge tone={project.stage === 'publish' ? 'emerald' : 'amber'}>
                {STUDIO_STAGE_ORDER[activeStageIdx]?.label}
              </StatusBadge>
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-bold text-[var(--text-primary)]">{project.title}</h1>
            <p className="text-xs text-[var(--text-muted)]">
              Lead Analyst: <strong>{project.leadAnalyst}</strong> &bull; Reviewer: <strong>{project.reviewer}</strong> &bull;
              Phase 1 Simulated Mock Workspace
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            {project.linkedReportId && (
              <Link
                to={`/reports/${project.targetSlug}`}
                className="px-3.5 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-semibold text-[var(--accent-emerald)]"
              >
                View Live in Marketplace &rarr;
              </Link>
            )}
            <button
              type="button"
              onClick={() => setTab('publish')}
              className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold hover:bg-[var(--accent-crimson-hover)] inline-flex items-center gap-1.5"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Publish Report</span>
            </button>
          </div>
        </div>

        {/* Guided Workflow Bar: Brief -> Sources -> Analysis -> Market Model -> Draft Report -> Analyst Review -> Editorial Approval -> Publish */}
        <div className="pt-3 border-t border-[var(--border-subtle)] overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-[740px]">
            {STUDIO_STAGE_ORDER.map((st, idx) => {
              const done = idx < activeStageIdx || (st.key === 'publish' && project.stage === 'publish');
              const current = idx === activeStageIdx;
              return (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => {
                    advanceStudioStage(project.id, st.key);
                    pushToast({ title: 'Stage Updated', description: `Moved to ${st.label}` });
                  }}
                  className={cn(
                    'flex-1 px-2.5 py-2 rounded-lg text-[0.7rem] font-semibold border text-center transition-all flex items-center justify-center gap-1',
                    current
                      ? 'bg-[var(--accent-crimson)] text-white border-[var(--accent-crimson)] shadow-sm'
                      : done
                        ? 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] border-[var(--accent-emerald)]/30'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border-[var(--border-subtle)]'
                  )}
                >
                  {done && <Check className="w-3 h-3 shrink-0" />}
                  <span className="truncate">{st.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Studio Module Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {STUDIO_TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors',
                active
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--accent-crimson)] shadow-sm'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
              )}
            >
              <Icon className="w-3.5 h-3.5 text-[var(--accent-crimson)]" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB PANELS */}
      <div className="uvmr-card p-6 space-y-6">
        {tab === 'overview' && (
          <div className="space-y-6">
            <h2 className="text-lg font-display font-bold">Project Details &amp; Progress Summary</h2>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[var(--bg-subtle)]">
                <dt className="text-[var(--text-muted)]">Modeled Base ({project.marketModel.baseYear})</dt>
                <dd className="text-lg font-mono-telemetry font-bold mt-1">US$ {project.marketModel.baseValue} Bn</dd>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg-subtle)]">
                <dt className="text-[var(--text-muted)]">Modeled Forecast ({project.marketModel.forecastYear})</dt>
                <dd className="text-lg font-mono-telemetry font-bold mt-1">US$ {forecastVal} Bn</dd>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg-subtle)]">
                <dt className="text-[var(--text-muted)]">Active Scenario CAGR</dt>
                <dd className="text-lg font-mono-telemetry font-bold text-[var(--accent-emerald)] mt-1">{activeCagr}%</dd>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg-subtle)]">
                <dt className="text-[var(--text-muted)]">Sources / Tasks</dt>
                <dd className="text-lg font-mono-telemetry font-bold mt-1">
                  {project.sources.length} / {project.tasks.filter((t) => t.status === 'done').length} of {project.tasks.length}
                </dd>
              </div>
            </dl>
            <MarketTrajectoryChart
              data={modeledSeries}
              unit={project.marketModel.unit}
              title={`Active Model Trajectory (${project.marketModel.activeScenario.toUpperCase()} Scenario)`}
              height={240}
            />
          </div>
        )}

        {tab === 'brief' && (
          <div className="space-y-5">
            <h2 className="text-lg font-display font-bold">Research Brief, Objectives, Industry &amp; Geography</h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Research Objective</label>
              <textarea
                rows={3}
                value={project.brief.objective}
                onChange={(e) =>
                  updateStudioProject({ ...project, brief: { ...project.brief, objective: e.target.value } })
                }
                className="uvmr-textarea"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Industry Vertical</label>
                <select
                  value={project.industryId}
                  onChange={(e) => updateStudioProject({ ...project, industryId: e.target.value })}
                  className="uvmr-select"
                >
                  {state.industries.map((ind) => (
                    <option key={ind.id} value={ind.id}>{ind.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <span className="block text-xs font-semibold mb-1.5">Target Geographies</span>
                <div className="flex flex-wrap gap-1.5">
                  {GEOS.map((g) => {
                    const active = project.geographies.includes(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() =>
                          updateStudioProject({
                            ...project,
                            geographies: active ? project.geographies.filter((x) => x !== g) : [...project.geographies, g],
                          })
                        }
                        className={cn(
                          'px-2.5 py-1 rounded-lg text-xs font-semibold border',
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
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Core Hypothesis</label>
              <input
                value={project.brief.hypothesis}
                onChange={(e) =>
                  updateStudioProject({ ...project, brief: { ...project.brief, hypothesis: e.target.value } })
                }
                className="uvmr-input"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">In-Scope Taxonomy (one per line)</label>
                <textarea
                  rows={4}
                  value={project.brief.scopeIn.join('\n')}
                  onChange={(e) =>
                    updateStudioProject({
                      ...project,
                      brief: { ...project.brief, scopeIn: e.target.value.split('\n').filter(Boolean) },
                    })
                  }
                  className="uvmr-textarea text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Key Research Questions (one per line)</label>
                <textarea
                  rows={4}
                  value={project.brief.researchQuestions.join('\n')}
                  onChange={(e) =>
                    updateStudioProject({
                      ...project,
                      brief: { ...project.brief, researchQuestions: e.target.value.split('\n').filter(Boolean) },
                    })
                  }
                  className="uvmr-textarea text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {tab === 'milestones' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h2 className="text-lg font-display font-bold">Research Milestones</h2>
              <div className="space-y-2.5">
                {project.milestones.map((ms) => (
                  <label
                    key={ms.id}
                    className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 text-xs">
                      <input
                        type="checkbox"
                        checked={ms.completed}
                        onChange={() =>
                          updateStudioProject({
                            ...project,
                            milestones: project.milestones.map((m) =>
                              m.id === ms.id ? { ...m, completed: !m.completed } : m
                            ),
                          })
                        }
                      />
                      <span className={cn('font-semibold', ms.completed && 'line-through text-[var(--text-muted)]')}>
                        {ms.title}
                      </span>
                    </span>
                    <span className="text-[0.68rem] font-mono-telemetry text-[var(--text-muted)]">{ms.dueDate}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-display font-bold">Task Management</h2>
              <div className="flex gap-2">
                <input
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Add new analyst task..."
                  className="uvmr-input !min-h-[38px] text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newTaskTitle.trim()) return;
                    updateStudioProject({
                      ...project,
                      tasks: [
                        ...project.tasks,
                        {
                          id: `tsk-${Date.now()}`,
                          title: newTaskTitle.trim(),
                          assignee: project.leadAnalyst,
                          stage: project.stage,
                          status: 'todo',
                          dueDate: project.targetPublishDate,
                        },
                      ],
                    });
                    setNewTaskTitle('');
                  }}
                  className="px-4 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold shrink-0"
                >
                  Add Task
                </button>
              </div>
              <div className="space-y-2">
                {project.tasks.map((tsk) => (
                  <div key={tsk.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[var(--text-primary)]">{tsk.title}</span>
                    <select
                      value={tsk.status}
                      onChange={(e) =>
                        updateStudioProject({
                          ...project,
                          tasks: project.tasks.map((t) =>
                            t.id === tsk.id ? { ...t, status: e.target.value as typeof t.status } : t
                          ),
                        })
                      }
                      className="uvmr-select !w-auto !min-h-[30px] !py-0.5 text-[0.7rem]"
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'sources' && (
          <div className="space-y-5">
            <h2 className="text-lg font-display font-bold">Source &amp; Evidence Library (Mock Research Workspace)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-4 rounded-xl bg-[var(--bg-subtle)]">
              <input
                value={newSourceTitle}
                onChange={(e) => setNewSourceTitle(e.target.value)}
                placeholder="Source title..."
                className="uvmr-input !min-h-[38px] text-xs"
              />
              <select
                value={newSourceType}
                onChange={(e) => setNewSourceType(e.target.value as StudioSource['type'])}
                className="uvmr-select !min-h-[38px] text-xs"
              >
                <option>Primary Interview</option>
                <option>Regulatory Filing</option>
                <option>Trade Database</option>
                <option>Corporate Annual Report</option>
              </select>
              <input
                value={newSourceCitation}
                onChange={(e) => setNewSourceCitation(e.target.value)}
                placeholder="Citation / Ref ID..."
                className="uvmr-input !min-h-[38px] text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newSourceTitle.trim()) return;
                  updateStudioProject({
                    ...project,
                    sources: [
                      ...project.sources,
                      {
                        id: `src-${Date.now()}`,
                        title: newSourceTitle.trim(),
                        type: newSourceType,
                        citation: newSourceCitation || 'Mock Ref',
                        reliability: 'High',
                        verified: true,
                        notes: 'Added in Phase 1 Studio UI.',
                      },
                    ],
                  });
                  setNewSourceTitle('');
                  setNewSourceCitation('');
                }}
                className="px-4 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold"
              >
                + Log Evidence
              </button>
            </div>

            <div className="space-y-2.5">
              {project.sources.map((src) => (
                <div key={src.id} className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-start justify-between gap-4 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <StatusBadge tone="neutral">{src.type}</StatusBadge>
                      <span className="font-mono-telemetry text-[var(--text-muted)]">{src.citation}</span>
                    </div>
                    <p className="font-bold text-sm text-[var(--text-primary)] mt-1">{src.title}</p>
                    <p className="text-[var(--text-muted)] mt-0.5">{src.notes}</p>
                  </div>
                  <StatusBadge tone={src.verified ? 'emerald' : 'amber'}>{src.verified ? 'Verified' : 'Pending'}</StatusBadge>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'notes' && (
          <div className="space-y-5">
            <h2 className="text-lg font-display font-bold">Analyst Research Notes</h2>
            <div className="p-4 rounded-xl bg-[var(--bg-subtle)] space-y-2.5">
              <input
                value={newNoteTitle}
                onChange={(e) => setNewNoteTitle(e.target.value)}
                placeholder="Note heading..."
                className="uvmr-input !min-h-[38px] text-xs"
              />
              <textarea
                rows={3}
                value={newNoteBody}
                onChange={(e) => setNewNoteBody(e.target.value)}
                placeholder="Interview observation, methodology caveat, or policy assumption..."
                className="uvmr-textarea text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newNoteTitle.trim()) return;
                  updateStudioProject({
                    ...project,
                    notes: [
                      {
                        id: `note-${Date.now()}`,
                        title: newNoteTitle.trim(),
                        category: 'Methodology',
                        author: project.leadAnalyst,
                        updatedAt: new Date().toISOString().slice(0, 10),
                        content: newNoteBody,
                        pinned: false,
                      },
                      ...project.notes,
                    ],
                  });
                  setNewNoteTitle('');
                  setNewNoteBody('');
                }}
                className="px-4 py-2 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold"
              >
                Save Research Note
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {project.notes.map((n) => (
                <div key={n.id} className="uvmr-card p-4 space-y-2 bg-[var(--bg-subtle)]">
                  <div className="flex justify-between text-xs">
                    <StatusBadge tone="amber">{n.category}</StatusBadge>
                    <span className="font-mono-telemetry text-[var(--text-muted)]">{n.updatedAt}</span>
                  </div>
                  <h3 className="text-sm font-bold">{n.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">{n.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'tables' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-display font-bold">Market Data Tables</h2>
                <p className="text-xs text-[var(--text-muted)]">Edit cell values inline (Phase 1 Simulated Mock Workspace).</p>
              </div>
            </div>
            {project.dataTables.map((tbl, tblIdx) => (
              <div key={tbl.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">{tbl.name} ({tbl.unit})</h3>
                  <button
                    type="button"
                    onClick={() => {
                      const nextTables = [...project.dataTables];
                      const lastRow = tbl.rows[tbl.rows.length - 1] ?? [];
                      nextTables[tblIdx] = {
                        ...tbl,
                        rows: [...tbl.rows, lastRow.map((cell, ci) => (ci === 0 ? '2033' : Number(cell) + 2))],
                      };
                      updateStudioProject({ ...project, dataTables: nextTables });
                    }}
                    className="px-3 py-1 rounded-lg bg-[var(--bg-subtle)] text-xs font-semibold"
                  >
                    + Add Row
                  </button>
                </div>
                <div className="uvmr-table-region">
                  <table className="uvmr-table">
                    <thead>
                      <tr>
                        {tbl.columns.map((c) => (
                          <th key={c}>{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((val, ci) => (
                            <td key={ci}>
                              <input
                                value={val}
                                onChange={(e) => {
                                  const nextTables = [...project.dataTables];
                                  const nextRows = tbl.rows.map((r) => [...r]);
                                  nextRows[ri][ci] = ci === 0 ? e.target.value : Number(e.target.value) || 0;
                                  nextTables[tblIdx] = { ...tbl, rows: nextRows };
                                  updateStudioProject({ ...project, dataTables: nextTables });
                                }}
                                className="uvmr-input !min-h-[32px] !py-1 text-xs font-mono-telemetry"
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'model' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-display font-bold">Market Sizing &amp; Forecast Model (TAM / SAM / SOM)</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Adjust scenario assumptions â€” changes propagate automatically when publishing to UVMR Marketplace.
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-[var(--border-strong)] p-1 bg-[var(--bg-subtle)]">
                {(['conservative', 'base', 'optimistic'] as const).map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() =>
                      updateStudioProject({
                        ...project,
                        marketModel: { ...project.marketModel, activeScenario: sc },
                      })
                    }
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-bold capitalize',
                      project.marketModel.activeScenario === sc
                        ? 'bg-[var(--accent-crimson)] text-white'
                        : 'text-[var(--text-muted)]'
                    )}
                  >
                    {sc}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
              <div>
                <label className="block text-[0.7rem] font-semibold mb-1">Base Value ($B)</label>
                <input
                  type="number"
                  step="0.1"
                  value={project.marketModel.baseValue}
                  onChange={(e) =>
                    updateStudioProject({
                      ...project,
                      marketModel: { ...project.marketModel, baseValue: Number(e.target.value) },
                    })
                  }
                  className="uvmr-input !min-h-[38px] font-mono-telemetry text-xs"
                />
              </div>
              <div>
                <label className="block text-[0.7rem] font-semibold mb-1">Conservative %</label>
                <input
                  type="number"
                  step="0.1"
                  value={project.marketModel.conservativeCagr}
                  onChange={(e) =>
                    updateStudioProject({
                      ...project,
                      marketModel: { ...project.marketModel, conservativeCagr: Number(e.target.value) },
                    })
                  }
                  className="uvmr-input !min-h-[38px] font-mono-telemetry text-xs"
                />
              </div>
              <div>
                <label className="block text-[0.7rem] font-semibold mb-1">Base CAGR %</label>
                <input
                  type="number"
                  step="0.1"
                  value={project.marketModel.baseCagr}
                  onChange={(e) =>
                    updateStudioProject({
                      ...project,
                      marketModel: { ...project.marketModel, baseCagr: Number(e.target.value) },
                    })
                  }
                  className="uvmr-input !min-h-[38px] font-mono-telemetry text-xs"
                />
              </div>
              <div>
                <label className="block text-[0.7rem] font-semibold mb-1">Optimistic %</label>
                <input
                  type="number"
                  step="0.1"
                  value={project.marketModel.optimisticCagr}
                  onChange={(e) =>
                    updateStudioProject({
                      ...project,
                      marketModel: { ...project.marketModel, optimisticCagr: Number(e.target.value) },
                    })
                  }
                  className="uvmr-input !min-h-[38px] font-mono-telemetry text-xs"
                />
              </div>
              <div>
                <label className="block text-[0.7rem] font-semibold mb-1">TAM ($B)</label>
                <input
                  type="number"
                  step="0.5"
                  value={project.marketModel.tamUsd}
                  onChange={(e) =>
                    updateStudioProject({
                      ...project,
                      marketModel: { ...project.marketModel, tamUsd: Number(e.target.value) },
                    })
                  }
                  className="uvmr-input !min-h-[38px] font-mono-telemetry text-xs"
                />
              </div>
              <div>
                <label className="block text-[0.7rem] font-semibold mb-1">SOM ($B)</label>
                <input
                  type="number"
                  step="0.5"
                  value={project.marketModel.somUsd}
                  onChange={(e) =>
                    updateStudioProject({
                      ...project,
                      marketModel: { ...project.marketModel, somUsd: Number(e.target.value) },
                    })
                  }
                  className="uvmr-input !min-h-[38px] font-mono-telemetry text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7">
                <MarketTrajectoryChart
                  data={modeledSeries}
                  unit={project.marketModel.unit}
                  title={`Modeled Output (${project.marketModel.baseYear}â€“${project.marketModel.forecastYear} @ ${activeCagr}% CAGR)`}
                />
              </div>
              <div className="lg:col-span-5 uvmr-card p-5 bg-[var(--bg-subtle)]">
                <h3 className="text-sm font-bold mb-3">TAM / SAM / SOM Funnel (Mock)</h3>
                <DonutBreakdownChart
                  centerLabel="TAM"
                  centerValue={`$${project.marketModel.tamUsd}B`}
                  slices={[
                    { label: 'Serviceable Obtainable (SOM)', value: project.marketModel.somUsd, displayValue: `$${project.marketModel.somUsd}B`, color: 'var(--accent-crimson)' },
                    { label: 'Serviceable Addressable (SAM)', value: project.marketModel.samUsd, displayValue: `$${project.marketModel.samUsd}B`, color: 'var(--accent-cyan)' },
                    { label: 'Remaining TAM', value: Math.max(1, project.marketModel.tamUsd - project.marketModel.samUsd), displayValue: `$${Math.max(0, project.marketModel.tamUsd - project.marketModel.samUsd).toFixed(1)}B`, color: 'var(--accent-emerald)' },
                  ]}
                />
              </div>
            </div>
          </div>
        )}

        {tab === 'editor' && (
          <div className="space-y-5">
            <h2 className="text-lg font-display font-bold">Report Section Editor</h2>
            <div>
              <label className="block text-xs font-semibold mb-1">AEO Sizing Brief</label>
              <textarea
                rows={2}
                value={project.draftContent.aeoBrief}
                onChange={(e) =>
                  updateStudioProject({
                    ...project,
                    draftContent: { ...project.draftContent, aeoBrief: e.target.value },
                  })
                }
                className="uvmr-textarea"
              />
            </div>
            <RichTextEditor
              label="Chapter 1: Executive Overview"
              value={project.draftContent.executiveOverview}
              onChange={(executiveOverview) =>
                updateStudioProject({
                  ...project,
                  draftContent: { ...project.draftContent, executiveOverview },
                })
              }
              rows={6}
            />
            <RichTextEditor
              label="Chapter 3: Trends & Strategic Drivers"
              value={project.draftContent.trendsOverview}
              onChange={(trendsOverview) =>
                updateStudioProject({
                  ...project,
                  draftContent: { ...project.draftContent, trendsOverview },
                })
              }
              rows={4}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Single License ($)</label>
                <input
                  type="number"
                  value={project.draftContent.pricing.single}
                  onChange={(e) =>
                    updateStudioProject({
                      ...project,
                      draftContent: {
                        ...project.draftContent,
                        pricing: { ...project.draftContent.pricing, single: Number(e.target.value) },
                      },
                    })
                  }
                  className="uvmr-input font-mono-telemetry"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Multi-User ($)</label>
                <input
                  type="number"
                  value={project.draftContent.pricing.multi}
                  onChange={(e) =>
                    updateStudioProject({
                      ...project,
                      draftContent: {
                        ...project.draftContent,
                        pricing: { ...project.draftContent.pricing, multi: Number(e.target.value) },
                      },
                    })
                  }
                  className="uvmr-input font-mono-telemetry"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Enterprise ($)</label>
                <input
                  type="number"
                  value={project.draftContent.pricing.enterprise}
                  onChange={(e) =>
                    updateStudioProject({
                      ...project,
                      draftContent: {
                        ...project.draftContent,
                        pricing: { ...project.draftContent.pricing, enterprise: Number(e.target.value) },
                      },
                    })
                  }
                  className="uvmr-input font-mono-telemetry"
                />
              </div>
            </div>
          </div>
        )}

        {tab === 'charts' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-display font-bold">Chart &amp; Table Builder</h2>
              <button
                type="button"
                onClick={() => {
                  const cfg: StudioChartConfig = {
                    id: `ch-${Date.now()}`,
                    title: `${project.title.split(':')[0]} Exhibit #${project.chartConfigs.length + 1}`,
                    type: 'bar',
                    tableId: project.dataTables[0]?.id ?? '',
                    chapterTarget: '2. Market Statistics',
                  };
                  updateStudioProject({ ...project, chartConfigs: [...project.chartConfigs, cfg] });
                }}
                className="px-3 py-1.5 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Chart Exhibit
              </button>
            </div>

            {project.chartConfigs.map((ch, idx) => (
              <div key={ch.id} className="uvmr-card p-4 bg-[var(--bg-subtle)] space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    value={ch.title}
                    onChange={(e) => {
                      const next = [...project.chartConfigs];
                      next[idx] = { ...ch, title: e.target.value };
                      updateStudioProject({ ...project, chartConfigs: next });
                    }}
                    className="uvmr-input !min-h-[36px] text-xs font-semibold"
                  />
                  <select
                    value={ch.type}
                    onChange={(e) => {
                      const next = [...project.chartConfigs];
                      next[idx] = { ...ch, type: e.target.value as StudioChartConfig['type'] };
                      updateStudioProject({ ...project, chartConfigs: next });
                    }}
                    className="uvmr-select !min-h-[36px] text-xs"
                  >
                    <option value="area">Trajectory Area Chart</option>
                    <option value="bar">Bar Comparison Chart</option>
                  </select>
                  <div className="flex gap-2">
                    <input
                      value={ch.chapterTarget}
                      onChange={(e) => {
                        const next = [...project.chartConfigs];
                        next[idx] = { ...ch, chapterTarget: e.target.value };
                        updateStudioProject({ ...project, chartConfigs: next });
                      }}
                      className="uvmr-input !min-h-[36px] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateStudioProject({
                          ...project,
                          chartConfigs: project.chartConfigs.filter((c) => c.id !== ch.id),
                        })
                      }
                      className="p-2 text-[var(--text-muted)] hover:text-[var(--accent-crimson)]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <MarketTrajectoryChart
                  data={modeledSeries}
                  unit={project.marketModel.unit}
                  title={ch.title}
                  mode={ch.type === 'bar' ? 'bar' : 'area'}
                  height={210}
                />
              </div>
            ))}
          </div>
        )}

        {tab === 'review' && (
          <div className="space-y-5">
            <h2 className="text-lg font-display font-bold">Editorial Review &amp; Peer Annotations</h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-4 rounded-xl bg-[var(--bg-subtle)]">
              <select
                value={newCommentChapter}
                onChange={(e) => setNewCommentChapter(e.target.value)}
                className="uvmr-select !min-h-[38px] text-xs"
              >
                <option>Chapter 1: Executive Overview</option>
                <option>Chapter 2: Market Statistics</option>
                <option>Chapter 3: Trends</option>
                <option>Chapter 4: Segmentation</option>
                <option>Chapter 8: FAQs</option>
              </select>
              <input
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add reviewer note or audit check..."
                className="sm:col-span-2 uvmr-input !min-h-[38px] text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newComment.trim()) return;
                  updateStudioProject({
                    ...project,
                    reviewComments: [
                      {
                        id: `rev-${Date.now()}`,
                        chapter: newCommentChapter,
                        author: state.session.name,
                        role: state.session.role,
                        comment: newComment.trim(),
                        resolved: false,
                        createdAt: new Date().toISOString().slice(0, 10),
                      },
                      ...project.reviewComments,
                    ],
                  });
                  setNewComment('');
                }}
                className="px-4 rounded-xl bg-[var(--accent-crimson)] text-white text-xs font-bold"
              >
                Post Review Note
              </button>
            </div>

            <div className="space-y-2.5">
              {project.reviewComments.map((rc) => (
                <div key={rc.id} className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-start justify-between gap-4">
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <StatusBadge tone="neutral">{rc.chapter}</StatusBadge>
                      <span className="font-semibold text-[var(--text-primary)]">{rc.author}</span>
                      <span className="text-[var(--text-muted)]">{rc.createdAt}</span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">{rc.comment}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateStudioProject({
                        ...project,
                        reviewComments: project.reviewComments.map((c) =>
                          c.id === rc.id ? { ...c, resolved: !c.resolved } : c
                        ),
                      })
                    }
                    className={cn(
                      'px-3 py-1 rounded-lg text-xs font-bold border shrink-0',
                      rc.resolved
                        ? 'bg-[var(--accent-emerald-soft)] border-[var(--accent-emerald)] text-[var(--accent-emerald)]'
                        : 'border-[var(--border-strong)] text-[var(--text-primary)]'
                    )}
                  >
                    {rc.resolved ? 'Resolved âœ“' : 'Mark Resolved'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'approval' && (
          <div className="space-y-5">
            <h2 className="text-lg font-display font-bold">Multi-Gate Editorial Approval Workflow</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {project.approvals.map((gate) => (
                <div key={gate.id} className="uvmr-card p-5 bg-[var(--bg-subtle)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{gate.role}</span>
                    <StatusBadge tone={gate.status === 'approved' ? 'emerald' : 'amber'}>{gate.status}</StatusBadge>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">Signer: {gate.signer}</p>
                  {gate.timestamp && <p className="text-[0.68rem] font-mono-telemetry text-[var(--text-muted)]">Signed: {gate.timestamp}</p>}
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        updateStudioProject({
                          ...project,
                          approvals: project.approvals.map((g) =>
                            g.id === gate.id
                              ? { ...g, status: 'approved', timestamp: new Date().toISOString().slice(0, 10) }
                              : g
                          ),
                        });
                        pushToast({ title: 'Approval Recorded', description: `${gate.role} signed off.` });
                      }}
                      className="flex-1 py-2 rounded-lg bg-[var(--accent-emerald)] text-white text-xs font-bold"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateStudioProject({
                          ...project,
                          approvals: project.approvals.map((g) =>
                            g.id === gate.id ? { ...g, status: 'changes_requested' } : g
                          ),
                        })
                      }
                      className="px-3 py-2 rounded-lg border border-[var(--border-strong)] text-xs font-semibold"
                    >
                      Hold
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'preview' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-display font-bold">Marketplace Report Preview (Phase 1 Mock Output)</h2>
              <StatusBadge tone="crimson">UVMR Research Studio Original</StatusBadge>
            </div>
            <div className="p-6 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] space-y-5">
              <h3 className="text-2xl font-display font-bold">{project.title}</h3>
              <p className="text-sm text-[var(--text-secondary)] p-4 rounded-xl bg-[var(--bg-subtle)] border-l-4 border-[var(--accent-crimson)]">
                {project.draftContent.aeoBrief}
              </p>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                  <dt className="text-[0.65rem] text-[var(--text-muted)]">Base ({project.marketModel.baseYear})</dt>
                  <dd className="font-mono-telemetry font-bold">US$ {project.marketModel.baseValue} Bn</dd>
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                  <dt className="text-[0.65rem] text-[var(--text-muted)]">Forecast ({project.marketModel.forecastYear})</dt>
                  <dd className="font-mono-telemetry font-bold">US$ {forecastVal} Bn</dd>
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                  <dt className="text-[0.65rem] text-[var(--text-muted)]">Active CAGR</dt>
                  <dd className="font-mono-telemetry font-bold text-[var(--accent-emerald)]">{activeCagr}%</dd>
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                  <dt className="text-[var(--text-muted)] text-[0.65rem]">Licensing</dt>
                  <dd className="font-mono-telemetry font-bold">${project.draftContent.pricing.single.toLocaleString()}+</dd>
                </div>
              </dl>
              <MarketTrajectoryChart data={modeledSeries} unit={project.marketModel.unit} height={220} />
            </div>
          </div>
        )}

        {tab === 'publish' && (
          <div className="space-y-5">
            <h2 className="text-lg font-display font-bold">Publish to UVMR Marketplace</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Publishing converts this Research Studio workspace into an active, SEO/AEO-indexed report owned by{' '}
              <strong>UVMR Research Studio</strong> and adds it immediately to the public Marketplace catalogue,
              industry directory, and global search.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[var(--bg-subtle)] flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[var(--accent-emerald)] shrink-0" />
                <span>Market Model Linked ({activeCagr}% {project.marketModel.activeScenario})</span>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg-subtle)] flex items-center gap-3">
                <Globe className="w-5 h-5 text-[var(--text-secondary)] shrink-0" />
                <span>Canonical Slug: /reports/{project.targetSlug}</span>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg-subtle)] flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[var(--accent-emerald)] shrink-0" />
                <span>Report Code: {project.targetReportCode}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePublish}
              className="px-6 py-3 rounded-xl bg-[var(--accent-crimson)] text-white text-sm font-bold hover:bg-[var(--accent-crimson-hover)] inline-flex items-center gap-2 shadow-[var(--shadow-crimson)]"
            >
              <Rocket className="w-4 h-4" />
              <span>{project.linkedReportId ? 'Sync Updates to Live Marketplace' : 'Publish Report Live to UVMR Marketplace'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
