import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '../../utils/cn';
import { motion, AnimatePresence } from 'framer-motion';
import { Tooltip } from '../ui/Tooltip';
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Globe,
  Lightbulb,
  Brain,
  Target,
  Settings,
  X,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';

interface SidebarProps {
  isOpen:       boolean;
  isCollapsed:  boolean;
  onClose:      () => void;
  onToggleCollapse: () => void;
}

interface MenuItem {
  path:    string;
  label:   string;
  icon:    React.ElementType;
  section: string;
}

const menuItems: MenuItem[] = [
  { path: '/',          label: 'Dashboard',           icon: LayoutDashboard, section: 'Overview' },
  { path: '/customers', label: 'Customer Analytics',  icon: Users,           section: 'Analytics' },
  { path: '/products',  label: 'Product Analytics',   icon: ShoppingBag,     section: 'Analytics' },
  { path: '/regional',  label: 'Regional Analytics',  icon: Globe,           section: 'Analytics' },
  { path: '/insights',  label: 'Business Insights',   icon: Lightbulb,       section: 'Intelligence' },
  { path: '/predict',   label: 'Sales Prediction',    icon: Brain,           section: 'Intelligence' },
  { path: '/segments',  label: 'Customer Segments',   icon: Target,          section: 'Intelligence' },
  { path: '/settings',  label: 'Settings',            icon: Settings,        section: 'System' },
];

// Group items by section
const sections = menuItems.reduce<Record<string, MenuItem[]>>((acc, item) => {
  if (!acc[item.section]) acc[item.section] = [];
  acc[item.section].push(item);
  return acc;
}, {});

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  isCollapsed,
  onClose,
  onToggleCollapse,
}) => {
  const location = useLocation();
  const w = isCollapsed ? 72 : 256;

  return (
    <>
      {/* ── Mobile Backdrop ───────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* ── Sidebar Panel ─────────────────────────────── */}
      <motion.aside
        initial={false}
        animate={{ width: w }}
        transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
        className={cn(
          'fixed inset-y-0 left-0 z-45 flex flex-col overflow-hidden',
          'bg-white dark:bg-slate-900',
          'border-r border-slate-200/60 dark:border-slate-800/70',
          'shadow-sidebar',
          // Mobile: slide in/out
          'transition-transform duration-300 ease-in-out',
          'lg:relative lg:translate-x-0 lg:z-auto lg:shadow-none',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        style={{ width: w }}
      >
        {/* ── Brand Header ──────────────────────────── */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-slate-200/60 dark:border-slate-800/70 flex-shrink-0">
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                key="brand"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.18 }}
                className="flex items-center gap-2.5 min-w-0"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-primary-glow/30 shadow-sm">
                  <TrendingUp className="h-4 w-4 text-white" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-800 dark:text-white tracking-tight leading-none">
                    RetailAI
                  </p>
                  <p className="text-xxs text-slate-400 dark:text-slate-500 mt-0.5 truncate">
                    Analytics Platform
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {isCollapsed && (
            <div className="w-full flex justify-center">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-sm">
                <TrendingUp className="h-4 w-4 text-white" />
              </div>
            </div>
          )}

          {/* Mobile close button */}
          <button
            onClick={onClose}
            className="lg:hidden btn-icon flex-shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ── Navigation ────────────────────────────── */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-2.5 space-y-1">
          {Object.entries(sections).map(([sectionName, items]) => (
            <div key={sectionName} className="mb-1">
              {/* Section label */}
              {!isCollapsed && (
                <p className="px-3 mb-1.5 text-xxs font-bold text-slate-400 dark:text-slate-600 uppercase tracking-widest">
                  {sectionName}
                </p>
              )}
              {isCollapsed && (
                <div className="my-2 h-px bg-slate-200 dark:bg-slate-800 mx-1 rounded-full" />
              )}

              {/* Nav items */}
              {items.map((item) => {
                const isActive =
                  item.path === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.path);

                const navLink = (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={cn(
                      'nav-item',
                      isCollapsed && 'justify-center px-0',
                      isActive && 'nav-item-active',
                    )}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <item.icon
                      className={cn(
                        'flex-shrink-0',
                        isCollapsed ? 'h-5 w-5' : 'h-4.5 w-4.5',
                      )}
                    />
                    {!isCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                    {!isCollapsed && isActive && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white/70 flex-shrink-0" />
                    )}
                  </NavLink>
                );

                return isCollapsed ? (
                  <Tooltip key={item.path} content={item.label} position="right">
                    {navLink}
                  </Tooltip>
                ) : navLink;
              })}
            </div>
          ))}
        </nav>

        {/* ── Footer ────────────────────────────────── */}
        <div className="border-t border-slate-200/60 dark:border-slate-800/70 flex-shrink-0">
          {!isCollapsed ? (
            <div className="px-4 py-3 flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-xxs font-semibold text-slate-500 dark:text-slate-500 uppercase tracking-wider truncate">
                  RVCE · Final Year Project
                </p>
                <p className="text-xxs text-slate-400 dark:text-slate-600 truncate">v2.0.0-beta</p>
              </div>
              {/* Desktop collapse toggle */}
              <button
                onClick={onToggleCollapse}
                className="hidden lg:flex btn-icon flex-shrink-0"
                title="Collapse sidebar"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="py-3 flex justify-center">
              <button
                onClick={onToggleCollapse}
                className="hidden lg:flex btn-icon"
                title="Expand sidebar"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </motion.aside>
    </>
  );
};
