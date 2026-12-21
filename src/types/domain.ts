export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR';
export type MacroCluster = 'tech' | 'infra' | 'industry' | 'consumer';

export type GeographyRegion =
  | 'Global'
  | 'North America'
  | 'Europe'
  | 'Asia-Pacific'
  | 'India'
  | 'Middle East & Africa'
  | 'Latin America';

export type ReportType =
  | 'Syndicated Market Report'
  | 'UVMR Original Research'
  | 'Dataset & Forecast Model'
  | 'Industry Benchmark';

export type ReportOwnership = 'third_party' | 'uvmr_original';

export type ApprovalStatus =
  | 'draft'
  | 'pending_review'
  | 'changes_requested'
  | 'approved'
  | 'published'
  | 'unpublished';

export type SitemapBucket =
  | 'sitemap.xml'
  | 'sitemap-reports.xml'
  | 'global-reports.xml'
  | 'regional-reports.xml'
  | 'sitemap-blogs.xml'
  | 'sitemap-insights.xml';

export interface Industry {
  id: string;
  name: string;
  slug: string;
  breadcrumb?: string;
  cluster: MacroCluster;
  clusterLabel: string;
  image: string;
  description: string;
  themes: string[];
  itemListDescription: string;
  marketSizeHighlight: string;
  cagrHighlight: string;
  featured: boolean;
  baselineReportsCount: number;
  seo?: SeoConfig;
}

export interface PublisherTeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Publisher Admin' | 'Catalog Manager' | 'Senior Analyst' | 'Finance Viewer';
  status: 'Active' | 'Invited' | 'Suspended';
  lastActive: string;
}

export interface PublisherVetting {
  institutionalIntegrity: boolean;
  primaryMethodologyAudit: boolean;
  granularityScopeValidation: boolean;
  authorizedResellerRights: boolean;
  auditedBy?: string;
  auditedAt?: string;
  notes?: string;
}

export interface DiscountConfig {
  enabled: boolean;
  type: 'percent' | 'flat';
  value: number;
}

export interface StaticPageConfig {
  id: string;
  title: string;
  path: string;
  breadcrumb: string;
  h1Heading: string;
  pageContent: string;
  ogTitle?: string;
  ogImage?: string;
  seo: SeoConfig;
  updatedAt: string;
}

export interface AuthorProfile {
  id: string;
  name: string;
  slug: string;
  designation: string;
  company: string;
  tagline: string;
  linkedInUrl?: string;
  image: string;
  aboutHtml: string;
  metaTitle: string;
  metaDescription: string;
  active: boolean;
  updatedAt: string;
}

export interface Publisher {
  id: string;
  slug: string;
  name: string;
  legalName: string;
  tagline: string;
  description: string;
  headquarters: string;
  regions: string[];
  industryIds: string[];
  foundedYear: number;
  verificationStatus: 'verified' | 'pending_vetting' | 'changes_requested' | 'suspended';
  vetting: PublisherVetting;
  commissionRate: number;
  agreementStatus: 'active' | 'expiring_soon' | 'draft' | 'pending_signature';
  contractNumber: string;
  contractStart: string;
  contractEnd: string;
  payoutMethod: string;
  taxIdStatus: 'Verified W-8BEN-E' | 'Verified W-9' | 'GST Verified' | 'Pending';
  website: string;
  monogram: string;
  accentHex: string;
  rating: number;
  legacyCatalogCount: number;
  isInternalStudio?: boolean;
  teamMembers: PublisherTeamMember[];
  defaultPricing?: {
    single: number;
    multi: number;
    enterprise: number;
  };
  discount?: DiscountConfig;
}

export interface MarketStatPoint {
  year: string;
  value: number;
  label?: string;
}

export interface SegmentItem {
  name: string;
  sharePct: number;
  cagrPct: number;
  valueLabel: string;
}

export interface SegmentGroup {
  category: string;
  items: SegmentItem[];
}

export interface KeyPlayer {
  name: string;
  headquarters: string;
  marketSharePct: number;
  specialty: string;
  tier: 'Tier 1 Leader' | 'Challenger' | 'Regional Specialist';
}

