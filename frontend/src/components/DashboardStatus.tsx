import React from 'react';
import { Server, Database, Brain, Clock, Activity } from 'lucide-react';
import { useSystemStatus } from '../services/queries';
import { formatDistanceToNow } from 'date-fns';

export const DashboardStatus: React.FC = () => {
  const { data, isLoading } = useSystemStatus();

  if (isLoading || !data) return null;

  const { backend_status, dataset_status, ml_status, last_updated } = data;

  return (
    <div className="flex flex-wrap items-center gap-4 py-3 px-5 mb-6 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs">
      <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
        <Activity className="h-4 w-4 text-primary-500" />
        <span className="font-semibold text-slate-800 dark:text-slate-200">System Status:</span>
      </div>
      
      <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 border-l border-slate-300 dark:border-slate-700 pl-4">
        <Server className="h-3.5 w-3.5 text-success-500" />
        <span>Backend: <span className="font-medium text-success-600 dark:text-success-400">{backend_status}</span></span>
      </div>

      <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 border-l border-slate-300 dark:border-slate-700 pl-4">
        <Database className="h-3.5 w-3.5 text-accent-500" />
        <span>Dataset: <span className="font-medium text-slate-700 dark:text-slate-300">{dataset_status}</span></span>
      </div>

      <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 border-l border-slate-300 dark:border-slate-700 pl-4">
        <Brain className="h-3.5 w-3.5 text-warning-500" />
        <span>ML: <span className="font-medium text-slate-700 dark:text-slate-300">{ml_status}</span></span>
      </div>

      <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 border-l border-slate-300 dark:border-slate-700 pl-4 ml-auto">
        <Clock className="h-3.5 w-3.5" />
        <span>Updated: {formatDistanceToNow(new Date(last_updated), { addSuffix: true })}</span>
      </div>
    </div>
  );
};
