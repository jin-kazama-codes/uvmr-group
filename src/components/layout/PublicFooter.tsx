import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Globe, Lock, Mail, ShieldCheck } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import { BrandLogo } from '../ui/BrandLogo';
import { useToast } from '../ui/UiPrimitives';

export const PublicFooter: React.FC = () => {
  const { state, addAuditEvent } = usePlatform();
  const { pushToast } = useToast();
  const [dispatchEmail, setDispatchEmail] = useState('');
  const [cookieDismissed, setCookieDismissed] = useState(() => {
    try {
      return localStorage.getItem('uvmr_cookie_ack') === '1';
    } catch {
      return false;
    }
  });

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchEmail.trim()) return;
    addAuditEvent('DISPATCH_SUBSCRIBED', dispatchEmail, 'Subscribed to UVMR Weekly Research Dispatch');
    pushToast({
      title: 'Intelligence Dispatch Activated',
      description: `Subscribed ${dispatchEmail} to weekly macro sector briefings.`,
    });
    setDispatchEmail('');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const dismissCookies = () => {
    setCookieDismissed(true);
    try {
      localStorage.setItem('uvmr_cookie_ack', '1');
    } catch {
      // ignore
    }
  };

  return (
    <footer className="mt-auto border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-12 pb-24 relative z-10">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Top Institutional Dispatch Strip */}
        <div className="uvmr-liquid-glass-strong rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="text-[0.7rem] font-bold uppercase tracking-widest text-[var(--accent-crimson)]">
              Weekly Market Intelligence Dispatch
            </span>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[var(--text-primary)] mt-1">
              Receive vetted sector sizing &amp; publisher releases directly.
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              Confidential enterprise briefings across 15 global verticals — zero third-party data sharing.
            </p>
          </div>

          <form onSubmit={handleDispatch} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
            <label htmlFor="footer-dispatch-email" className="visually-hidden">
              Corporate email address
            </label>
            <div className="relative min-w-[260px]">
              <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="footer-dispatch-email"
                type="email"
                required
                value={dispatchEmail}
                onChange={(e) => setDispatchEmail(e.target.value)}
                placeholder="corporate.email@company.com"
                className="uvmr-input !pl-10"
              />
            </div>
            <button
              type="submit"
              className="px-5 min-h-[44px] rounded-xl bg-[var(--accent-crimson)] text-white text-sm font-semibold hover:bg-[var(--accent-crimson-hover)] transition-colors whitespace-nowrap"
            >
              Subscribe Dispatch
            </button>
          </form>
        </div>

        {/* Main Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" aria-label="UVMR Group Home">
              <BrandLogo subtitle="B2B AGGREGATOR" size="md" />
            </Link>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed max-w-md">
              The secure procurement marketplace and original research platform consolidating verified syndicated
              market intelligence from vetted global publishers and UVMR Research Studio.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[0.7rem] font-semibold text-[var(--text-secondary)]">
                <Lock className="w-3 h-3 text-[var(--accent-emerald)]" />
                Procurement Firewall
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[0.7rem] font-semibold text-[var(--text-secondary)]">
                <ShieldCheck className="w-3 h-3 text-[var(--accent-crimson)]" />
                4-Tier Publisher Vetting
              </span>
            </div>
            {/* Social Links */}
            <div className="flex items-center gap-2 pt-1">
              {[
                { label: 'LinkedIn', href: '#linkedin', short: 'in' },
                { label: 'X / Twitter', href: '#x', short: 'X' },
                { label: 'Global Desk', href: '/contact-us', short: 'HQ', internal: true },
              ].map((soc) =>
                soc.internal ? (
                  <Link
                    key={soc.label}
                    to={soc.href}
                    aria-label={soc.label}
                    className="w-8 h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] inline-flex items-center justify-center text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--accent-crimson)] hover:text-[var(--text-primary)]"
                  >
                    {soc.short}
                  </Link>
                ) : (
                  <a
                    key={soc.label}
                    href={soc.href}
                    onClick={(e) => {
                      e.preventDefault();
                      pushToast({ title: `UVMR ${soc.label}`, description: 'Institutional profile channel.' });
                    }}
                    aria-label={soc.label}
                    className="w-8 h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] inline-flex items-center justify-center text-xs font-bold text-[var(--text-secondary)] hover:border-[var(--accent-crimson)] hover:text-[var(--text-primary)]"
                  >
                    {soc.short}
                  </a>
                )
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">Marketplace</h3>
            <ul className="space-y-2 text-xs text-[var(--text-muted)]">
              <li><Link to="/reports" className="hover:text-[var(--text-primary)]">Reports Catalogue</Link></li>
              <li><Link to="/industries" className="hover:text-[var(--text-primary)]">15 Industry Verticals</Link></li>
              <li><Link to="/publishers" className="hover:text-[var(--text-primary)]">Vetted Publishers</Link></li>
              <li><Link to="/custom-research" className="hover:text-[var(--text-primary)]">Custom Research</Link></li>
              <li><Link to="/search" className="hover:text-[var(--text-primary)]">Global Search</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">Intelligence</h3>
            <ul className="space-y-2 text-xs text-[var(--text-muted)]">
              <li><Link to="/insights" className="hover:text-[var(--text-primary)]">Strategic Insights</Link></li>
              <li><Link to="/blogs" className="hover:text-[var(--text-primary)]">Competitor Blogs</Link></li>
              <li><Link to="/about-us" className="hover:text-[var(--text-primary)]">About UVMR Group</Link></li>
              <li><Link to="/contact-us" className="hover:text-[var(--text-primary)]">Contact Advisory Desk</Link></li>
              <li><Link to="/account" className="hover:text-[var(--text-primary)]">Client Portal</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">Legal &amp; Portals</h3>
            <ul className="space-y-2 text-xs text-[var(--text-muted)]">
              <li><Link to="/privacy-policy" className="hover:text-[var(--text-primary)]">Privacy Policy</Link></li>
              <li><Link to="/terms-of-service" className="hover:text-[var(--text-primary)]">Terms &amp; Licensing</Link></li>
              <li><Link to="/security-confidentiality" className="hover:text-[var(--text-primary)]">Security &amp; Confidentiality</Link></li>
              <li><Link to="/publisher" className="hover:text-[var(--text-primary)]">Publisher Portal</Link></li>
              <li><Link to="/studio" className="hover:text-[var(--text-primary)]">Research Studio</Link></li>
              <li>
                <Link to="/login?portal=admin" className="text-[var(--text-secondary)] hover:text-[var(--accent-crimson)] font-semibold">
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-xs text-[var(--text-muted)]">
            &copy; {new Date().getFullYear()} UVMR Group (Universal View Market Research). Phase 1 Frontend Platform.
          </p>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-2 text-[0.7rem] font-mono-telemetry text-[var(--text-muted)]">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-emerald)]" />
              <span>INDEX ACTIVE • 15 VERTICALS</span>
              <Globe className="w-3.5 h-3.5 opacity-70" />
            </span>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Top</span>
            </button>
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
