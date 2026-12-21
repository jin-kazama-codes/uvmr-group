import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  LayoutDashboard,
  Menu,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import { cn } from '../../utils/format';
import { fuzzyMatchScore } from '../../utils/fuzzySearch';
import { BrandLogo } from '../ui/BrandLogo';

export const PublicHeader: React.FC = () => {
  const { state } = usePlatform();
  const navigate = useNavigate();
  const [megaOpen, setMegaOpen] = useState(false);
  const [megaPinned, setMegaPinned] = useState(false);
  const [megaSearch, setMegaSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileIndOpen, setMobileIndOpen] = useState(false);
  const [portalMenuOpen, setPortalMenuOpen] = useState(false);

  const megaRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const megaCloseTimerRef = useRef<number | null>(null);

  const closeMegaMenu = () => {
    if (megaCloseTimerRef.current) {
      window.clearTimeout(megaCloseTimerRef.current);
      megaCloseTimerRef.current = null;
    }
    setMegaOpen(false);
    setMegaPinned(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMegaMenu();
        setMobileOpen(false);
        setPortalMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (megaRef.current && !megaRef.current.contains(target)) {
        closeMegaMenu();
      }
      if (portalRef.current && !portalRef.current.contains(target)) {
        setPortalMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
      if (megaCloseTimerRef.current) window.clearTimeout(megaCloseTimerRef.current);
    };
  }, []);

  const handleMegaSearch = (e: React.FormEvent) => {
    e.preventDefault();
    closeMegaMenu();
    navigate(`/reports?q=${encodeURIComponent(megaSearch.trim())}`);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'px-3 py-2 rounded-lg font-display text-[0.875rem] font-medium tracking-[-0.01em] transition-colors whitespace-nowrap',
      isActive
        ? 'text-[var(--text-primary)] bg-[var(--bg-subtle)] font-semibold'
        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]/65'
    );

  return (
    <header className="sticky top-0 z-50 w-full bg-[#ffffff] [html[data-theme='dark']_&]:bg-[#0b1220] border-b border-[var(--border-subtle)] font-display">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <Link to="/" className="shrink-0" aria-label="UVMR Group Homepage">
          <BrandLogo subtitle="PUBLISHER PARTNER" size="md" />
        </Link>

        {/* Right-Aligned Primary Nav (Desktop) */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-0.5 ml-auto">
          <NavLink to="/reports" className={navLinkClass}>
            Reports
          </NavLink>

          {/* Industries Mega Menu */}
          <div
            ref={megaRef}
            className="relative"
            onMouseEnter={() => {
              if (megaCloseTimerRef.current) {
                window.clearTimeout(megaCloseTimerRef.current);
                megaCloseTimerRef.current = null;
              }
              setMegaOpen(true);
            }}
            onMouseLeave={() => {
              if (megaPinned) return;
              megaCloseTimerRef.current = window.setTimeout(() => {
                setMegaOpen(false);
              }, 160);
            }}
          >
            <div
              className={cn(
                'inline-flex items-center rounded-lg transition-colors whitespace-nowrap',
                megaOpen
                  ? 'text-[var(--text-primary)] bg-[var(--bg-subtle)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]/65'
              )}
            >
              <Link
                to="/industries"
                onClick={closeMegaMenu}
                className="pl-3 pr-1 py-2 font-display text-[0.875rem] font-medium tracking-[-0.01em]"
              >
                Industries
              </Link>
              <button
                type="button"
                aria-label="Toggle Industries menu"
                aria-expanded={megaOpen}
                aria-controls="uvmr-mega-menu"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (megaCloseTimerRef.current) {
                    window.clearTimeout(megaCloseTimerRef.current);
                    megaCloseTimerRef.current = null;
                  }
                  const next = !megaOpen;
                  setMegaOpen(next);
                  setMegaPinned(next);
                }}
                className="pr-2.5 pl-1 py-2 inline-flex items-center"
              >
                <ChevronDown className={cn('w-3.5 h-3.5 transition-transform opacity-75', megaOpen && 'rotate-180')} />
              </button>
            </div>

            {megaOpen && (
              <div
                id="uvmr-mega-menu"
                role="region"
                aria-label="Industries Mega Menu"
                className="fixed left-1/2 -translate-x-1/2 top-14 w-[min(96vw,1080px)] pt-3 z-[90]"
              >
                <div className="bg-[#ffffff] [html[data-theme='dark']_&]:bg-[#0b1220] border border-[var(--border-strong)] rounded-2xl shadow-[0_24px_60px_rgba(15,23,42,0.18)] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-[var(--border-subtle)]">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-display font-bold text-[var(--text-primary)]">
                        All Industries
                      </span>
                      <span className="text-[0.68rem] font-mono-telemetry px-2 py-0.5 rounded-full bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)] font-semibold">
                        15 Sectors
                      </span>
                      <Link
                        to="/industries"
                        onClick={closeMegaMenu}
                        className="text-xs font-display font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-crimson)] transition-colors"
                      >
                        Explore Directory &rarr;
                      </Link>
                    </div>

                    <form onSubmit={handleMegaSearch} className="flex items-center gap-2 w-full sm:w-auto min-w-[290px]">
                      <div className="relative flex-1">
                        <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="search"
                          value={megaSearch}
                          onChange={(e) => setMegaSearch(e.target.value)}
                          className="uvmr-input !min-h-[36px] !pl-8 !py-1 text-xs font-sans"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-3.5 py-2 rounded-lg bg-[var(--accent-crimson)] text-white font-display text-xs font-semibold hover:bg-[var(--accent-crimson-hover)] transition-colors"
                      >
                        Search
                      </button>
                    </form>
                  </div>

                  {(() => {
                    const q = megaSearch.trim().toLowerCase();
                    const filteredIndustries = q
                      ? state.industries.filter((ind) => fuzzyMatchScore(q, [ind.name, ...ind.themes]) > 0)
                      : state.industries;
                    const matchingReports = q
                      ? state.reports
                          .filter((r) => r.status === 'published')
                          .map((r) => {
                            const indName = state.industries.find((i) => i.id === r.industryId)?.name || '';
                            return {
                              r,
                              score: fuzzyMatchScore(q, [r.title, r.reportCode, r.subtitle, indName]),
                            };
                          })
                          .filter((x) => x.score > 0)
                          .sort((a, b) => b.score - a.score)
                          .slice(0, 5)
                          .map((x) => x.r)
                      : [];

                    return (
                      <div className="space-y-4">
                        {filteredIndustries.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-1">
                            {filteredIndustries.map((ind) => (
                              <Link
                                key={ind.id}
                                to={`/reports?industry=${ind.slug}`}
                                onClick={closeMegaMenu}
                                className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-[var(--bg-subtle)] transition-colors group font-display text-[0.8rem] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] truncate"
                              >
                                <span className="truncate">{ind.name}</span>
                              </Link>
                            ))}
                          </div>
                        )}

                        {q && matchingReports.length > 0 && (
                          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                            <p className="text-[0.68rem] font-bold uppercase tracking-widest text-[var(--accent-crimson)] px-2.5">
                              Matching Reports ({matchingReports.length})
                            </p>
                            <div className="space-y-1">
                              {matchingReports.map((rep) => (
                                <Link
                                  key={rep.id}
                                  to={`/reports/${rep.slug}`}
                                  onClick={closeMegaMenu}
                                  className="flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg hover:bg-[var(--bg-subtle)] transition-colors group"
                                >
                                  <span className="text-xs font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-crimson)] truncate">
                                    {rep.title}
                                  </span>
                                  <span className="text-[0.68rem] font-mono-telemetry text-[var(--text-muted)] shrink-0">
                                    {rep.reportCode}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}

                        {q && filteredIndustries.length === 0 && matchingReports.length === 0 && (
                          <p className="text-xs text-[var(--text-muted)] py-3 px-2.5">
                            No matching industries or reports found for &ldquo;{megaSearch.trim()}&rdquo;.
                          </p>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>

          <NavLink to="/insights" className={navLinkClass}>
            Insights
          </NavLink>
          <NavLink to="/blogs" className={navLinkClass}>
            Blogs
          </NavLink>
          <NavLink to="/about-us" className={navLinkClass}>
            About Us
          </NavLink>
          <NavLink to="/contact-us" className={navLinkClass}>
            Contact Us
          </NavLink>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Portal / Account Dropdown */}
          <div ref={portalRef} className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setPortalMenuOpen((v) => !v)}
              aria-expanded={portalMenuOpen}
              className="inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-card)] font-display text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-crimson)] transition-colors"
            >
              <User className="w-3.5 h-3.5 text-[var(--accent-crimson)]" />
              <span>{state.session.authenticated ? 'Workspaces' : 'Sign In'}</span>
              <ChevronDown className={cn('w-3.5 h-3.5 opacity-65 transition-transform', portalMenuOpen && 'rotate-180')} />
            </button>

            {portalMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-[#ffffff] [html[data-theme='dark']_&]:bg-[#0b1220] border border-[var(--border-strong)] rounded-2xl shadow-[0_24px_60px_rgba(15,23,42,0.18)] p-2 z-[90]">
                <div className="px-3 py-2 border-b border-[var(--border-subtle)] mb-1">
                  <p className="font-display text-xs font-bold text-[var(--text-primary)] truncate">
                    {state.session.authenticated ? state.session.name : 'Guest Explorer'}
                  </p>
                  <p className="font-sans text-[0.68rem] text-[var(--text-muted)] truncate">
                    {state.session.authenticated ? state.session.role : 'Sign in to access portals'}
                  </p>
                </div>

                <Link
                  to="/account"
                  onClick={() => setPortalMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg font-display text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span>Customer Account</span>
                </Link>
                <Link
                  to="/admin"
                  onClick={() => setPortalMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg font-display text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-[var(--accent-crimson)]" />
                  <span>Admin CRM &amp; CMS</span>
                </Link>

                <div className="mt-1 pt-1 border-t border-[var(--border-subtle)]">
                  <Link
                    to="/login"
                    onClick={() => setPortalMenuOpen(false)}
                    className="flex items-center justify-center gap-1.5 w-full px-3 py-2 rounded-lg font-display text-xs font-semibold bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)] hover:bg-[var(--accent-crimson)] hover:text-white transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Switch Account / Sign In</span>
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden w-10 h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] inline-flex items-center justify-center text-[var(--text-primary)]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] max-h-[82dvh] overflow-y-auto px-4 py-4 space-y-2 font-display">
          <div className="grid grid-cols-2 gap-2 pb-2">
            <Link to="/reports" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 rounded-lg bg-[var(--bg-subtle)] text-sm font-semibold">
              Reports
            </Link>
            <Link to="/insights" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 rounded-lg bg-[var(--bg-subtle)] text-sm font-semibold">
              Insights
            </Link>
            <Link to="/blogs" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 rounded-lg bg-[var(--bg-subtle)] text-sm font-semibold">
              Blogs
            </Link>
            <Link to="/about-us" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 rounded-lg bg-[var(--bg-subtle)] text-sm font-semibold">
              About Us
            </Link>
            <Link to="/contact-us" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 rounded-lg bg-[var(--bg-subtle)] text-sm font-semibold">
              Contact Us
            </Link>
            <Link to="/industries" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 rounded-lg bg-[var(--bg-subtle)] text-sm font-semibold">
              All Industries
            </Link>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-2">
            <button
              type="button"
              onClick={() => setMobileIndOpen((v) => !v)}
              className="w-full flex items-center justify-between py-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]"
            >
              <span>15 Strategic Sectors</span>
              <ChevronDown className={cn('w-4 h-4 transition-transform', mobileIndOpen && 'rotate-180')} />
            </button>
            {mobileIndOpen && (
              <div className="grid grid-cols-1 gap-1 pt-1 pb-2">
                {state.industries.map((ind) => (
                  <Link
                    key={ind.id}
                    to={`/reports?industry=${ind.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="px-2 py-1.5 rounded text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  >
                    {ind.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-3 grid grid-cols-2 gap-2">
            <Link to="/account" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg border border-[var(--border-subtle)] text-xs font-semibold text-center">
              Client Account
            </Link>
            <Link to="/admin" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg bg-[var(--accent-crimson)] text-white text-xs font-semibold text-center">
              Admin CRM
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
