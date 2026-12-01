import React from 'react';
import { Outlet } from 'react-router-dom';
import { PublicHeader } from './PublicHeader';
import { PublicFooter } from './PublicFooter';
import { CursorBacklight } from '../magic/CursorBacklight';

export const PublicLayout: React.FC = () => (
  <div className="min-h-dvh flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] relative">
    <CursorBacklight />
    <PublicHeader />
    <main className="flex-1 relative z-10">
      <Outlet />
    </main>
    <PublicFooter />
  </div>
);
