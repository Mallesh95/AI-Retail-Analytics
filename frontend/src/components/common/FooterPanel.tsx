import React from 'react';
import { cn } from '../../utils/cn';
import { TrendingUp } from 'lucide-react';

interface FooterPanelProps {
  className?: string;
}

export const FooterPanel: React.FC<FooterPanelProps> = ({ className }) => (
  <footer
    className={cn(
      'border-t border-slate-200/60 dark:border-slate-800/70',
      'bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm',
      'px-6 py-3 text-center',
      className,
    )}
  >
    <div className="flex flex-col sm:flex-row items-center justify-between gap-2 max-w-screen-2xl mx-auto">
      <div className="flex items-center gap-2 text-xxs text-slate-400 dark:text-slate-500 font-medium">
        <div className="h-5 w-5 rounded-md bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
          <TrendingUp className="h-3 w-3 text-white" />
        </div>
        <span className="tracking-wide uppercase">RetailAnalytics AI</span>
        <span className="text-slate-300 dark:text-slate-700">·</span>
        <span>RVCE Final Year Project</span>
      </div>
      <p className="text-xxs text-slate-400 dark:text-slate-600">
        v2.0.0-beta &middot; Built with React, TypeScript &amp; Tailwind CSS
      </p>
    </div>
  </footer>
);
