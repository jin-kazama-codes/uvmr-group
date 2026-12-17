import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { ThemeProvider } from './theme/ThemeProvider';
import { PlatformProvider } from './store/PlatformStore';
import { ToastProvider } from './components/ui/UiPrimitives';
import { PublicLayout } from './components/layout/PublicLayout';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { ReportsCatalogPage } from './pages/public/ReportsCatalogPage';
import { SearchResultsPage } from './pages/public/SearchResultsPage';
import { IndustriesDirectoryPage } from './pages/public/IndustriesPages';
import { ReportDetailPage } from './pages/public/ReportDetailPage';
import { LeadCaptureReportPage, ThankYouPage } from './pages/public/LeadCapturePages';
import { BlogDetailPage, BlogsListPage, InsightDetailPage, InsightsListPage } from './pages/public/EditorialPages';
import { AuthorProfilePage } from './pages/public/AuthorProfilePage';
import { PublishersDirectoryPage, PublisherStorefrontPage } from './pages/public/PublishersPublicPages';
import {
  AboutUsPage,
  ContactUsPage,
  CustomResearchPage,
  ErrorFallbackPage,
  LegalPage,
  NotFoundPage,
} from './pages/public/InstitutionalPages';

// Auth & Customer Account
import { LoginPage, RegisterPage } from './pages/auth/AuthPages';
import {
  CustomerDashboardPage,
  CustomerLayout,
  CustomerOrdersPage,
  CustomerSavedPage,
  CustomerSettingsPage,
} from './pages/account/CustomerAccountPages';

// Publisher Portal
import {
  PublisherAnalyticsPage,
  PublisherContractsPage,
  PublisherDashboardPage,
  PublisherEnquiriesPage,
  PublisherLayout,
  PublisherNotificationsPage,
  PublisherPricingPage,
  PublisherProfilePage,
  PublisherReportEditorPage,
  PublisherReportsPage,
  PublisherRevenuePage,
  PublisherSettingsPage,
  PublisherSubmissionsPage,
  PublisherTeamPage,
} from './pages/publisher/PublisherPortalPages';

// Research Studio
import {
  StudioApprovalsQueuePage,
  StudioCreateProjectPage,
  StudioDashboardPage,
  StudioLayout,
  StudioModelsDirectoryPage,
  StudioProjectListPage,
  StudioSourcesDirectoryPage,
} from './pages/studio/ResearchStudioPages';
import { StudioProjectWorkspacePage } from './pages/studio/StudioProjectWorkspace';

// Admin CRM & CMS
import {
  AdminAnalyticsPage,
  AdminDashboardPage,
  AdminLayout,
} from './pages/admin/AdminLayoutAndDashboard';
import {
  AdminPublisherAgreementsPage,
  AdminPublisherOnboardingPage,
  AdminPublishersPage,
  AdminReportEditorPage,
  AdminReportsPage,
  AdminStudioManagementPage,
  AdminStudioProjectsPage,
} from './pages/admin/AdminCatalogAndPartners';
import {
  AdminAccountsPage,
  AdminCommissionsPage,
  AdminLeadsPage,
  AdminLicensingPage,
  AdminOrdersPage,
  AdminPipelinePage,
  AdminSettlementsPage,
} from './pages/admin/AdminCrmAndFinance';
import {
  AdminAuditLogPage,
  AdminBlogsPage,
  AdminDatasetsPage,
  AdminIndustriesPage,
  AdminInsightsPage,
  AdminSeoSitemapPage,
  AdminSettingsPage,
  AdminUsersPage,
} from './pages/admin/AdminContentAndSeo';
import {
  AdminAuthorProfilesPage,
  AdminStaticPagesPage,
} from './pages/admin/AdminCmsExtras';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMsg?: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMsg: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallbackPage
          message={this.state.errorMsg}
          onReset={() => this.setState({ hasError: false, errorMsg: undefined })}
        />
      );
    }
    return this.props.children;
  }
}

const ScrollToTopOnNavigate: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