export interface TocChapter {
  number: string;
  title: string;
  sections: string[];
  pages?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface SeoConfig {
  metaTitle: string;
  metaDescription: string;
  metaKeywords?: string;
  canonicalUrl: string;
  breadcrumbLabel: string;
  indexable: boolean;
  doFollow: boolean;
  sitemapBucket: SitemapBucket;
  datasetTitle?: string;
  datasetDescription?: string;
  datasetVariables?: string[];
}

export interface Report {
  id: string;
  reportCode: string;
  slug: string;
  title: string;
  shortName?: string;
  subtitle: string;
  industryId: string;
  geography: GeographyRegion;
  regions: string[];
  reportType: ReportType;
  ownership: ReportOwnership;
  publisherId: string;
  authorId?: string;
  studioProjectId?: string;
  publishedAt: string;
  updatedAt: string;
  formats: string[];
  pagesCount: number | string;
  coverImage: string;
  status: ApprovalStatus;
  reviewerNotes?: string;
  popularityScore: number;
  // Semantic Hero Stat Boxes (<dl>)
  historicalPeriod: string;
  baseYear: string;
  baseYearValue: string;
  forecastYear: string;
  forecastValue: string;
  cagr: string;
  studyHorizon: string;
  // 8 Chapters Content
  summaryHeading?: string;
  aeoBrief: string;
  executiveOverview: string;
  marketStatsOverview: string;
  marketStatsUnit: string;
  marketStats: MarketStatPoint[];
  graphImage?: string;
  graphAlt?: string;
  contentHtml?: string;
  mainContentHidden?: boolean;
  extraSections?: { id: string; html: string; hidden?: boolean }[];
  faqsHidden?: boolean;
  trendsOverview: string;
  drivers: string[];
  restraints: string[];
  opportunities: string[];
  segmentationOverview: string;
  segments: SegmentGroup[];
  competitiveOverview: string;
  keyPlayers: KeyPlayer[];
  toc: TocChapter[];
  methodology: string;
  faqs: FaqItem[];
  // Commercial Licensing (USD base)
  pricing: {
    single: number;
    multi: number;
    enterprise: number;
  };
  discount?: DiscountConfig;
  seo: SeoConfig;
  // Phase 2 Intelligence Architecture Hook
  intelligenceMeta: {
    structuredGranularity: 'segment-year-region' | 'headline-series';
    embeddingEligible: boolean;
    schemaVersion: string;
  };
}

export interface Insight {
  id: string;
  slug: string;
  title: string;
  industryId: string;
  breadcrumb?: string;
  category?: string;
  authorId?: string;
  image?: string;
  useIndustryImage?: boolean;
  monthYear: string;
  publishedAt: string;
  author: string;
  authorRole: string;
  readTime: string;
  telemetryMetric: string;
  telemetryLabel: string;
  excerpt: string;
  takeaways: string[];
  bodyParagraphs: string[];
  relatedReportIds: string[];
  status: 'published' | 'draft';
  seo: SeoConfig;
}

export interface BlogSection {
  heading: string;
  paragraphs: string[];
}

export interface Blog {
  id: string;
  slug: string;
  title: string;
  industryId: string;
  breadcrumb?: string;
  category?: string;
  authorId?: string;
  image?: string;
  useIndustryImage?: boolean;
  competitorFocus: string;
  publishedAt: string;
  author: string;
  authorRole: string;
  readTime: string;
  excerpt: string;
  sections: BlogSection[];
  comparisonRows?: { company: string; positioning: string; capexFocus: string; shareEstimate: string }[];
  relatedReportIds: string[];
  status: 'published' | 'draft';
  seo: SeoConfig;
}

export interface LeadEnquiry {
  id: string;
  serialNo: number;
  type: 'Sample Request' | 'Brochure Download' | 'Custom Research' | 'Contact Inquiry' | 'Insights' | 'Blogs';
  reportId?: string;
  reportCode?: string;
  reportTitle?: string;
  publisherId?: string;
  fullName: string;
  email: string;
  company: string;
  designation: string;
  phone: string;
  country: string;
  message: string;
  status:
    | 'Enquiry Received'
    | 'Request Sent to Publisher'
    | 'Request Received from Publisher'
    | 'Sample Sent'
    | 'Proposal / Quote Sent'
    | 'Closed'
    | 'New'
    | 'Contacted'
    | 'Qualified'
    | 'Converted'
    | 'Archived';
  assignedTo: string;
  createdAt: string;
  internalNotes?: string;
}

export interface CustomerAccount {
  id: string;
  orgName: string;
  primaryContact: string;
  email: string;
  designation: string;
  industry: string;
  tier: 'Enterprise' | 'Mid-Market' | 'Advisory';
  country: string;
  billingAddress: string;
  totalSpendUsd: number;
  seatsTotal: number;
  seatsUsed: number;
  status: 'Active' | 'Trial' | 'Suspended';
  createdAt: string;
}

export type PipelineStage =
  | 'Discovery'
  | 'Scope Alignment'
  | 'Sample Evaluation'
  | 'Commercial Proposal'
  | 'Negotiation'
  | 'Closed Won'
  | 'Closed Lost';

export interface SalesOpportunity {
  id: string;
  title: string;
  accountId: string;
  accountName: string;
  reportId?: string;
  reportTitle?: string;
  estimatedValueUsd: number;
  stage: PipelineStage;
  probabilityPct: number;
  owner: string;
  expectedClose: string;
  notes: string;
}

export type LicenseTier = 'Single User' | 'Multi-User' | 'Corporate Enterprise';

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  company: string;
  reportId: string;
  reportCode: string;
  reportTitle: string;
  publisherId: string;
  licenseTier: LicenseTier;
  currency: CurrencyCode;
  amountUsd: number;
  displayAmount: string;
  paymentStatus: 'Paid' | 'Pending Wire' | 'Invoice Sent' | 'Refunded';
  paymentMethod: 'Corporate Card' | 'Wire Transfer' | 'PO / Net-30';
  commissionPct: number;
  commissionUsd: number;
  publisherNetUsd: number;
  createdAt: string;
  licenseKey: string;
  reportStatus?:
    | 'Order Received'
    | 'Request Sent to Publisher'
    | 'Report Received from Publisher'
    | 'Dispatched'
    | 'Delivered';
  incompletePaymentStatus?: 'Payment Failed' | 'Abandoned' | 'Cancelled';
  followUpStatus?: 'Pending' | 'Contacted' | 'Converted' | 'Closed';
  failureReason?: string;
  transactionId?: string;
  appliedDiscountLabel?: string;
  billingDetails?: string;
  buyerPhone?: string;
  buyerCountry?: string;
}

