import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AuditEvent,
  AuthorProfile,
  Blog,
  CurrencyCode,
  CustomerAccount,
  CustomSitemapUrl,
  Industry,
  Insight,
  LeadEnquiry,
  LicenseTier,
  NotificationItem,
  Order,
  PlatformSettings,
  PlatformUser,
  Publisher,
  RedirectRule,
  Report,
  ResearchProject,
  SalesOpportunity,
  SessionState,
  Settlement,
  StaticPageConfig,
  StudioStage,
  TestimonialItem,
  UserRole,
} from '../types/domain';
import { INITIAL_AUTHORS, INITIAL_STATIC_PAGES } from '../data/cmsDefaults';
import { INITIAL_INDUSTRIES } from '../data/industries';
import { INITIAL_PUBLISHERS } from '../data/publishers';
import { INITIAL_REPORTS } from '../data/reports';
import { INITIAL_BLOGS, INITIAL_INSIGHTS } from '../data/editorial';
import {
  INITIAL_ACCOUNTS,
  INITIAL_AUDIT_LOG,
  INITIAL_CUSTOM_SITEMAP_URLS,
  INITIAL_LEADS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OPPORTUNITIES,
  INITIAL_ORDERS,
  INITIAL_REDIRECTS,
  INITIAL_SETTINGS,
  INITIAL_SETTLEMENTS,
  INITIAL_USERS,
} from '../data/operations';
import { INITIAL_STUDIO_PROJECTS } from '../data/studio';
import { CURRENCY_CONFIG, formatCurrencyFromUsd, slugify } from '../utils/format';

const STORAGE_KEY = 'uvmr_platform_v1';

export interface PlatformState {
  staticPages: StaticPageConfig[];
  authors: AuthorProfile[];
  industries: Industry[];
  publishers: Publisher[];
  reports: Report[];
  insights: Insight[];
  blogs: Blog[];
  testimonials?: TestimonialItem[];
  leads: LeadEnquiry[];
  accounts: CustomerAccount[];
  opportunities: SalesOpportunity[];
  orders: Order[];
  settlements: Settlement[];
  studioProjects: ResearchProject[];
  customSitemapUrls: CustomSitemapUrl[];
  sitemapLastmod: string;
  redirects: RedirectRule[];
  users: PlatformUser[];
  auditLog: AuditEvent[];
  notifications: NotificationItem[];
  settings: PlatformSettings;
  savedReportIds: string[];
  compareReportIds: string[];
  currency: CurrencyCode;
  activePublisherId: string;
  session: SessionState;
}

function getDefaultSession(): SessionState {
  return {
    authenticated: true,
    userId: 'usr-cust',
    name: 'Arjun Deshmukh',
    email: 'a.deshmukh@apexsupply.example',
    role: 'Enterprise Customer',
    organization: 'Apex Global Supply Chain Holdings',
    customerId: 'acc-1',
    publisherId: 'pub-meridian',
  };
}

function buildInitialState(): PlatformState {
  return {
    staticPages: INITIAL_STATIC_PAGES,
    authors: INITIAL_AUTHORS,
    industries: INITIAL_INDUSTRIES,
    publishers: INITIAL_PUBLISHERS,
    reports: INITIAL_REPORTS,
    insights: INITIAL_INSIGHTS,
    blogs: INITIAL_BLOGS,
    leads: INITIAL_LEADS,
    accounts: INITIAL_ACCOUNTS,
    opportunities: INITIAL_OPPORTUNITIES,
    orders: INITIAL_ORDERS,
    settlements: INITIAL_SETTLEMENTS,
    studioProjects: INITIAL_STUDIO_PROJECTS,
    customSitemapUrls: INITIAL_CUSTOM_SITEMAP_URLS,
    sitemapLastmod: '2026-12-16',
    redirects: INITIAL_REDIRECTS,
    users: INITIAL_USERS,
    auditLog: INITIAL_AUDIT_LOG,
    notifications: INITIAL_NOTIFICATIONS,
    settings: INITIAL_SETTINGS,
    savedReportIds: ['rep-india-logistics', 'rep-pcb-global', 'rep-enterprise-ai'],
    compareReportIds: ['rep-india-logistics', 'rep-pcb-global'],
    currency: 'USD',
    activePublisherId: 'pub-meridian',
    session: getDefaultSession(),
  };
}

function loadPersistedState(): PlatformState {
  const fallback = buildInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PlatformState>;
    const hydratedReports = Array.isArray(parsed.reports)
      ? parsed.reports.map((rep) => {
          if (
            rep.graphImage === '/assets/images/india-logistics-trajectory.png' ||
            rep.graphImage === '/assets/images/pcb-substrate-trajectory.png' ||
            rep.graphImage?.endsWith('-trajectory.svg')
          ) {
            return { ...rep, graphImage: '', graphAlt: '' };
          }
          return rep;
        })
      : fallback.reports;
    const hydratedIndustries = Array.isArray(parsed.industries)
      ? parsed.industries.map((ind) => {
          const seed = INITIAL_INDUSTRIES.find((s) => s.id === ind.id);
          return seed ? { ...ind, description: seed.description } : ind;
        })
      : fallback.industries;
    return {
      ...fallback,
      ...parsed,
      industries: hydratedIndustries,
      reports: hydratedReports,
      settings: { ...fallback.settings, ...(parsed.settings ?? {}) },
      session: { ...fallback.session, ...(parsed.session ?? {}) },
    };
  } catch {
    return fallback;
  }
}

