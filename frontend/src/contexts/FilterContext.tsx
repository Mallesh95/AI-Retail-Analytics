import React, { createContext, useContext, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface FilterState {
  search?: string;
  start_date?: string;
  end_date?: string;
  region?: string;
  state?: string;
  city?: string;
  category?: string;
  subcategory?: string;
  status?: string;
}

interface FilterContextType {
  filters: FilterState;
  updateFilter: (key: keyof FilterState, value: string | undefined) => void;
  resetFilters: () => void;
  applyDrillDown: (newFilters: Partial<FilterState>) => void;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Initialize filters from URL
  const filters = useMemo(() => {
    const f: FilterState = {};
    const keys: (keyof FilterState)[] = ['search', 'start_date', 'end_date', 'region', 'state', 'city', 'category', 'subcategory', 'status'];
    keys.forEach(k => {
      const val = searchParams.get(k);
      if (val) f[k] = val;
    });
    return f;
  }, [searchParams]);

  const updateFilter = (key: keyof FilterState, value: string | undefined) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    
    // Cascading logic resets
    if (key === 'region') {
      newParams.delete('state');
      newParams.delete('city');
    }
    if (key === 'state') {
      newParams.delete('city');
    }
    if (key === 'category') {
      newParams.delete('subcategory');
    }
    
    setSearchParams(newParams, { replace: true });
  };

  const applyDrillDown = (newFilters: Partial<FilterState>) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) {
        newParams.set(key, value);
      } else {
        newParams.delete(key);
      }
    });
    setSearchParams(newParams, { replace: true });
  };

  const resetFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  return (
    <FilterContext.Provider value={{ filters, updateFilter, resetFilters, applyDrillDown }}>
      {children}
    </FilterContext.Provider>
  );
};

export const useFilters = () => {
  const context = useContext(FilterContext);
  if (context === undefined) {
    throw new Error('useFilters must be used within a FilterProvider');
  }
  return context;
};