export interface Settlement {
  id: string;
  settlementNumber: string;
  publisherId: string;
  period: string;
  grossSalesUsd: number;
  commissionUsd: number;
  netPayableUsd: number;
  ordersCount: number;
  status: 'Scheduled' | 'Processing' | 'Settled';
  paidAt?: string;
  reference?: string;
}

export type StudioStage =
  | 'brief'
  | 'sources'
  | 'analysis'
  | 'market_model'
  | 'draft_report'
  | 'analyst_review'
  | 'editorial_approval'
  | 'publish';

export interface StudioMilestone {
  id: string;
  title: string;
  dueDate: string;
  owner: string;
  completed: boolean;
}

export interface StudioTask {
  id: string;
  title: string;
  assignee: string;
  stage: StudioStage;
  status: 'todo' | 'in_progress' | 'done';
  dueDate: string;
}

export interface StudioSource {
  id: string;
  title: string;
  type: 'Primary Interview' | 'Regulatory Filing' | 'Trade Database' | 'Corporate Annual Report';
  citation: string;
  reliability: 'High' | 'Medium';
  verified: boolean;
  notes: string;
}

export interface StudioNote {
  id: string;
  title: string;
  category: 'Interview Memo' | 'Methodology' | 'Competitive Signal' | 'Risk & Policy';
  author: string;
  updatedAt: string;
  content: string;
  pinned: boolean;
}

export interface StudioDataTable {
  id: string;
  name: string;
  unit: string;
  columns: string[];
  rows: (string | number)[][];
}

