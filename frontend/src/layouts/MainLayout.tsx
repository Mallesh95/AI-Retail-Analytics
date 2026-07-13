import React from 'react';
import { Outlet } from 'react-router-dom';
import { cn } from '../utils/cn';
import { useSidebar } from '../hooks/useSidebar';
import { useIsDesktop } from '../hooks/useMediaQuery';
import { Sidebar } from '../components/layout/Sidebar';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/Footer';

export const MainLayout: React.FC = () => {
  const {
    isOpen,
    isCollapsed,
    closeSidebar,
    toggleSidebar,
    toggleCollapsed,
  } = useSidebar();

  const isDesktop = useIsDesktop();

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-300 mesh-bg">
      {/* ── Sidebar ───────────────────────────────── */}
      <Sidebar
        isOpen={isOpen || isDesktop}
        isCollapsed={isCollapsed}
        onClose={closeSidebar}
        onToggleCollapse={toggleCollapsed}
      />

      {/* ── Main column ───────────────────────────── */}
      <div
        className={cn(
          'flex flex-col flex-1 min-w-0 overflow-hidden transition-all duration-250',
        )}
      >
        {/* Top navigation bar */}
        <Header onMenuToggle={toggleSidebar} />

        {/* Scrollable page content */}
        <main
          className="flex-1 overflow-y-auto focus:outline-none"
          id="main-content"
          tabIndex={-1}
        >
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6">
            <Outlet />
            <Footer />
          </div>
        </main>
      </div>
    </div>
  );
};
