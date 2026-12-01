# UVMR Group — Market Research Marketplace & Research Studio Platform

A Phase 1 frontend implementation of the **UVMR Group (Universal View Market Research)** platform unifying a multi-publisher market research marketplace, an internal **UVMR Research Studio**, a **Publisher Partner Portal**, and a full **Admin CRM & CMS** control plane.

> **Phase 1 Data Scope:** This frontend operates entirely on clearly labeled client-side mock data (`src/data/*`) with reactive state persistence in browser `localStorage` (`src/store/PlatformStore.tsx`). No backend APIs, databases, or client secrets are included in Phase 1. Data structures and schema hooks (`src/types/domain.ts`, `public/llms.txt`, JSON-LD helpers) are structured for future **Phase 2: UVMR Intelligence** integration.

---

## Architecture & Business Modules

1. **Public Marketplace & Storefront (`/`)**
   - Multi-publisher catalog with real-time search, industry/geography/report-type/publisher filtering, sorting, view modes, and side-by-side report comparison (`Compare` drawer).
   - 8-chapter interactive **Report Detail** views with Executive AEO Sizing Briefs, trajectory & segmentation charts, key players matrix, expandable TOC, FAQs, licensing tier selector, multi-currency conversion (`USD`, `EUR`, `GBP`, `INR`, `AED`, `SGD`, `JPY`), sample/brochure lead capture, and AEO/JSON-LD schema inspector.
   - **15 Strategic Industry Verticals** showcased via an interactive Split Sector Spotlight + Liquid Glass Bento Matrix, plus dedicated directory and vertical landing pages.
   - **Verified Publishers** directory & storefronts, **Strategic Insights**, **Competitor Blogs**, **Custom Research** scoping, and institutional/legal pages.
2. **Customer Account Portal (`/account`)**
   - Dashboard, purchased reports & license keys table, saved shortlist, and profile/organization settings with tri-state theme selection.
3. **Publisher Partner Portal (`/publisher`)**
   - Publisher context switcher, dashboard KPIs, organization profile, catalog & report editor, approval submissions tracker, tier pricing manager, sales analytics, revenue/commission ledger, customer enquiries, team RBAC, reseller agreements, and notifications.
4. **UVMR Research Studio (`/studio`)**
   - Internal production workspace for UVMR-owned research dossiers using a guided 8-stage workflow:
     `Brief → Sources → Analysis → Market Model → Draft Report → Analyst Review → Editorial Approval → Publish`
   - Includes source/evidence libraries, market sizing models, notes, chapter authoring, editorial approvals queue, preview, and marketplace publishing.
5. **Admin CRM & CMS (`/admin`)**
   - 24-view Liquid Glass control plane covering executive analytics, reports & studio management, publisher onboarding & 4-stage vetting, reseller agreements, leads CRM, enterprise accounts, sales pipeline, orders, licensing, commissions, settlements/payouts, insights/blogs/industries/datasets CMS, SEO & sitemap manager, user RBAC, platform settings, and security audit log.

---

## Tech Stack

- **Framework:** React `19.1.1`, React Router DOM `7.9.4`, TypeScript `~5.9.3`
- **Build & Styling:** Vite `7.1.7`, Tailwind CSS `4.1.14` (`@tailwindcss/vite`)
- **3D & Graphics:** Three.js `0.180.0` (`HeroThreeField`, `IntelligenceGlobe` Holographic Orbital Nexus), custom SVG charts (`EditorialCharts`), Canvas masked animations (`VideoText`, `Particles`)
- **Icons:** Lucide React `0.546.0`
- **Typography & Theme System:**
  - Google Fonts: **Space Grotesk** (headings & navigation), **Plus Jakarta Sans** (body & UI controls), **Instrument Serif** (editorial italics), **JetBrains Mono** (report codes, CAGRs, tabular telemetry)
  - Adaptive Light & Dark modes driven by CSS `light-dark()` tokens (`src/styles/tokens.css`), `<meta name="color-scheme">`, and `ThemeProvider` (`src/theme/ThemeProvider.tsx`) respecting system preferences on first visit.
  - Liquid Glass surfaces (`.uvmr-liquid-glass`, `.uvmr-liquid-glass-strong`), `MagicCard`, `BorderBeam`, `ShimmerButton`, `AuroraText`, `HyperText`, `WordRotate`, `NumberTicker`, `MarqueeRow`, and `BeamedArchitectureCanvas`.

---

## Getting Started

### Prerequisites
- Node.js 20+ and npm

### Install & Run

