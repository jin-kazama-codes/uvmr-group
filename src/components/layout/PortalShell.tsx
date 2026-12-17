import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Check, ExternalLink, LogOut, Menu, X } from 'lucide-react';
import { usePlatform } from '../../store/PlatformStore';
import type { NotificationItem } from '../../types/domain';
import { cn } from '../../utils/format';
import { BrandLogo } from '../ui/BrandLogo';
import { ThemeToggle } from '../ui/ThemeToggle';
import { CursorBacklight } from '../magic/CursorBacklight';

export interface PortalNavGroup {
  group: string;
  items: {
    to: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    end?: boolean;
    badge?: string | number;
    children?: {
      to: string;
      label: string;
      badge?: string | number;
      end?: boolean;
    }[];
  }[];
}

interface PortalShellProps {
  subtitle: string;
  portalKey: NotificationItem['portal'];
  navGroups: PortalNavGroup[];
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
}

export const PortalShell: React.FC<PortalShellProps> = ({
  subtitle,
  portalKey,
  navGroups,
  headerExtra,
  children,
}) => {
  const { state, markNotificationRead, markAllNotificationsRead, logout } = usePlatform();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const portalNotifs = state.notifications.filter((n) => n.portal === portalKey);
  const unreadCount = portalNotifs.filter((n) => !n.read).length;

  return (
    <div className="min-h-dvh flex bg-[var(--bg-canvas)] text-[var(--text-primary)] relative">
      {/* Ambient Liquid Glass Refraction Mesh + Amber-Green Backlit Cursor */}
      <div className="uvmr-liquid-mesh" aria-hidden="true" />
      <CursorBacklight />

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Floating Liquid Glass Sidebar */}
      <aside
        className={cn(
          'fixed lg:sticky top-0 lg:top-3 left-0 z-50 h-dvh lg:h-[calc(100dvh-1.5rem)] w-64 shrink-0 lg:ml-3 rounded-none lg:rounded-2xl uvmr-liquid-glass-strong flex flex-col transition-transform duration-200',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="h-16 px-4 border-b border-[var(--glass-border-outer)] flex items-center justify-between">
          <Link to="/" aria-label="UVMR Home">
            <BrandLogo size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[var(--text-muted)]"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav aria-label={`${subtitle} navigation`} className="flex-1 overflow-y-auto p-3 space-y-5">
          {navGroups.map((grp) => (
            <div key={grp.group} className="space-y-1">
              <p className="px-2.5 text-[0.63rem] font-display font-bold uppercase tracking-widest text-[var(--text-faint)]">
                {grp.group}
              </p>
              {grp.items.map((item) => {
                const Icon = item.icon;
                const active = item.end
                  ? location.pathname === item.to
                  : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
                return (
                  <div key={item.to} className="space-y-1">
                    <Link
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        'flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold transition-all',
                        active
                          ? 'bg-gradient-to-r from-[var(--accent-crimson)] to-[#ff5068] text-white shadow-[var(--shadow-crimson)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--accent-emerald-soft)] hover:text-[var(--text-primary)]'
                      )}
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        <Icon className={cn('w-4 h-4 shrink-0', active ? 'text-white' : 'text-[var(--accent-emerald)]')} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={cn(
                            'px-1.5 py-0.5 rounded-md text-[0.65rem] font-mono-telemetry',
                            active ? 'bg-black/20 text-white' : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>

                    {item.children && item.children.length > 0 && (
                      <div className="ml-4 pl-3 border-l border-[var(--border-subtle)] space-y-1">
                        {item.children.map((child) => {
                          const childActive = child.end
                            ? location.pathname === child.to
                            : location.pathname === child.to || location.pathname.startsWith(`${child.to}/`);
                          return (
                            <Link
                              key={child.to}
                              to={child.to}
                              onClick={() => setSidebarOpen(false)}
                              className={cn(
                                'flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[0.72rem] font-semibold transition-colors',
                                childActive
                                  ? 'bg-[var(--accent-crimson-soft)] text-[var(--accent-crimson)]'
                                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                              )}
                            >
                              <span className="truncate">{child.label}</span>
                              {child.badge !== undefined && (
                                <span className="px-1.5 py-0.5 rounded text-[0.62rem] font-mono-telemetry bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                                  {child.badge}
                                </span>
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-[var(--glass-border-outer)] space-y-2">
          <Link
            to="/"
            className="w-full px-3 py-2 rounded-xl border border-[var(--glass-border-outer)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-emerald)] flex items-center justify-between transition-colors"
          >
            <span>Public Marketplace</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <div className="flex items-center justify-between px-2 pt-1 text-[0.68rem] text-[var(--text-muted)]">
            <span className="truncate font-medium">{state.session.name}</span>
            <Link to="/login" onClick={() => logout()} className="hover:text-[var(--accent-crimson)]" title="Switch Role">
              <LogOut className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Liquid Glass Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <header className="sticky top-0 lg:top-3 z-30 h-16 mx-0 lg:mx-6 mt-0 lg:mt-3 rounded-none lg:rounded-2xl uvmr-liquid-glass-strong px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar navigation"
              className="lg:hidden p-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/80 text-[0.65rem] font-mono-telemetry font-bold tracking-[0.14em] uppercase text-[var(--text-secondary)] whitespace-nowrap">
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-[var(--accent-crimson)] shadow-[0_0_6px_var(--accent-crimson)]"
              />
              {subtitle}
            </span>
            {headerExtra}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[0.7rem] font-semibold">
              <Link
                to="/admin"
                className={cn(
                  'px-2.5 py-1 rounded-lg transition-colors',
                  portalKey === 'admin' ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-muted)]'
                )}
              >
                Admin CRM
              </Link>
            </div>

            <ThemeToggle compact />

            {/* Notification Center */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Open notifications"
                aria-expanded={notifOpen}
                className="relative w-10 h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] inline-flex items-center justify-center hover:border-[var(--accent-emerald)] transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[var(--accent-crimson)] text-white text-[0.6rem] font-bold flex items-center justify-center shadow-[0_0_8px_var(--accent-crimson)]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-[#ffffff] [html[data-theme='dark']_&]:bg-[#0b1220] border border-[var(--border-strong)] rounded-2xl p-3 z-[90] space-y-2 shadow-[0_24px_60px_rgba(15,23,42,0.18)]">
                  <div className="flex items-center justify-between px-1 pb-2 border-b border-[var(--border-subtle)]">
                    <span className="text-xs font-bold">Notifications ({unreadCount} unread)</span>
                    <button
                      type="button"
                      onClick={() => markAllNotificationsRead(portalKey)}
                      className="text-[0.7rem] text-[var(--accent-emerald)] hover:underline inline-flex items-center gap-1"
                    >
                      <Check className="w-3 h-3" /> Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-1.5">
                    {portalNotifs.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)] py-4 text-center">All caught up.</p>
                    ) : (
                      portalNotifs.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => markNotificationRead(n.id)}
                          className={cn(
                            'p-2.5 rounded-xl border text-xs cursor-pointer transition-colors',
                            n.read
                              ? 'border-transparent bg-[var(--bg-subtle)]/40 opacity-75'
                              : 'border-[var(--accent-emerald)]/40 bg-[var(--accent-emerald-soft)]'
                          )}
                        >
                          <div className="flex justify-between gap-2">
                            <strong className="text-[var(--text-primary)]">{n.title}</strong>
                            <span className="text-[0.65rem] text-[var(--text-muted)] shrink-0">{n.createdAt}</span>
                          </div>
                          <p className="text-[0.7rem] text-[var(--text-secondary)] mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
