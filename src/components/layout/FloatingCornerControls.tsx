import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { ThemeToggle } from '../ui/ThemeToggle';
import { cn } from '../../utils/format';

export const FloatingCornerControls: React.FC = () => {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 180);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleScrollToTop = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <div
      aria-label="Page quick controls"
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex flex-col items-center gap-2.5"
    >
      <button
        type="button"
        onClick={handleScrollToTop}
        aria-label="Scroll to top"
        title="Scroll to top"
        className={cn(
          'w-10 h-10 rounded-xl uvmr-liquid-glass-strong border border-[var(--border-strong)] shadow-[var(--shadow-md)] inline-flex items-center justify-center text-[var(--text-primary)] hover:border-[var(--accent-crimson)] hover:text-[var(--accent-crimson)] transition-all duration-200',
          showScrollTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-2 pointer-events-none'
        )}
      >
        <ArrowUp className="w-4 h-4" aria-hidden="true" />
      </button>

      <ThemeToggle
        compact
        className="w-10 h-10 rounded-xl uvmr-liquid-glass-strong border-[var(--border-strong)] shadow-[var(--shadow-md)]"
      />
    </div>
  );
};