const IndustryReportsRedirect: React.FC = () => {
  const { slug } = useParams();
  return <Navigate to={slug ? `/reports?industry=${slug}` : '/industries'} replace />;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <PlatformProvider>
        <ToastProvider>
          <BrowserRouter>
            <ScrollToTopOnNavigate />
            <AppErrorBoundary>
              <Routes>
                {/* PUBLIC WEBSITE & MARKETPLACE */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/reports" element={<ReportsCatalogPage />} />
                  <Route path="/search" element={<SearchResultsPage />} />
                  <Route path="/industries" element={<IndustriesDirectoryPage />} />
                  <Route path="/industries/:slug" element={<IndustryReportsRedirect />} />
                  <Route path="/reports/:slug" element={<ReportDetailPage />} />
                  <Route path="/reports/:slug/request-sample" element={<LeadCaptureReportPage mode="sample" />} />
                  <Route path="/reports/:slug/download-brochure" element={<LeadCaptureReportPage mode="brochure" />} />
                  <Route path="/reports/:slug/inquire" element={<LeadCaptureReportPage mode="inquire" />} />
                  <Route path="/thank-you" element={<ThankYouPage />} />
                  <Route path="/insights" element={<InsightsListPage />} />
                  <Route path="/insights/:slug" element={<InsightDetailPage />} />
                  <Route path="/blogs" element={<BlogsListPage />} />
                  <Route path="/blogs/:slug" element={<BlogDetailPage />} />
                  <Route path="/authors/:slug" element={<AuthorProfilePage />} />
                  <Route path="/publishers" element={<PublishersDirectoryPage />} />
                  <Route path="/publishers/:slug" element={<PublisherStorefrontPage />} />
                  <Route path="/custom-research" element={<CustomResearchPage />} />
                  <Route path="/about-us" element={<AboutUsPage />} />
                  <Route path="/contact-us" element={<ContactUsPage />} />
                  <Route path="/privacy-policy" element={<LegalPage docType="privacy" />} />
                  <Route path="/terms-of-service" element={<LegalPage docType="terms" />} />
                  <Route path="/security-confidentiality" element={<LegalPage docType="security" />} />
                  <Route path="/cookie-policy" element={<LegalPage docType="privacy" />} />
                  <Route path="/error" element={<ErrorFallbackPage />} />
                  <Route path="/404" element={<NotFoundPage />} />
                </Route>

                {/* AUTHENTICATION */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* CUSTOMER ACCOUNT PORTAL */}
                <Route path="/account" element={<CustomerLayout />}>
                  <Route index element={<CustomerDashboardPage />} />
                  <Route path="orders" element={<CustomerOrdersPage />} />
                  <Route path="saved" element={<CustomerSavedPage />} />
                  <Route path="settings" element={<CustomerSettingsPage />} />
                </Route>

                {/* PUBLISHER PORTAL */}
                <Route path="/publisher" element={<PublisherLayout />}>
                  <Route index element={<PublisherDashboardPage />} />
                  <Route path="dashboard" element={<Navigate to="/publisher" replace />} />
                  <Route path="profile" element={<PublisherProfilePage />} />
                  <Route path="reports" element={<PublisherReportsPage />} />
                  <Route path="reports/new" element={<PublisherReportEditorPage />} />
                  <Route path="reports/:id/edit" element={<PublisherReportEditorPage />} />
                  <Route path="submissions" element={<PublisherSubmissionsPage />} />
                  <Route path="pricing" element={<PublisherPricingPage />} />
                  <Route path="analytics" element={<PublisherAnalyticsPage />} />
                  <Route path="revenue" element={<PublisherRevenuePage />} />
                  <Route path="enquiries" element={<PublisherEnquiriesPage />} />
                  <Route path="team" element={<PublisherTeamPage />} />
                  <Route path="contracts" element={<PublisherContractsPage />} />
                  <Route path="notifications" element={<PublisherNotificationsPage />} />
                  <Route path="settings" element={<PublisherSettingsPage />} />
                </Route>

                {/* INTERNAL UVMR RESEARCH STUDIO */}
                <Route path="/studio" element={<StudioLayout />}>
                  <Route index element={<StudioDashboardPage />} />
                  <Route path="dashboard" element={<Navigate to="/studio" replace />} />
                  <Route path="projects" element={<StudioProjectListPage />} />
                  <Route path="projects/new" element={<StudioCreateProjectPage />} />
                  <Route path="projects/:id" element={<StudioProjectWorkspacePage />} />
                  <Route path="sources" element={<StudioSourcesDirectoryPage />} />
                  <Route path="models" element={<StudioModelsDirectoryPage />} />
                  <Route path="approvals" element={<StudioApprovalsQueuePage />} />
                </Route>

                {/* ADMIN CRM & CMS */}
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="dashboard" element={<Navigate to="/admin" replace />} />
                  <Route path="reports" element={<AdminReportsPage />} />
                  <Route path="reports/new" element={<AdminReportEditorPage />} />
                  <Route path="reports/:id/edit" element={<AdminReportEditorPage />} />
                  <Route path="publishers" element={<AdminPublishersPage />} />
                  <Route path="publishers/onboarding" element={<AdminPublisherOnboardingPage />} />
                  <Route path="publishers/agreements" element={<AdminPublisherAgreementsPage />} />
                  <Route path="studio" element={<AdminStudioManagementPage />} />
                  <Route path="studio/projects" element={<AdminStudioProjectsPage />} />
                  <Route path="leads" element={<AdminLeadsPage />} />
                  <Route path="accounts" element={<AdminAccountsPage />} />
                  <Route path="pipeline" element={<AdminPipelinePage />} />
                  <Route path="orders" element={<AdminOrdersPage />} />
                  <Route path="orders/complete" element={<AdminOrdersPage filter="complete" />} />
                  <Route path="orders/incomplete" element={<AdminOrdersPage filter="incomplete" />} />
                  <Route path="licensing" element={<AdminLicensingPage />} />
                  <Route path="commissions" element={<AdminCommissionsPage />} />
                  <Route path="settlements" element={<AdminSettlementsPage />} />
                  <Route path="static-pages" element={<AdminStaticPagesPage />} />
                  <Route path="authors" element={<AdminAuthorProfilesPage />} />
                  <Route path="insights" element={<AdminInsightsPage />} />
                  <Route path="blogs" element={<AdminBlogsPage />} />
                  <Route path="industries" element={<AdminIndustriesPage />} />
                  <Route path="datasets" element={<AdminDatasetsPage />} />
                  <Route path="seo" element={<AdminSeoSitemapPage />} />
                  <Route path="users" element={<AdminUsersPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                  <Route path="audit-log" element={<AdminAuditLogPage />} />
                  <Route path="analytics" element={<AdminAnalyticsPage />} />
                </Route>

                {/* LEGACY REFERENCE URL REDIRECTS */}
                <Route path="/CMS/login.html" element={<Navigate to="/login?portal=admin" replace />} />
                <Route path="/CMS/dashboard.html" element={<Navigate to="/admin" replace />} />
                <Route path="/Report Search Card/index.html" element={<Navigate to="/reports" replace />} />
                <Route path="/about-us/index.html" element={<Navigate to="/about-us" replace />} />

                {/* CATCH-ALL 404 */}
                <Route element={<PublicLayout />}>
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </AppErrorBoundary>
          </BrowserRouter>
        </ToastProvider>
      </PlatformProvider>
    </ThemeProvider>
  );
};

export default App;
