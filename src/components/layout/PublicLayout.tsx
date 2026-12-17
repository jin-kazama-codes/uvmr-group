import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { PublicHeader } from './PublicHeader';
import { PublicFooter } from './PublicFooter';
import { CursorBacklight } from '../magic/CursorBacklight';
import { ThemeToggle } from '../ui/ThemeToggle';

export const PublicLayout: React.FC = () => {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] relative">
      <CursorBacklight />
      <PublicHeader />
      <main className="flex-1 relative z-10">
        <Outlet />
      </main>
      <PublicFooter />

      {/* Floating Theme Toggle & Scroll-to-Top Controls */}
      <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex items-center gap-2 transition-all">
        <ThemeToggle
          compact
          className="min-h-0 w-10 h-10 rounded-full border-[var(--border-strong)] bg-[var(--bg-card)] shadow-[var(--shadow-lg)]"
        />
        {showScrollTop && (
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll to top"
            title="Scroll to top"
            className="w-10 h-10 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] shadow-[var(--shadow-lg)] inline-flex items-center justify-center text-[var(--text-primary)] hover:border-[var(--accent-crimson)] hover:text-[var(--accent-crimson)] transition-colors"
          >
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
};
