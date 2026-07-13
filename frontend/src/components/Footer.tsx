import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-auto py-6 border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
      <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div className="mb-2 md:mb-0 font-medium">
          AI Powered Retail Analytics Dashboard &copy; 2026
        </div>
        <div className="flex items-center gap-4">
          <span>Version 1.0</span>
          <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700"></span>
          <span>RV College of Engineering</span>
        </div>
      </div>
    </footer>
  );
};
