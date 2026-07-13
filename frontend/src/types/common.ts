import type { ElementType } from 'react';

// ─── Variant Types ────────────────────────────────────────────────────────────
export type ColorVariant  = 'primary' | 'success' | 'warning' | 'danger' | 'accent' | 'neutral';
export type SizeVariant   = 'sm' | 'md' | 'lg';
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ThemeMode     = 'light' | 'dark' | 'system';

// ─── Navigation ───────────────────────────────────────────────────────────────
export interface NavItem {
  path:      string;
  label:     string;
  icon:      ElementType;
  badge?:    string | number;
  section?:  string;
  children?: NavItem[];
}

export interface Breadcrumb {
  label: string;
  path?: string;
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
export interface StatCardData {
  title:       string;
  value:       string | number;
  change?:     number;
  changeLabel?: string;
  icon:        ElementType;
  variant?:    ColorVariant;
  suffix?:     string;
  prefix?:     string;
  description?: string;
}

// ─── Table ────────────────────────────────────────────────────────────────────
export interface TableColumn<T = Record<string, unknown>> {
  key:      keyof T | string;
  label:    string;
  sortable?: boolean;
  align?:   'left' | 'center' | 'right';
  render?:  (value: unknown, row: T) => React.ReactNode;
  width?:   string;
}

export interface PaginationState {
  page:     number;
  pageSize: number;
  total:    number;
}

// ─── Filter ───────────────────────────────────────────────────────────────────
export interface FilterOption {
  label: string;
  value: string;
}

export interface DateRange {
  from: Date | null;
  to:   Date | null;
}

// ─── Chart ────────────────────────────────────────────────────────────────────
export interface ChartConfig {
  title:     string;
  subtitle?: string;
  height?:   number;
}

// ─── API / Async ──────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  data:    T;
  status:  number;
  message: string;
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';
