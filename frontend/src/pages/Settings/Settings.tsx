import React, { useState } from 'react';
import { PageHeader }   from '../../components/common/PageHeader';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../../components/ui/Card';
import { Button }       from '../../components/ui/Button';
import { Badge }        from '../../components/ui/Badge';
import { useTheme }     from '../../context/ThemeContext';
import {
  Database, Cpu, RefreshCw,
  Terminal, Sun, Moon, Monitor, Palette, Bell, Shield,
  User, HardDrive, Download,
} from 'lucide-react';

export const Settings: React.FC = () => {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [isRetraining, setIsRetraining] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [logs, setLogs] = useState<string[]>([
    '[System] Initialised on port 8000',
    '[System] Database connection established with retail_dataset.csv',
    '[Model]  AI models verified: linear_regression_sales.joblib loaded',
  ]);

  const addLog = (msg: string) => {
    setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleRetrain = () => {
    setIsRetraining(true);
    addLog('[Model]  Starting model retraining sequence…');
    setTimeout(() => {
      setIsRetraining(false);
      addLog('[Model]  Linear Regression retrained: R² = 0.895');
      addLog('[Model]  K-Means clustering retrained: Silhouette = 0.612');
      addLog('[IO]     Binaries serialized → /models/trained/');
    }, 1500);
  };

  const handleGenerateData = () => {
    setIsGenerating(true);
    addLog('[Data]   Generating realistic Indian Retail dataset (10,000+ orders)…');
    setTimeout(() => {
      setIsGenerating(false);
      addLog('[Data]   10,240 orders compiled → dataset/processed/retail_dataset.csv');
      addLog('[Data]   Validation passed: 0 missing values detected');
    }, 1500);
  };

  const themeOptions: { value: 'light' | 'dark' | 'system'; icon: React.ElementType; label: string }[] = [
    { value: 'light',  icon: Sun,     label: 'Light'  },
    { value: 'dark',   icon: Moon,    label: 'Dark'   },
    { value: 'system', icon: Monitor, label: 'System' },
  ];

  return (
    <div className="page-container">
      <PageHeader
        title="Settings"
        subtitle="Configure theme, data sources, ML pipelines, and system preferences"
        actions={
          <Button size="sm" iconLeft={<Download className="h-3.5 w-3.5" />}>
            Export Config
          </Button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* ── Column 1: Theme & Profile ────────────── */}
        <div className="flex flex-col gap-6">

          {/* Theme settings */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Palette className="h-4.5 w-4.5 text-accent-500" />
                <CardTitle>Appearance</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose your preferred colour scheme. System option follows your OS preference.
              </p>
              <div className="grid grid-cols-3 gap-2">
                {themeOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setTheme(opt.value)}
                    className={`flex flex-col items-center gap-2 px-3 py-3 rounded-xl border text-xs font-medium transition-all duration-200 ${
                      theme === opt.value
                        ? 'border-primary-400 bg-primary-50 text-primary-700 dark:border-primary-500 dark:bg-primary-900/30 dark:text-primary-300 ring-2 ring-primary-500/30'
                        : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <opt.icon className="h-4 w-4" />
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
              <div className="text-xxs text-slate-400 dark:text-slate-500">
                Current resolved theme: <Badge variant={resolvedTheme === 'dark' ? 'accent' : 'primary'} dot>{resolvedTheme}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Profile stub */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <User className="h-4.5 w-4.5 text-primary-500" />
                <CardTitle>Profile</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-lg font-bold shadow-primary-glow/20 shadow-sm">
                  RA
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-white">Admin User</p>
                  <p className="text-xxs text-slate-400 dark:text-slate-500">admin@retailai.rvce.edu</p>
                  <Badge variant="success" dot className="mt-1">Active</Badge>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="ghost" size="sm">Edit Profile</Button>
            </CardFooter>
          </Card>

          {/* Notifications stub */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bell className="h-4.5 w-4.5 text-warning-500" />
                <CardTitle>Notifications</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: 'Email Alerts',       on: true  },
                { label: 'Push Notifications', on: false },
                { label: 'Weekly Digest',      on: true  },
              ].map((n) => (
                <div key={n.label} className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-300 font-medium">{n.label}</span>
                  <div className={`w-9 h-5 rounded-full relative cursor-pointer transition-colors duration-200 ${n.on ? 'bg-primary-500' : 'bg-slate-300 dark:bg-slate-700'}`}>
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${n.on ? 'translate-x-4' : 'translate-x-0.5'}`} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* ── Column 2: Data & ML ──────────────────── */}
        <div className="flex flex-col gap-6">

          {/* Dataset admin */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Database className="h-4.5 w-4.5 text-success-500" />
                <CardTitle>Dataset Administration</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Generate mock dataset using realistic Indian state, region, brand, and customer distributions (10,000+ clean transactional rows).
              </p>
              <div className="grid grid-cols-2 gap-3 text-center">
                {[
                  { label: 'Records',    value: '10,240' },
                  { label: 'Features',   value: '28'     },
                  { label: 'File Size',  value: '4.2 MB' },
                  { label: 'Last Gen',   value: 'Today'  },
                ].map((s) => (
                  <div key={s.label} className="bg-slate-50/80 dark:bg-slate-800/50 rounded-xl px-3 py-2.5">
                    <p className="text-xxs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{s.label}</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{s.value}</p>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="secondary" size="sm" loading={isGenerating} onClick={handleGenerateData} iconLeft={<RefreshCw className="h-3.5 w-3.5" />}>
                Re-generate Dataset
              </Button>
            </CardFooter>
          </Card>

          {/* ML pipeline */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Cpu className="h-4.5 w-4.5 text-accent-500" />
                <CardTitle>AI/ML Pipeline Controller</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Trigger full-scale training sweeps for Linear Regression (sales forecasting) and K-Means (RFM customer segmentation).
              </p>
              <div className="grid grid-cols-2 gap-3 text-center">
                {[
                  { label: 'Algorithm',  value: 'XGBoost'  },
                  { label: 'R² Score',   value: '0.924'    },
                  { label: 'Clusters',   value: '4 (RFM)'  },
                  { label: 'Retrained',  value: '2d ago'   },
                ].map((s) => (
                  <div key={s.label} className="bg-slate-50/80 dark:bg-slate-800/50 rounded-xl px-3 py-2.5">
                    <p className="text-xxs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{s.label}</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{s.value}</p>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter>
              <Button size="sm" loading={isRetraining} onClick={handleRetrain} iconLeft={<RefreshCw className="h-3.5 w-3.5" />}>
                Execute Model Retraining
              </Button>
            </CardFooter>
          </Card>

          {/* Data source config */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <HardDrive className="h-4.5 w-4.5 text-primary-500" />
                <CardTitle>Data Source Configuration</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between px-3 py-2.5 bg-slate-50/80 dark:bg-slate-800/50 rounded-xl">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">CSV File</span>
                <Badge variant="success" dot>Connected</Badge>
              </div>
              <div className="flex items-center justify-between px-3 py-2.5 bg-slate-50/80 dark:bg-slate-800/50 rounded-xl">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">REST API</span>
                <Badge variant="neutral" dot>Phase 3</Badge>
              </div>
              <div className="flex items-center justify-between px-3 py-2.5 bg-slate-50/80 dark:bg-slate-800/50 rounded-xl">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Database</span>
                <Badge variant="neutral" dot>Phase 4</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Column 3: System Logs ────────────────── */}
        <div className="flex flex-col gap-6">
          <Card className="flex flex-col h-full min-h-[520px]">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Terminal className="h-4.5 w-4.5 text-success-500" />
                <CardTitle>Live System Logs</CardTitle>
              </div>
              <Badge variant="success" dot>Live</Badge>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto bg-slate-950 text-emerald-400 font-mono text-xxs p-4 rounded-xl max-h-[500px] space-y-1">
              {logs.map((log, index) => (
                <div key={index} className="leading-relaxed whitespace-pre-wrap opacity-90 hover:opacity-100 transition-opacity">
                  <span className="text-slate-600 mr-2">$</span>{log}
                </div>
              ))}
              <div className="animate-pulse-soft text-emerald-600 mt-2">▌</div>
            </CardContent>
          </Card>

          {/* Security stub */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Shield className="h-4.5 w-4.5 text-danger-500" />
                <CardTitle>Security</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { label: '2FA Authentication', status: 'Disabled'  },
                  { label: 'Session Timeout',    status: '30 minutes' },
                  { label: 'API Keys',           status: '2 active'   },
                ].map((s) => (
                  <div key={s.label} className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400">{s.label}</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">{s.status}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