export interface StudioMarketModel {
  baseYear: number;
  forecastYear: number;
  baseValue: number;
  unit: string;
  conservativeCagr: number;
  baseCagr: number;
  optimisticCagr: number;
  activeScenario: 'conservative' | 'base' | 'optimistic';
  tamUsd: number;
  samUsd: number;
  somUsd: number;
  assumptions: string;
}

export interface StudioChartConfig {
  id: string;
  title: string;
  type: 'bar' | 'area' | 'donut';
  tableId: string;
  chapterTarget: string;
}

export interface StudioReviewComment {
  id: string;
  chapter: string;
  author: string;
  role: string;
  comment: string;
  resolved: boolean;
  createdAt: string;
}

export interface StudioApprovalGate {
  id: string;
  role: string;
  signer: string;
  status: 'pending' | 'approved' | 'changes_requested';
  timestamp?: string;
  note?: string;
}

export interface ResearchProject {
  id: string;
  projectCode: string;
  title: string;
  targetSlug: string;
  targetReportCode: string;
  industryId: string;
  geographies: GeographyRegion[];
  stage: StudioStage;
  leadAnalyst: string;
  reviewer: string;
  priority: 'High' | 'Standard' | 'Flagship';
  targetPublishDate: string;
  linkedReportId?: string;
  brief: {
    objective: string;
    scopeIn: string[];
    scopeOut: string[];
    researchQuestions: string[];
    hypothesis: string;
  };
  milestones: StudioMilestone[];
  tasks: StudioTask[];
  sources: StudioSource[];
  notes: StudioNote[];
  dataTables: StudioDataTable[];
  marketModel: StudioMarketModel;
  chartConfigs: StudioChartConfig[];
  reviewComments: StudioReviewComment[];
  approvals: StudioApprovalGate[];
  draftContent: {
    aeoBrief: string;
    executiveOverview: string;
    marketStatsOverview: string;
    trendsOverview: string;
    drivers: string[];
    restraints: string[];
    opportunities: string[];
    segmentationOverview: string;
    competitiveOverview: string;
    methodology: string;
    pricing: { single: number; multi: number; enterprise: number };
    faqs: FaqItem[];
  };
}

export interface CustomSitemapUrl {
  id: string;
  loc: string;
  bucket: SitemapBucket;
  priority: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  lastmod: string;
}

export interface RedirectRule {
  id: string;
  sourcePath: string;
  targetPath: string;
  statusCode: 301 | 302;
  active: boolean;
  hits: number;
}

export type UserRole =
  | 'Super Admin'
  | 'Editorial Lead'
  | 'Research Analyst'
  | 'CRM Sales Manager'
  | 'Publisher Partner'
  | 'Enterprise Customer';

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization: string;
  publisherId?: string;
  customerId?: string;
  status: 'Active' | 'Inactive' | 'Pending' | 'Suspended';
  lastLogin: string;
  passwordHash?: string;
  accessLevel?: 'Edit' | 'View';
  moduleAccess?: { cms: boolean; crm: boolean };
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  resource: string;
  details: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface NotificationItem {
  id: string;
  portal: 'admin' | 'publisher' | 'studio' | 'customer';
  title: string;
  message: string;
  category: 'Order' | 'Lead' | 'Submission' | 'Approval' | 'System';
  createdAt: string;
  read: boolean;
  link?: string;
}

export interface PlatformSettings {
  platformName: string;
  supportEmail: string;
  defaultCurrency: CurrencyCode;
  defaultCommissionPct: number;
  gtmContainerId: string;
  ga4MeasurementId: string;
  gscVerificationMeta: string;
  clarityProjectId: string;
  recaptchaSiteKey: string;
  recaptchaEnabled: boolean;
  cookieBannerEnabled: boolean;
  cookieBannerText: string;
  smtpTriggers: {
    sampleRequest: boolean;
    brochureDownload: boolean;
    orderConfirmation: boolean;
    publisherApproval: boolean;
    settlementNotice: boolean;
  };
  robotsTxt: string;
  llmsTxt: string;
}

export interface SessionState {
  authenticated: boolean;
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  organization: string;
  publisherId?: string;
  customerId?: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  sector: string;
  initials: string;
  rating: number;
  active: boolean;
}