```bash
# Install dependencies
npm install

# Start Vite development server
npm run dev

# Type-check and build production bundle (tsc -b && vite build)
npm run build

# Preview production build locally
npm run preview
```

---

## Project Structure

```text
├── index.html                        # Font links & early FOUC-free color-scheme bootstrap
├── public/
│   ├── assets/images/                # Brand logos (including uvmr-appbar-logo.jpeg) & 15 sector visuals
│   ├── llms.txt                      # AI crawler discovery manifest
│   ├── robots.txt
│   └── sitemap.xml
└── src/
    ├── App.tsx                       # Route definitions & ErrorBoundary
    ├── main.tsx
    ├── theme/ThemeProvider.tsx       # Dark / Light / System preference manager
    ├── store/PlatformStore.tsx       # Reactive store + localStorage persistence
    ├── types/domain.ts               # Marketplace, Studio, CRM, Publisher & Phase 2 schemas
    ├── data/                         # Mock datasets (industries, publishers, reports, editorial, studio, ops)
    ├── styles/
    │   ├── tokens.css                # Design tokens (light-dark() palette, typography, shadows, glass)
    │   └── global.css                # Base styles, @layer components, keyframes, tables, form controls
    ├── utils/format.ts               # Currency, date formatting & className helper (cn)
    ├── components/
    │   ├── charts/                   # SVG trajectory & horizontal breakdown charts
    │   ├── layout/                   # PublicHeader (custom currency & mega-menu), PublicFooter, PortalShell
    │   ├── magic/                    # MagicCard, BorderBeam, ShimmerButton, TextAnimations, VideoText, AnimatedBeam, DualMarquee, CursorBacklight
    │   ├── marketplace/              # ReportCard & Compare modal
    │   ├── reports/                  # Shared report authoring form (Admin & Publisher)
    │   ├── sections/                 # IndustriesShowcaseSection & TestimonialsSection
    │   ├── seo/                      # SeoHead JSON-LD injector
    │   ├── ui/                       # BrandLogo, ThemeToggle, DataTable, ModalDialog, RichTextEditor, UiPrimitives
    │   └── visuals/                  # HeroThreeField, IntelligenceGlobe (Orbital Nexus), PlatformArchitectureSection
    └── pages/
        ├── public/                   # Home, Reports, Search, Industries, ReportDetail, LeadCapture, Editorial, Publishers, Institutional
        ├── auth/                     # Login (with instant role quick-access) & Registration
        ├── account/                  # Customer Dashboard, Orders, Saved & Settings
        ├── publisher/                # Publisher Portal pages
        ├── studio/                   # Research Studio dashboard, lists & 8-stage project workspace
        └── admin/                    # Admin CRM, CMS, Partners, Finance & SEO pages
```

---

## Key Application Routes

| Workspace | Primary Routes |
| --- | --- |
| **Public Website** | `/`, `/reports`, `/reports/:slug`, `/industries`, `/industries/:slug`, `/publishers`, `/publishers/:slug`, `/insights`, `/insights/:slug`, `/blogs`, `/blogs/:slug`, `/search`, `/custom-research`, `/about-us`, `/contact-us` |
| **Lead & Legal** | `/reports/:slug/request-sample`, `/reports/:slug/download-brochure`, `/thank-you`, `/privacy-policy`, `/terms-of-service`, `/security-confidentiality`, `/cookie-policy` |
| **Auth & Customer** | `/login`, `/register`, `/account`, `/account/orders`, `/account/saved`, `/account/settings` |
| **Publisher Portal** | `/publisher`, `/publisher/profile`, `/publisher/reports`, `/publisher/reports/new`, `/publisher/submissions`, `/publisher/pricing`, `/publisher/analytics`, `/publisher/revenue`, `/publisher/enquiries`, `/publisher/team`, `/publisher/contracts`, `/publisher/notifications`, `/publisher/settings` |
| **Research Studio** | `/studio`, `/studio/projects`, `/studio/projects/new`, `/studio/projects/:id`, `/studio/sources`, `/studio/models`, `/studio/approvals` |
| **Admin CRM & CMS** | `/admin`, `/admin/reports`, `/admin/publishers`, `/admin/publishers/onboarding`, `/admin/publishers/agreements`, `/admin/studio`, `/admin/studio/projects`, `/admin/leads`, `/admin/accounts`, `/admin/pipeline`, `/admin/orders`, `/admin/licensing`, `/admin/commissions`, `/admin/settlements`, `/admin/insights`, `/admin/blogs`, `/admin/industries`, `/admin/datasets`, `/admin/seo`, `/admin/users`, `/admin/settings`, `/admin/audit-log`, `/admin/analytics` |
