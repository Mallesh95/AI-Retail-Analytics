import { useState, useCallback } from 'react';

interface UseSidebarReturn {
  isOpen:      boolean;
  isCollapsed: boolean;
  openSidebar:     () => void;
  closeSidebar:    () => void;
  toggleSidebar:   () => void;
  toggleCollapsed: () => void;
  setCollapsed:    (val: boolean) => void;
}

const STORAGE_KEY = 'sidebar_collapsed';

/**
 * Manages sidebar open/closed (mobile drawer) and collapsed/expanded (desktop)
 * states. Collapsed preference is persisted to localStorage.
 */
export function useSidebar(): UseSidebarReturn {
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const openSidebar   = useCallback(() => setIsOpen(true),  []);
  const closeSidebar  = useCallback(() => setIsOpen(false), []);
  const toggleSidebar = useCallback(() => setIsOpen((p) => !p), []);

  const setCollapsed = useCallback((val: boolean) => {
    setIsCollapsed(val);
    try { localStorage.setItem(STORAGE_KEY, String(val)); } catch { /* ignore */ }
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed(!isCollapsed);
  }, [isCollapsed, setCollapsed]);

  return {
    isOpen,
    isCollapsed,
    openSidebar,
    closeSidebar,
    toggleSidebar,
    toggleCollapsed,
    setCollapsed,
  };
}
