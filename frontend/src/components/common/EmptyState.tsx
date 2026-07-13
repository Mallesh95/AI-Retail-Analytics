import React from 'react';
import { SearchX } from 'lucide-react';
import { useFilters } from '../../contexts/FilterContext';
import { Button } from '../ui/Button';

export const EmptyState: React.FC<{ message?: string }> = ({ 
  message = "No matching records found. Try changing the filters." 
}) => {
  const { resetFilters } = useFilters();

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center h-full w-full min-h-[200px]">
      <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full mb-4">
        <SearchX className="h-8 w-8 text-slate-400 dark:text-slate-500" />
      </div>
      <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">No Results</h3>
      <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mb-6 leading-relaxed">
        {message}
      </p>
      <Button variant="outline" size="sm" onClick={resetFilters}>
        Clear Filters
      </Button>
    </div>
  );
};
