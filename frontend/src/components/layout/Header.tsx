import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../utils/cn';
import {
  Menu,
  Sun,
  Moon,
  Bell,
  Search,
  X,
  Monitor,
} from 'lucide-react';

interface HeaderProps {
  onMenuToggle: () => void;
}

// Map route path → human-readable page title
const routeTitles: Record<string, { title: string; subtitle: string }> = {
  '/':           { title: 'Dashboard',           subtitle: 'Executive overview of your retail operations' },
  '/customers':  { title: 'Customer Analytics',  subtitle: 'Deep-dive into customer behaviour and patterns' },
  '/products':   { title: 'Product Analytics',   subtitle: 'Performance and trends across your product catalogue' },
  '/regional':   { title: 'Regional Analytics',  subtitle: 'Geographic sales distribution and regional KPIs' },
  '/insights':   { title: 'Business Insights',   subtitle: 'AI-generated insights and strategic recommendations' },
  '/predict':    { title: 'Sales Prediction',    subtitle: 'ML-powered revenue forecasting and projections' },
  '/segments':   { title: 'Customer Segments',   subtitle: 'RFM-based segmentation and behavioural clusters' },
  '/settings':   { title: 'Settings',            subtitle: 'Preferences, data sources, and account configuration' },
};

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);

  const current = routeTitles[location.pathname] ?? { title: 'Retail Analytics AI', subtitle: '' };

  return (
    <header
      className={cn(
        'sticky top-0 z-30 flex items-center justify-between gap-4 px-5 py-3',
        'bg-white/85 dark:bg-slate-900/85 backdrop-blur-lg',
        'border-b border-slate-200/60 dark:border-slate-800/70',
        'shadow-header',
      )}
    >
      {/* ── Left: Menu toggle + Page title ───────── */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile hamburger */}
        <button
          onClick={onMenuToggle}
          className="lg:hidden btn-icon flex-shrink-0"
          aria-label="Toggle menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Page info */}
        <div className="hidden sm:block min-w-0">
          <h1 className="text-sm font-bold text-slate-800 dark:text-white leading-none truncate">
            {current.title}
          </h1>
          {current.subtitle && (
            <p className="text-xxs text-slate-400 dark:text-slate-500 mt-0.5 truncate">
              {current.subtitle}
            </p>
          )}
        </div>
      </div>

      {/* ── Right: Controls ───────────────────────── */}
      <div className="flex items-center gap-1.5 flex-shrink-0">

        {/* Search — expandable */}
        {searchOpen ? (
          <div className="flex items-center gap-2 animate-scale-in">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search…"
                autoFocus
                className="input-base pl-9 pr-4 py-2 text-xs w-44 sm:w-56"
                onBlur={() => setSearchOpen(false)}
              />
            </div>
            <button onClick={() => setSearchOpen(false)} className="btn-icon">
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setSearchOpen(true)}
            className="btn-icon"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </button>
        )}

        {/* Notification bell */}
        <div className="relative">
          <button className="btn-icon relative" aria-label="Notifications">
            <Bell className="h-4 w-4" />
            {/* Unread badge */}
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-danger-500 ring-2 ring-white dark:ring-slate-900" />
          </button>
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="btn-icon"
          aria-label="Toggle theme"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400 transition-all duration-300" />
          ) : theme === 'light' ? (
            <Moon className="h-4 w-4 text-indigo-500 transition-all duration-300" />
          ) : (
            <Monitor className="h-4 w-4 text-slate-500" />
          )}
        </button>

        {/* Divider */}
        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-1 flex-shrink-0" />

        {/* User avatar */}
        <button
          className="flex items-center gap-2.5 pl-1 group"
          aria-label="User menu"
        >
          <div
            className={cn(
              'h-8 w-8 rounded-xl flex items-center justify-center flex-shrink-0',
              'bg-gradient-to-br from-primary-500 to-accent-500',
              'text-white text-xs font-bold shadow-sm',
              'ring-2 ring-transparent group-hover:ring-primary-400/50 transition-all duration-200',
            )}
          >
            RA
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-semibold text-slate-800 dark:text-white leading-none">
              Admin User
            </p>
            <p className="text-xxs text-slate-400 dark:text-slate-500 mt-0.5">
              RVCE Team
            </p>
          </div>
        </button>
      </div>
    </header>
  );
};