interface PlatformContextValue {
  state: PlatformState;
  setCurrency: (currency: CurrencyCode) => void;
  setActivePublisherId: (publisherId: string) => void;
  // Auth
  loginAsRole: (role: UserRole, customUser?: Partial<SessionState>) => void;
  logout: () => void;
  // Customer Saves & Compare
  toggleSaveReport: (reportId: string) => void;
  toggleCompareReport: (reportId: string) => void;
  // Leads & Inquiries
  submitLead: (
    payload: Omit<LeadEnquiry, 'id' | 'serialNo' | 'status' | 'assignedTo' | 'createdAt'>
  ) => LeadEnquiry;
  updateLeadStatus: (leadId: string, status: LeadEnquiry['status'], notes?: string) => void;
  convertLeadToOpportunity: (leadId: string) => SalesOpportunity | null;
  // Orders & Checkout
  createOrder: (payload: {
    reportId: string;
    licenseTier: LicenseTier;
    currency: CurrencyCode;
    paymentMethod: Order['paymentMethod'];
    customerName?: string;
    customerEmail?: string;
    company?: string;
  }) => Order;
  updateOrderStatus: (orderId: string, status: Order['paymentStatus']) => void;
  updateOrderDetails: (orderId: string, partial: Partial<Order>) => void;
  // Static Pages & Authors
  saveStaticPage: (page: StaticPageConfig) => void;
  saveAuthor: (author: AuthorProfile) => void;
  deleteAuthor: (id: string) => void;
  // Reports CRUD
  saveReport: (report: Report) => void;
  deleteReport: (reportId: string) => void;
  bulkUpdateReportsStatus: (reportIds: string[], status: Report['status']) => void;
  // Insights & Blogs CRUD
  saveInsight: (insight: Insight) => void;
  deleteInsight: (id: string) => void;
  saveBlog: (blog: Blog) => void;
  deleteBlog: (id: string) => void;
  // Industries & Publishers
  saveIndustry: (industry: Industry) => void;
  deleteIndustry: (id: string) => void;
  savePublisher: (publisher: Publisher) => void;
  deletePublisher: (id: string) => void;
  updatePublisherVetting: (
    publisherId: string,
    vetting: Publisher['vetting'],
    verificationStatus: Publisher['verificationStatus']
  ) => void;
  // Accounts & Pipeline
  saveAccount: (account: CustomerAccount) => void;
  saveOpportunity: (opp: SalesOpportunity) => void;
  moveOpportunityStage: (oppId: string, stage: SalesOpportunity['stage']) => void;
  // Settlements
  processSettlement: (settlementId: string) => void;
  // Research Studio
  createStudioProject: (
    payload: Pick<
      ResearchProject,
      'title' | 'industryId' | 'geographies' | 'leadAnalyst' | 'reviewer' | 'priority' | 'targetPublishDate'
    > & { objective: string; hypothesis: string }
  ) => ResearchProject;
  updateStudioProject: (project: ResearchProject) => void;
  advanceStudioStage: (projectId: string, stage: StudioStage) => void;
  publishStudioProjectToMarketplace: (projectId: string) => Report | null;
  // SEO, Redirects, Users, Settings, Notifications
  addCustomSitemapUrl: (url: Omit<CustomSitemapUrl, 'id'>) => void;
  bulkAddSitemapUrls: (urls: Omit<CustomSitemapUrl, 'id'>[]) => void;
  deleteCustomSitemapUrl: (id: string) => void;
  bulkDeleteSitemapUrls: (ids: string[]) => void;
  saveRedirect: (rule: RedirectRule) => void;
  deleteRedirect: (id: string) => void;
  saveUser: (user: PlatformUser) => void;
  updateSettings: (partial: Partial<PlatformSettings>) => void;
  updateCustomerAccount: (account: CustomerAccount) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (portal: NotificationItem['portal']) => void;
  addAuditEvent: (action: string, resource: string, details: string, severity?: AuditEvent['severity']) => void;
  resetDemoData: () => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PlatformState>(() => loadPersistedState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted storage environments
    }
  }, [state]);

  const makeAudit = (
    prev: PlatformState,
    action: string,
    resource: string,
    details: string,
    severity: AuditEvent['severity'] = 'info'
  ): AuditEvent[] => {
    const entry: AuditEvent = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      actor: prev.session.authenticated ? prev.session.name : 'Public Visitor',
      role: prev.session.authenticated ? prev.session.role : 'Guest',
      action,
      resource,
      details,
      severity,
    };
    return [entry, ...prev.auditLog].slice(0, 80);
  };

  const value = useMemo<PlatformContextValue>(
    () => ({
      state,
      setCurrency: (currency) => setState((prev) => ({ ...prev, currency })),
      setActivePublisherId: (activePublisherId) => setState((prev) => ({ ...prev, activePublisherId })),

      loginAsRole: (role, customUser) =>
        setState((prev) => {
          const matchedUser = prev.users.find((u) => u.role === role);
          const nextSession: SessionState = {
            authenticated: true,
            userId: customUser?.userId ?? matchedUser?.id ?? `usr-${Date.now()}`,
            name: customUser?.name ?? matchedUser?.name ?? 'UVMR User',
            email: customUser?.email ?? matchedUser?.email ?? 'user@uvmrgroup.com',
            role,
            organization: customUser?.organization ?? matchedUser?.organization ?? 'UVMR Group',
            publisherId: customUser?.publisherId ?? matchedUser?.publisherId ?? prev.activePublisherId,
            customerId: customUser?.customerId ?? matchedUser?.customerId ?? 'acc-1',
          };
          return {
            ...prev,
            activePublisherId: nextSession.publisherId ?? prev.activePublisherId,
            session: nextSession,
            auditLog: makeAudit(prev, 'SESSION_LOGIN', role, `Signed in as ${nextSession.email}`),
          };
        }),

      logout: () =>
        setState((prev) => ({
          ...prev,
          session: { ...prev.session, authenticated: false },
          auditLog: makeAudit(prev, 'SESSION_LOGOUT', prev.session.role, `Signed out ${prev.session.email}`),
        })),

      toggleSaveReport: (reportId) =>
        setState((prev) => {
          const exists = prev.savedReportIds.includes(reportId);
          return {
            ...prev,
            savedReportIds: exists
              ? prev.savedReportIds.filter((id) => id !== reportId)
              : [reportId, ...prev.savedReportIds],
          };
        }),

      toggleCompareReport: (reportId) =>
        setState((prev) => {
          const exists = prev.compareReportIds.includes(reportId);
          if (exists) {
            return { ...prev, compareReportIds: prev.compareReportIds.filter((id) => id !== reportId) };
          }
          const next = [...prev.compareReportIds, reportId].slice(-3);
          return { ...prev, compareReportIds: next };
        }),

      submitLead: (payload) => {
        let createdLead!: LeadEnquiry;
        setState((prev) => {
          const maxSerial = prev.leads.reduce((m, l) => Math.max(m, l.serialNo), 100);
          createdLead = {
            ...payload,
            id: `lead-${Date.now()}`,
            serialNo: maxSerial + 1,
            status: 'New',
            assignedTo: 'Rhea Kapoor',
            createdAt: new Date().toISOString(),
          };
          const notif: NotificationItem = {
            id: `not-${Date.now()}`,
            portal: 'admin',
            title: `New ${payload.type} (#${createdLead.serialNo})`,
            message: `${payload.company} (${payload.fullName}) submitted an enquiry.`,
            category: 'Lead',
            createdAt: 'Just now',
            read: false,
            link: '/admin/leads',
          };
          const pubNotif: NotificationItem[] = payload.publisherId
            ? [
                {
                  id: `not-pub-${Date.now()}`,
                  portal: 'publisher',
                  title: `Buyer Enquiry: ${payload.reportCode ?? 'Report'}`,
                  message: `${payload.type} from ${payload.company} (${payload.country}).`,
                  category: 'Lead',
                  createdAt: 'Just now',
                  read: false,
                  link: '/publisher/enquiries',
                },
              ]
            : [];
          return {
            ...prev,
            leads: [createdLead, ...prev.leads],
            notifications: [notif, ...pubNotif, ...prev.notifications],
            auditLog: makeAudit(
              prev,
              'LEAD_CAPTURED',
              createdLead.reportCode || payload.type,
              `${payload.type} from ${payload.company}`
            ),
          };
        });
        return createdLead;
      },

      updateLeadStatus: (leadId, status, notes) =>
        setState((prev) => ({
          ...prev,
          leads: prev.leads.map((l) =>
            l.id === leadId ? { ...l, status, internalNotes: notes ?? l.internalNotes } : l
          ),
          auditLog: makeAudit(prev, 'LEAD_STATUS_UPDATED', leadId, `Changed lead status to ${status}`),
        })),

      convertLeadToOpportunity: (leadId) => {
        let createdOpp: SalesOpportunity | null = null;
        setState((prev) => {
          const lead = prev.leads.find((l) => l.id === leadId);
          if (!lead) return prev;
          const report = prev.reports.find((r) => r.id === lead.reportId);
          createdOpp = {
            id: `opp-${Date.now()}`,
            title: `${lead.company} — ${report ? report.reportCode : lead.type}`,
            accountId: prev.accounts[0]?.id ?? 'acc-1',
            accountName: lead.company,
            reportId: lead.reportId,
            reportTitle: lead.reportTitle,
            estimatedValueUsd: report ? report.pricing.multi : 12000,
            stage: 'Sample Evaluation',
            probabilityPct: 45,
            owner: lead.assignedTo,
            expectedClose: new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10),
            notes: lead.message,
          };
          return {
            ...prev,
            leads: prev.leads.map((l) => (l.id === leadId ? { ...l, status: 'Converted' } : l)),
            opportunities: [createdOpp, ...prev.opportunities],
            auditLog: makeAudit(prev, 'LEAD_CONVERTED', createdOpp.title, 'Converted CRM lead to sales opportunity'),
          };
        });
        return createdOpp;
      },

      createOrder: ({ reportId, licenseTier, currency, paymentMethod, customerName, customerEmail, company }) => {
        let createdOrder!: Order;
        setState((prev) => {
          const report = prev.reports.find((r) => r.id === reportId) ?? prev.reports[0];
          const publisher = prev.publishers.find((p) => p.id === report.publisherId);
          const amountUsd =
            licenseTier === 'Single User'
              ? report.pricing.single
              : licenseTier === 'Multi-User'
                ? report.pricing.multi
                : report.pricing.enterprise;
          const commissionPct = publisher?.isInternalStudio ? 0 : publisher?.commissionRate ?? prev.settings.defaultCommissionPct;
          const commissionUsd = Math.round((amountUsd * commissionPct) / 100);
          const publisherNetUsd = amountUsd - commissionUsd;
          const orderNum = `ORD-2026-${Math.floor(8850 + Math.random() * 900)}`;

          createdOrder = {
            id: `ord-${Date.now()}`,
            orderNumber: orderNum,
            customerId: prev.session.customerId ?? 'acc-1',
            customerName: customerName ?? prev.session.name,
            customerEmail: customerEmail ?? prev.session.email,
            company: company ?? prev.session.organization,
            reportId: report.id,
            reportCode: report.reportCode,
            reportTitle: report.title,
            publisherId: report.publisherId,
            licenseTier,
            currency,
            amountUsd,
            displayAmount: formatCurrencyFromUsd(amountUsd, currency),
            paymentStatus: paymentMethod === 'Corporate Card' ? 'Paid' : 'Invoice Sent',
            paymentMethod,
            commissionPct,
            commissionUsd,
            publisherNetUsd,
            createdAt: new Date().toISOString().slice(0, 10),
            licenseKey: `UVMR-${licenseTier.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 8999)}`,
          };

          const notif: NotificationItem = {
            id: `not-ord-${Date.now()}`,
            portal: 'admin',
            title: `New Order ${orderNum}`,
            message: `${createdOrder.company} purchased ${report.reportCode} (${licenseTier}).`,
            category: 'Order',
            createdAt: 'Just now',
            read: false,
            link: '/admin/orders',
          };

          return {
            ...prev,
            orders: [createdOrder, ...prev.orders],
            notifications: [notif, ...prev.notifications],
            auditLog: makeAudit(
              prev,
              'ORDER_CREATED',
              orderNum,
              `${report.reportCode} • ${licenseTier} • $${amountUsd}`
            ),
          };
        });
        return createdOrder;
      },

      updateOrderStatus: (orderId, paymentStatus) =>
        setState((prev) => ({
          ...prev,
          orders: prev.orders.map((o) => (o.id === orderId ? { ...o, paymentStatus } : o)),
          auditLog: makeAudit(prev, 'ORDER_UPDATED', orderId, `Updated payment status to ${paymentStatus}`),
        })),

      updateOrderDetails: (orderId, partial) =>
        setState((prev) => ({
          ...prev,
          orders: prev.orders.map((o) => (o.id === orderId ? { ...o, ...partial } : o)),
          auditLog: makeAudit(prev, 'ORDER_UPDATED', orderId, `Updated order details`),
        })),

      saveStaticPage: (page) =>
        setState((prev) => {
          const exists = prev.staticPages.some((p) => p.id === page.id);
          return {
            ...prev,
            staticPages: exists
              ? prev.staticPages.map((p) => (p.id === page.id ? page : p))
              : [page, ...prev.staticPages],
            auditLog: makeAudit(prev, 'STATIC_PAGE_SAVED', page.path, page.title),
          };
        }),

      saveAuthor: (author) =>
        setState((prev) => {
          const exists = prev.authors.some((a) => a.id === author.id);
          return {
            ...prev,
            authors: exists
              ? prev.authors.map((a) => (a.id === author.id ? author : a))
              : [author, ...prev.authors],
            auditLog: makeAudit(prev, exists ? 'AUTHOR_UPDATED' : 'AUTHOR_CREATED', author.slug, author.name),
          };
        }),

      deleteAuthor: (id) =>
        setState((prev) => ({
          ...prev,
          authors: prev.authors.filter((a) => a.id !== id),
          auditLog: makeAudit(prev, 'AUTHOR_DELETED', id, 'Removed author profile'),
        })),

      saveReport: (report) =>
        setState((prev) => {
          const exists = prev.reports.some((r) => r.id === report.id);
          const nextReports = exists
            ? prev.reports.map((r) => (r.id === report.id ? report : r))
            : [report, ...prev.reports];
          return {
            ...prev,
            reports: nextReports,
            auditLog: makeAudit(
              prev,
              exists ? 'REPORT_UPDATED' : 'REPORT_CREATED',
              `${report.reportCode} (${report.status})`,
              report.title
            ),
          };
        }),

      deleteReport: (reportId) =>
        setState((prev) => ({
          ...prev,
          reports: prev.reports.filter((r) => r.id !== reportId),
          auditLog: makeAudit(prev, 'REPORT_DELETED', reportId, 'Removed report from catalog', 'warning'),
        })),

      bulkUpdateReportsStatus: (reportIds, status) =>
        setState((prev) => ({
          ...prev,
          reports: prev.reports.map((r) => (reportIds.includes(r.id) ? { ...r, status } : r)),
          auditLog: makeAudit(prev, 'REPORTS_BULK_STATUS', `${reportIds.length} reports`, `Set status to ${status}`),
        })),

      saveInsight: (insight) =>
        setState((prev) => {
          const exists = prev.insights.some((i) => i.id === insight.id);
          return {
            ...prev,
            insights: exists ? prev.insights.map((i) => (i.id === insight.id ? insight : i)) : [insight, ...prev.insights],
            auditLog: makeAudit(prev, exists ? 'INSIGHT_UPDATED' : 'INSIGHT_CREATED', insight.slug, insight.title),
          };
        }),

      deleteInsight: (id) =>
        setState((prev) => ({
          ...prev,
          insights: prev.insights.filter((i) => i.id !== id),
        })),

      saveBlog: (blog) =>
        setState((prev) => {
          const exists = prev.blogs.some((b) => b.id === blog.id);
          return {
            ...prev,
            blogs: exists ? prev.blogs.map((b) => (b.id === blog.id ? blog : b)) : [blog, ...prev.blogs],
            auditLog: makeAudit(prev, exists ? 'BLOG_UPDATED' : 'BLOG_CREATED', blog.slug, blog.title),
          };
        }),

      deleteBlog: (id) =>
        setState((prev) => ({
          ...prev,
          blogs: prev.blogs.filter((b) => b.id !== id),
        })),

      saveIndustry: (industry) =>
        setState((prev) => {
          const exists = prev.industries.some((ind) => ind.id === industry.id);
          return {
            ...prev,
            industries: exists
              ? prev.industries.map((ind) => (ind.id === industry.id ? industry : ind))
              : [industry, ...prev.industries],
            auditLog: makeAudit(prev, exists ? 'INDUSTRY_UPDATED' : 'INDUSTRY_ADDED', industry.slug, industry.name),
          };
        }),

      deleteIndustry: (id) =>
        setState((prev) => ({
          ...prev,
          industries: prev.industries.filter((ind) => ind.id !== id),
          auditLog: makeAudit(prev, 'INDUSTRY_DELETED', id, 'Deleted industry sector'),
        })),

      savePublisher: (publisher) =>
        setState((prev) => {
          const exists = prev.publishers.some((p) => p.id === publisher.id);
          return {
            ...prev,
            publishers: exists
              ? prev.publishers.map((p) => (p.id === publisher.id ? publisher : p))
              : [publisher, ...prev.publishers],
            auditLog: makeAudit(prev, exists ? 'PUBLISHER_UPDATED' : 'PUBLISHER_ADDED', publisher.name, publisher.contractNumber),
          };
        }),

      deletePublisher: (id) =>
        setState((prev) => ({
          ...prev,
          publishers: prev.publishers.filter((p) => p.id !== id),
          auditLog: makeAudit(prev, 'PUBLISHER_DELETED', id, 'Deleted publisher'),
        })),

      updatePublisherVetting: (publisherId, vetting, verificationStatus) =>
        setState((prev) => ({
          ...prev,
          publishers: prev.publishers.map((p) =>
            p.id === publisherId ? { ...p, vetting, verificationStatus } : p
          ),
          auditLog: makeAudit(
            prev,
            'PUBLISHER_VETTING',
            publisherId,
            `Verification status set to ${verificationStatus}`,
            verificationStatus === 'verified' ? 'info' : 'warning'
          ),
        })),

      saveAccount: (account) =>
        setState((prev) => {
          const exists = prev.accounts.some((a) => a.id === account.id);
          return {
            ...prev,
            accounts: exists ? prev.accounts.map((a) => (a.id === account.id ? account : a)) : [account, ...prev.accounts],
          };
        }),

      saveOpportunity: (opp) =>
        setState((prev) => {
          const exists = prev.opportunities.some((o) => o.id === opp.id);
          return {
            ...prev,
            opportunities: exists
              ? prev.opportunities.map((o) => (o.id === opp.id ? opp : o))
              : [opp, ...prev.opportunities],
          };
        }),

      moveOpportunityStage: (oppId, stage) =>
        setState((prev) => {
          const probMap: Record<SalesOpportunity['stage'], number> = {
            Discovery: 15,
            'Scope Alignment': 30,
            'Sample Evaluation': 45,
            'Commercial Proposal': 65,
            Negotiation: 85,
            'Closed Won': 100,
            'Closed Lost': 0,
          };
          return {
            ...prev,
            opportunities: prev.opportunities.map((o) =>
              o.id === oppId ? { ...o, stage, probabilityPct: probMap[stage] } : o
            ),
            auditLog: makeAudit(prev, 'PIPELINE_STAGE_MOVED', oppId, `Moved to ${stage}`),
          };
        }),

      processSettlement: (settlementId) =>
        setState((prev) => ({
          ...prev,
          settlements: prev.settlements.map((s) =>
            s.id === settlementId
              ? {
                  ...s,
                  status: 'Settled',
                  paidAt: new Date().toISOString().slice(0, 10),
                  reference: `WIRE-${Math.floor(100000 + Math.random() * 899999)}`,
                }
              : s
          ),
          auditLog: makeAudit(prev, 'SETTLEMENT_PAID', settlementId, 'Executed publisher payout settlement'),
        })),

      createStudioProject: (payload) => {
        let project!: ResearchProject;
        setState((prev) => {
          const num = 215 + prev.studioProjects.length;
          const code = `UVMR-RES-${num}`;
          const reportCode = `UVMR-${120 + prev.reports.length}`;
          const slug = slugify(payload.title);
          project = {
            id: `proj-${Date.now()}`,
            projectCode: code,
            title: payload.title,
            targetSlug: slug,
            targetReportCode: reportCode,
            industryId: payload.industryId,
            geographies: payload.geographies,
            stage: 'brief',
            leadAnalyst: payload.leadAnalyst,
            reviewer: payload.reviewer,
            priority: payload.priority,
            targetPublishDate: payload.targetPublishDate,
            brief: {
              objective: payload.objective,
              scopeIn: ['Primary market sizing & segmentation', 'Regional share attribution'],
              scopeOut: ['Unverified consumer social polling'],
              researchQuestions: ['What are the primary CapEx inflection drivers through 2032?'],
              hypothesis: payload.hypothesis,
            },
            milestones: [
              { id: `ms-${Date.now()}-1`, title: 'Source Library & Primary Interviews', dueDate: payload.targetPublishDate, owner: payload.leadAnalyst, completed: false },
              { id: `ms-${Date.now()}-2`, title: 'Market Model & Draft Report Lock', dueDate: payload.targetPublishDate, owner: payload.leadAnalyst, completed: false },
            ],
            tasks: [
              { id: `tsk-${Date.now()}-1`, title: 'Assemble initial source evidence library', assignee: payload.leadAnalyst, stage: 'sources', status: 'todo', dueDate: payload.targetPublishDate },
            ],
            sources: [],
            notes: [],
            dataTables: [
              {
                id: `tbl-${Date.now()}`,
                name: 'Simulated Forecast Model Table (Mock)',
                unit: 'USD Billion',
                columns: ['Year', 'Core Segment', 'Emerging Segment', 'Total Market'],
                rows: [
                  ['2025', 18.0, 7.0, 25.0],
                  ['2028', 24.5, 11.8, 36.3],
                  ['2032', 35.2, 20.6, 55.8],
                ],
              },
            ],
            marketModel: {
              baseYear: 2025,
              forecastYear: 2032,
              baseValue: 25.0,
              unit: 'USD Billion',
              conservativeCagr: 9.2,
              baseCagr: 12.1,
              optimisticCagr: 15.0,
              activeScenario: 'base',
              tamUsd: 42,
              samUsd: 25,
              somUsd: 9.8,
              assumptions: 'Simulated initial Phase 1 Research Studio baseline model.',
            },
            chartConfigs: [],
            reviewComments: [],
            approvals: [
              { id: `app-${Date.now()}-1`, role: 'Lead Analyst Sign-Off', signer: payload.leadAnalyst, status: 'pending' },
              { id: `app-${Date.now()}-2`, role: 'Editorial Approval', signer: payload.reviewer, status: 'pending' },
            ],
            draftContent: {
              aeoBrief: `Simulated Phase 1 Draft Brief for ${payload.title}.`,
              executiveOverview: `Initial draft narrative for ${payload.title}.`,
              marketStatsOverview: 'Simulated forecast curves subject to editorial approval.',
              trendsOverview: 'Key market inflection trends.',
              drivers: ['Enterprise technology modernization'],
              restraints: ['Capital deployment lead times'],
              opportunities: ['High-margin automated segments'],
              segmentationOverview: 'Core vs emerging segment attribution.',
              competitiveOverview: 'Leading global and regional ecosystem vendors.',
              methodology: 'UVMR Research Studio 4-tier verification methodology.',
              pricing: { single: 3900, multi: 5900, enterprise: 8900 },
              faqs: [
                {
                  id: `faq-${Date.now()}`,
                  question: `What study horizon does ${payload.title} cover?`,
                  answer: 'The study models historical baseline data through 2032 (simulated Phase 1 mock structure).',
                },
              ],
            },
          };
          return {
            ...prev,
            studioProjects: [project, ...prev.studioProjects],
            auditLog: makeAudit(prev, 'STUDIO_PROJECT_CREATED', code, payload.title),
          };
        });
        return project;
      },

      updateStudioProject: (project) =>
        setState((prev) => ({
          ...prev,
          studioProjects: prev.studioProjects.map((p) => (p.id === project.id ? project : p)),
        })),

      advanceStudioStage: (projectId, stage) =>
        setState((prev) => ({
          ...prev,
          studioProjects: prev.studioProjects.map((p) => (p.id === projectId ? { ...p, stage } : p)),
          auditLog: makeAudit(prev, 'STUDIO_STAGE_ADVANCED', projectId, `Transitioned project to stage: ${stage}`),
        })),

      publishStudioProjectToMarketplace: (projectId) => {
        let publishedReport: Report | null = null;
        setState((prev) => {
          const project = prev.studioProjects.find((p) => p.id === projectId);
          if (!project) return prev;
          const industry = prev.industries.find((i) => i.id === project.industryId) ?? prev.industries[0];
          const activeCagr =
            project.marketModel.activeScenario === 'conservative'
              ? project.marketModel.conservativeCagr
              : project.marketModel.activeScenario === 'optimistic'
                ? project.marketModel.optimisticCagr
                : project.marketModel.baseCagr;
          const years = Math.max(1, project.marketModel.forecastYear - project.marketModel.baseYear);
          const forecastVal = Number(
            (project.marketModel.baseValue * Math.pow(1 + activeCagr / 100, years)).toFixed(1)
          );
          const stats = Array.from({ length: years + 1 }, (_, idx) => {
            const yr = project.marketModel.baseYear + idx;
            const val = Number(
              (project.marketModel.baseValue * Math.pow(1 + activeCagr / 100, idx)).toFixed(1)
            );
            return { year: String(yr), value: val };
          }).filter((_, i, arr) => i === 0 || i === arr.length - 1 || i % 2 === 0);

          const existingId = project.linkedReportId;
          const reportId = existingId || `rep-studio-${Date.now()}`;
          const today = new Date().toISOString().slice(0, 10);

          publishedReport = {
            id: reportId,
            reportCode: project.targetReportCode,
            slug: project.targetSlug,
            title: project.title,
            subtitle: project.brief.objective,
            industryId: project.industryId,
            geography: project.geographies[0] ?? 'Global',
            regions: project.geographies,
            reportType: 'UVMR Original Research',
            ownership: 'uvmr_original',
            publisherId: 'pub-uvmr-studio',
            studioProjectId: project.id,
            publishedAt: today,
            updatedAt: today,
            formats: ['PDF', 'Excel Databook', 'PPT Executive Deck'],
            pagesCount: 240,
            coverImage: industry.image,
            status: 'published',
            popularityScore: 95,
            historicalPeriod: `${project.marketModel.baseYear - 3} – ${project.marketModel.baseYear}`,
            baseYear: String(project.marketModel.baseYear),
            baseYearValue: `US$ ${project.marketModel.baseValue} Bn`,
            forecastYear: String(project.marketModel.forecastYear),
            forecastValue: `US$ ${forecastVal} Bn`,
            cagr: `${activeCagr.toFixed(2)}%`,
            studyHorizon: `${project.marketModel.baseYear - 3} – ${project.marketModel.forecastYear}`,
            aeoBrief: project.draftContent.aeoBrief,
            executiveOverview: project.draftContent.executiveOverview,
            marketStatsOverview: project.draftContent.marketStatsOverview,
            marketStatsUnit: project.marketModel.unit,
            marketStats: stats,
            trendsOverview: project.draftContent.trendsOverview,
            drivers: project.draftContent.drivers,
            restraints: project.draftContent.restraints,
            opportunities: project.draftContent.opportunities,
            segmentationOverview: project.draftContent.segmentationOverview,
            segments: [
              {
                category: 'Primary Modeled Segments',
                items: [
                  { name: 'Core Adoption Tier', sharePct: 58.5, cagrPct: Number((activeCagr * 0.92).toFixed(1)), valueLabel: `$${(project.marketModel.baseValue * 0.585).toFixed(1)} Bn` },
                  { name: 'High-Growth Emerging Tier', sharePct: 41.5, cagrPct: Number((activeCagr * 1.15).toFixed(1)), valueLabel: `$${(project.marketModel.baseValue * 0.415).toFixed(1)} Bn` },
                ],
              },
            ],
            competitiveOverview: project.draftContent.competitiveOverview,
            keyPlayers: [
              { name: 'Tier-1 Global Leader A (Mock Profile)', headquarters: 'North America', marketSharePct: 24.0, specialty: 'Primary Platform Scale', tier: 'Tier 1 Leader' },
              { name: 'Specialist Innovator B (Mock Profile)', headquarters: 'Europe', marketSharePct: 16.5, specialty: 'Next-Gen Technology', tier: 'Challenger' },
            ],
            toc: [
              { number: '1', title: 'Executive Summary & Strategic Sizing', sections: ['1.1 Scope & Boundaries', '1.2 Macro Valuation'], pages: 'pp. 1–26' },
              { number: '2', title: 'Market Sizing & Forecast Sensitivity', sections: ['2.1 Base vs Optimistic Curves', '2.2 Regional Breakdown'], pages: 'pp. 27–88' },
              { number: '3', title: 'Competitive Landscape & Methodology', sections: ['3.1 Vendor Matrix', '3.2 4-Tier Verification'], pages: 'pp. 89–240' },
            ],
            methodology: project.draftContent.methodology,
            faqs: project.draftContent.faqs,
            pricing: project.draftContent.pricing,
            seo: {
              metaTitle: `${project.title} | UVMR Original Research`,
              metaDescription: project.brief.objective,
              canonicalUrl: `https://uvmrgroup.com/reports/${project.targetSlug}`,
              breadcrumbLabel: project.title,
              indexable: true,
              doFollow: true,
              sitemapBucket: project.geographies.includes('Global') ? 'global-reports.xml' : 'regional-reports.xml',
              datasetTitle: `${project.title} — Studio Dataset`,
              datasetDescription: project.marketModel.assumptions,
              datasetVariables: ['Market Valuation', 'CAGR %', 'TAM/SAM/SOM'],
            },
            intelligenceMeta: {
              structuredGranularity: 'segment-year-region',
              embeddingEligible: true,
              schemaVersion: 'uvmr-schema-v1.0',
            },
          };

          const exists = prev.reports.some((r) => r.id === reportId);
          const nextReports = exists
            ? prev.reports.map((r) => (r.id === reportId ? publishedReport! : r))
            : [publishedReport!, ...prev.reports];

          return {
            ...prev,
            reports: nextReports,
            studioProjects: prev.studioProjects.map((p) =>
              p.id === projectId
                ? {
                    ...p,
                    stage: 'publish',
                    linkedReportId: reportId,
                    approvals: p.approvals.map((a) => ({
                      ...a,
                      status: 'approved',
                      timestamp: a.timestamp ?? today,
                    })),
                  }
                : p
            ),
            auditLog: makeAudit(
              prev,
              'STUDIO_PUBLISHED_TO_MARKETPLACE',
              project.targetReportCode,
              `Published "${project.title}" live to UVMR Marketplace`
            ),
          };
        });
        return publishedReport;
      },

      addCustomSitemapUrl: (url) =>
        setState((prev) => {
          const today = new Date().toISOString().slice(0, 10);
          return {
            ...prev,
            customSitemapUrls: [{ ...url, id: `sm-${Date.now()}` }, ...prev.customSitemapUrls],
            sitemapLastmod: today,
            auditLog: makeAudit(prev, 'SITEMAP_URL_ADDED', url.bucket, url.loc),
          };
        }),

      bulkAddSitemapUrls: (urls) =>
        setState((prev) => {
          const today = new Date().toISOString().slice(0, 10);
          const stamped = urls.map((u, idx) => ({ ...u, id: `sm-${Date.now()}-${idx}` }));
          return {
            ...prev,
            customSitemapUrls: [...stamped, ...prev.customSitemapUrls],
            sitemapLastmod: today,
            auditLog: makeAudit(prev, 'SITEMAP_BULK_ADDED', 'sitemap.xml', `Added ${urls.length} URLs`),
          };
        }),

      deleteCustomSitemapUrl: (id) =>
        setState((prev) => ({
          ...prev,
          customSitemapUrls: prev.customSitemapUrls.filter((u) => u.id !== id),
          sitemapLastmod: new Date().toISOString().slice(0, 10),
        })),

      bulkDeleteSitemapUrls: (ids) =>
        setState((prev) => {
          const idSet = new Set(ids);
          return {
            ...prev,
            customSitemapUrls: prev.customSitemapUrls.filter((u) => !idSet.has(u.id)),
            sitemapLastmod: new Date().toISOString().slice(0, 10),
            auditLog: makeAudit(prev, 'SITEMAP_BULK_DELETED', 'sitemap.xml', `Deleted ${ids.length} URLs`),
          };
        }),

      saveRedirect: (rule) =>
        setState((prev) => {
          const exists = prev.redirects.some((r) => r.id === rule.id);
          return {
            ...prev,
            redirects: exists ? prev.redirects.map((r) => (r.id === rule.id ? rule : r)) : [rule, ...prev.redirects],
            auditLog: makeAudit(prev, 'REDIRECT_SAVED', rule.sourcePath, `→ ${rule.targetPath} (${rule.statusCode})`),
          };
        }),

      deleteRedirect: (id) =>
        setState((prev) => ({
          ...prev,
          redirects: prev.redirects.filter((r) => r.id !== id),
        })),

      saveUser: (user) =>
        setState((prev) => {
          const exists = prev.users.some((u) => u.id === user.id);
          return {
            ...prev,
            users: exists ? prev.users.map((u) => (u.id === user.id ? user : u)) : [user, ...prev.users],
            auditLog: makeAudit(prev, exists ? 'USER_UPDATED' : 'USER_INVITED', user.email, `Role: ${user.role}`),
          };
        }),

      updateSettings: (partial) =>
        setState((prev) => ({
          ...prev,
          settings: { ...prev.settings, ...partial },
          auditLog: makeAudit(prev, 'PLATFORM_SETTINGS_SAVED', 'Platform Settings', 'Updated configuration'),
        })),

      updateCustomerAccount: (account) =>
        setState((prev) => ({
          ...prev,
          accounts: prev.accounts.map((a) => (a.id === account.id ? account : a)),
        })),

      markNotificationRead: (id) =>
        setState((prev) => ({
          ...prev,
          notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),

      markAllNotificationsRead: (portal) =>
        setState((prev) => ({
          ...prev,
          notifications: prev.notifications.map((n) => (n.portal === portal ? { ...n, read: true } : n)),
        })),

      addAuditEvent: (action, resource, details, severity = 'info') =>
        setState((prev) => ({
          ...prev,
          auditLog: makeAudit(prev, action, resource, details, severity),
        })),

      resetDemoData: () => {
        localStorage.removeItem(STORAGE_KEY);
        setState(buildInitialState());
      },
    }),
    [state]
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
};

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
