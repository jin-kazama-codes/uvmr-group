import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import { BrandLogo } from '../ui/BrandLogo';

const ENTERPRISE_SECTORS = [
  { label: 'Aerospace & Defense', slug: 'aerospace-defense' },
  { label: 'Automotive & Mobility', slug: 'automotive-mobility' },
  { label: 'Electronics & Semiconductors', slug: 'electronics-semiconductors' },
  { label: 'Energy, Power & Utilities', slug: 'energy-utilities' },
  { label: 'Healthcare & Pharmaceuticals', slug: 'healthcare' },
  { label: 'Technology & Media', slug: 'technology-media' },
];

export const PublicFooter: React.FC = () => {
  const { state } = usePlatform();
  const [cookieDismissed, setCookieDismissed] = useState(() => {
    try {
      return localStorage.getItem('uvmr_cookie_ack') === '1';
    } catch {
      return false;
    }
  });

  const dismissCookies = () => {
    setCookieDismissed(true);
    try {
      localStorage.setItem('uvmr_cookie_ack', '1');
    } catch {
      // ignore
    }
  };

  return (
    <footer className="mt-auto border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-12 pb-10 relative z-10">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* 4-Column Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Column 1: Brand Logo & Summary */}
          <div className="lg:col-span-3 space-y-4">
            <Link to="/" aria-label="UVMR Group Home" className="inline-block">
              <BrandLogo subtitle="PUBLISHER PARTNER" size="md" />
            </Link>
            <p className="text-xs sm:text-[0.8125rem] text-[var(--text-muted)] leading-relaxed text-justify">
              Universal View Market Research Group (UVMR Group) partners with global research publishers to provide
              syndicated industry reports across 15 core verticals for corporate strategy and executive decisions.
            </p>
          </div>

          {/* Column 2: Disclaimer */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">Disclaimer</h3>
            <p className="text-xs sm:text-[0.8125rem] text-[var(--text-muted)] leading-relaxed text-justify">
              Universal View Market Research Group (UVMR Group) operates as an independent publisher partner. All market
              research reports, data, and forecasts are the intellectual property of their respective original
              publishers. UVMR Group does not alter, guarantee, or claim ownership of published third-party data.
            </p>
          </div>

          {/* Column 3: About UVMR Group */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">About UVMR Group</h3>
            <ul className="space-y-2.5 text-xs sm:text-[0.8125rem] text-[var(--text-muted)]">
              <li>
                <Link to="/" className="hover:text-[var(--text-primary)] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/reports" className="hover:text-[var(--text-primary)] transition-colors">
                  Reports
                </Link>
              </li>
              <li>
                <Link to="/about-us" className="hover:text-[var(--text-primary)] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/insights" className="hover:text-[var(--text-primary)] transition-colors">
                  Insights
                </Link>
              </li>
              <li>
                <Link to="/blogs" className="hover:text-[var(--text-primary)] transition-colors">
                  Blogs
                </Link>
              </li>
              <li>
                <Link to="/contact-us" className="hover:text-[var(--text-primary)] transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Core Industries */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Core Industries
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-[0.8125rem] text-[var(--text-muted)]">
              {ENTERPRISE_SECTORS.map((sec) => (
                <li key={sec.slug}>
                  <Link
                    to={`/reports?industry=${sec.slug}`}
                    className="hover:text-[var(--text-primary)] transition-colors"
                  >
                    {sec.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/industries"
                  className="text-[var(--accent-crimson)] hover:underline font-semibold inline-flex items-center gap-1"
                >
                  View All 15 Industries &rarr;
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Legal Links Bar */}
        <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[var(--text-muted)] md:pr-32">
          <p>&copy; {new Date().getFullYear()} Universal View Market Research Group (UVMR Group). All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link to="/privacy-policy" className="hover:text-[var(--text-primary)] transition-colors">
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="opacity-50">&middot;</span>
            <Link to="/terms-of-service" className="hover:text-[var(--text-primary)] transition-colors">
              Terms &amp; Conditions
            </Link>
            <span aria-hidden="true" className="opacity-50">&middot;</span>
            <Link
              to="/login?portal=admin"
              rel="nofollow"
              className="inline-flex items-center gap-1 text-[var(--text-muted)] opacity-80 hover:opacity-100 hover:text-[var(--text-secondary)] transition-colors"
            >
              <Lock className="w-3 h-3" aria-hidden="true" />
              <span>Admin Login</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Cookie Consent Banner */}
      {state.settings.cookieBannerEnabled && !cookieDismissed && (
        <div
          role="region"
          aria-label="Cookie consent notice"
          className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-40 uvmr-card p-4 shadow-[var(--shadow-lg)] border-[var(--border-strong)] bg-[var(--bg-elevated)]"
        >
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{state.settings.cookieBannerText}</p>
          <div className="mt-3 flex items-center justify-end gap-2">
            <Link
              to="/privacy-policy"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Policy
            </Link>
            <button
              type="button"
              onClick={dismissCookies}
              className="px-3.5 py-1.5 rounded-lg bg-[var(--accent-crimson)] text-white text-xs font-semibold hover:bg-[var(--accent-crimson-hover)]"
            >
              Accept Essential
            </button>
          </div>
        </div>
      )}
    </footer>
  );
};
