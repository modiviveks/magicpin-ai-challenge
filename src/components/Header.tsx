import React from 'react';
import { Bot, ShieldCheck, Zap, Database, MessageSquare, Code2, BookOpen, RefreshCw } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  datasetCounts: { categories: number; merchants: number; customers: number; triggers: number };
  onWarmup: () => void;
  isWarmingUp: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  datasetCounts,
  onWarmup,
  isWarmingUp
}) => {
  const tabs = [
    { id: 'judge', label: 'Judge Simulator', icon: ShieldCheck, desc: 'Rubric & Replay Testing' },
    { id: 'chat', label: 'WhatsApp Sandbox', icon: MessageSquare, desc: 'Live Vera Multi-Turn' },
    { id: 'dataset', label: '4-Context Dataset', icon: Database, desc: 'Categories, Merchants, Triggers' },
    { id: 'api', label: 'Endpoints & Curl', icon: Code2, desc: '5 Challenge Routes' },
    { id: 'brief', label: 'Challenge Brief', icon: BookOpen, desc: 'Specs & Scoring Logic' }
  ];

  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-white tracking-tight">magicpin Vera</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 font-medium">
                  AI Challenge v2.0
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Port 3000
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Merchant AI Assistant & Automated Judge Evaluation Platform
              </p>
            </div>
          </div>

          <button
            onClick={onWarmup}
            disabled={isWarmingUp}
            className="md:hidden flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded-lg border border-slate-700 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isWarmingUp ? 'animate-spin' : ''}`} />
            Warmup
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap ${
                  isActive
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}

          <button
            onClick={onWarmup}
            disabled={isWarmingUp}
            title="Reload & synchronize 4-context databases"
            className="hidden md:flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-lg border border-slate-700 transition ml-2 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-rose-400 ${isWarmingUp ? 'animate-spin' : ''}`} />
            <span>Sync ({datasetCounts.categories}C / {datasetCounts.merchants}M / {datasetCounts.triggers}T)</span>
          </button>
        </div>
      </div>
    </header>
  );
};
