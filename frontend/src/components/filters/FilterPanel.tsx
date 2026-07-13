import React, { useState, useEffect } from 'react';
import { cn } from '../../utils/cn';
import { Card } from '../ui/Card';
import { Filter, RotateCcw, ChevronDown, ChevronUp, Search, Calendar, MapPin, Tag, Activity } from 'lucide-react';
import { useFilters } from '../../contexts/FilterContext';
import { useFilterOptions } from '../../services/queries';

interface SelectOption {
  label: string;
  value: string;
}

interface FilterPanelProps {
  className?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
  meta?: { filtered_records: number; total_records: number };
}

const FilterSelect: React.FC<{
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: SelectOption[];
  icon?: React.ElementType;
  disabled?: boolean;
}> = ({ label, value, onChange, options, icon: Icon, disabled }) => (
  <div className="flex flex-col gap-1.5">
    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
      {Icon && <Icon className="h-3 w-3" />}
      {label}
    </label>
    <select
      className={cn(
        'input-base text-sm appearance-none',
        'bg-slate-50/80 dark:bg-slate-900/60 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
      )}
      value={value}
      onChange={onChange}
      disabled={disabled}
    >
      <option value="">All</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);

export const FilterPanel: React.FC<FilterPanelProps> = ({
  className,
  collapsible = false,
  defaultOpen = true,
  meta,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const { filters, updateFilter, resetFilters } = useFilters();
  const { data: optionsData } = useFilterOptions();

  // Parse hierarchy
  const regionsObj = optionsData?.regions || {};
  const categoriesObj = optionsData?.categories || {};
  const statusesList = optionsData?.statuses || [];

  const regionOpts = Object.keys(regionsObj).map(k => ({ label: k, value: k }));
  
  let stateOpts: SelectOption[] = [];
  if (filters.region && regionsObj[filters.region]) {
    stateOpts = Object.keys(regionsObj[filters.region]).map(k => ({ label: k, value: k }));
  } else {
    // Collect all states
    const allStates = new Set<string>();
    Object.values(regionsObj).forEach((st: any) => Object.keys(st).forEach(k => allStates.add(k)));
    stateOpts = Array.from(allStates).sort().map(k => ({ label: k, value: k }));
  }

  let cityOpts: SelectOption[] = [];
  if (filters.region && filters.state && regionsObj[filters.region]?.[filters.state as string]) {
    cityOpts = regionsObj[filters.region][filters.state as string].map((k: string) => ({ label: k, value: k }));
  } else if (filters.state) {
     const allCities = new Set<string>();
     Object.values(regionsObj).forEach((st: any) => {
         if(st[filters.state as string]) st[filters.state as string].forEach((c:string) => allCities.add(c));
     });
     cityOpts = Array.from(allCities).sort().map(k => ({ label: k, value: k }));
  } else if (filters.region && regionsObj[filters.region]) {
     const allCities = new Set<string>();
     Object.values(regionsObj[filters.region]).forEach((cities: any) => cities.forEach((c:string) => allCities.add(c)));
     cityOpts = Array.from(allCities).sort().map(k => ({ label: k, value: k }));
  } else {
     const allCities = new Set<string>();
     Object.values(regionsObj).forEach((st: any) => {
         Object.values(st).forEach((cities: any) => cities.forEach((c:string) => allCities.add(c)));
     });
     cityOpts = Array.from(allCities).sort().map(k => ({ label: k, value: k }));
  }

  const catOpts = Object.keys(categoriesObj).map(k => ({ label: k, value: k }));
  
  let subCatOpts: SelectOption[] = [];
  if (filters.category && categoriesObj[filters.category]) {
    subCatOpts = categoriesObj[filters.category].map((k: string) => ({ label: k, value: k }));
  } else {
     const allSubCats = new Set<string>();
     Object.values(categoriesObj).forEach((scs: any) => scs.forEach((c:string) => allSubCats.add(c)));
     subCatOpts = Array.from(allSubCats).sort().map(k => ({ label: k, value: k }));
  }

  const statusOpts = statusesList.map((k: string) => ({ label: k, value: k }));

  const [localSearch, setLocalSearch] = useState(filters.search || '');

  useEffect(() => {
    setLocalSearch(filters.search || '');
  }, [filters.search]);

  const handleSearchBlur = () => {
    if (localSearch !== (filters.search || '')) {
      updateFilter('search', localSearch);
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearchBlur();
  };

  return (
    <Card className={className} padding="none">
      <div
        className={cn(
          'flex items-center justify-between px-5 py-3.5',
          'border-b border-slate-200/60 dark:border-slate-800/70',
          collapsible && 'cursor-pointer select-none',
        )}
        onClick={() => collapsible && setIsOpen((v) => !v)}
      >
        <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-semibold text-sm">
          <Filter className="h-4 w-4 text-primary-500" />
          <span>Filters</span>
          {meta && (
            <span className="ml-2 text-xs font-normal text-slate-500 dark:text-slate-400">
              Showing <strong className="text-slate-700 dark:text-slate-300">{meta.filtered_records?.toLocaleString()}</strong> Orders
              Filtered from {meta.total_records?.toLocaleString()} Records
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={(e) => { e.stopPropagation(); resetFilters(); }}
            className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-primary-500 dark:text-slate-500 dark:hover:text-primary-400 transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Reset All
          </button>
          {collapsible && (
            <span className="text-slate-400 dark:text-slate-600">
              {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </span>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-down">
          {/* Search */}
          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <Search className="h-3 w-3" />
              Search
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search name, ID..."
                className="input-base pl-8 text-sm w-full"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                onBlur={handleSearchBlur}
                onKeyDown={handleSearchKeyDown}
              />
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <Calendar className="h-3 w-3" />
              Start Date
            </label>
            <input 
                type="date" 
                className="input-base text-sm w-full" 
                value={filters.start_date || ''} 
                onChange={e => updateFilter('start_date', e.target.value)} 
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <Calendar className="h-3 w-3" />
              End Date
            </label>
            <input 
                type="date" 
                className="input-base text-sm w-full" 
                value={filters.end_date || ''} 
                onChange={e => updateFilter('end_date', e.target.value)} 
            />
          </div>

          <FilterSelect label="Status" value={filters.status || ''} onChange={e => updateFilter('status', e.target.value)} options={statusOpts} icon={Activity} />
          
          <FilterSelect label="Region" value={filters.region || ''} onChange={e => updateFilter('region', e.target.value)} options={regionOpts} icon={MapPin} />
          <FilterSelect label="State" value={filters.state || ''} onChange={e => updateFilter('state', e.target.value)} options={stateOpts} disabled={!filters.region && stateOpts.length===0} />
          <FilterSelect label="City" value={filters.city || ''} onChange={e => updateFilter('city', e.target.value)} options={cityOpts} disabled={!filters.state && cityOpts.length===0} />
          
          <FilterSelect label="Category" value={filters.category || ''} onChange={e => updateFilter('category', e.target.value)} options={catOpts} icon={Tag} />
          <FilterSelect label="SubCategory" value={filters.subcategory || ''} onChange={e => updateFilter('subcategory', e.target.value)} options={subCatOpts} disabled={!filters.category && subCatOpts.length===0} />
        </div>
      )}
    </Card>
  );
};
