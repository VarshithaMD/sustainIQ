import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart3, 
  Layers, 
  HeartPulse, 
  Compass, 
  MessageSquareWarning, 
  Sliders, 
  TrendingUp, 
  Lightbulb, 
  Bell, 
  Search, 
  MapPin, 
  RefreshCw, 
  ExternalLink,
  ShieldAlert,
  ChevronRight,
  Sparkles,
  Bot,
  Clock
} from 'lucide-react';

import { TabType, WardData, CitizenReport, ReportStatus, CivicAlert } from './types';
import { INITIAL_WARDS, INITIAL_CITIZEN_REPORTS, CIVIC_ALERTS } from './data';
import { calculateSI, getWardReportDeduction } from './calculations';

import { OverviewView } from './components/OverviewView';
import { WardAnalyticsView } from './components/WardAnalyticsView';
import { HealthRiskView } from './components/HealthRiskView';
import { SmartCommuteView } from './components/SmartCommuteView';
import { CitizenReportsView } from './components/CitizenReportsView';
import { ScenarioSandboxView } from './components/ScenarioSandboxView';
import { Outlook2030View } from './components/Outlook2030View';
import { RecommendationsView } from './components/RecommendationsView';
import { WardDetailModal } from './components/WardDetailModal';
import { AlertCenterDrawer } from './components/AlertCenterDrawer';
import { TermsAssistantDrawer } from './components/TermsAssistantDrawer';

const LOCAL_STORAGE_KEY = 'sustainiq_bengaluru_reports';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [selectedWard, setSelectedWard] = useState<WardData | null>(null);
  const [isAlertDrawerOpen, setIsAlertDrawerOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [reportWardFilter, setReportWardFilter] = useState<string>('All');

  // Citizen Reports with localStorage persistence
  const [citizenReports, setCitizenReports] = useState<CitizenReport[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load reports from localStorage', e);
    }
    return INITIAL_CITIZEN_REPORTS;
  });

  // Save to localStorage when citizenReports change
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(citizenReports));
    } catch (e) {
      console.error('Failed to save reports to localStorage', e);
    }
  }, [citizenReports]);

  // Compute live ward scores with dynamic citizen report deductions
  const liveWards: WardData[] = useMemo(() => {
    return INITIAL_WARDS.map(w => {
      const deduction = getWardReportDeduction(w.id, citizenReports);
      const liveWM = Math.max(10, Math.min(100, Math.round((w.baseScores.wm - deduction) * 10) / 10));

      const currentScores = {
        aq: w.baseScores.aq,
        wq: w.baseScores.wq,
        te: w.baseScores.te,
        wm: liveWM,
      };

      const { si, sigma } = calculateSI(currentScores);

      return {
        ...w,
        currentScores,
        sigma,
        si,
      };
    });
  }, [citizenReports]);

  // Compute Citywide aggregate indicators
  const cityAggregates = useMemo(() => {
    const totalWards = liveWards.length;
    const avgAQ = liveWards.reduce((sum, w) => sum + w.currentScores.aq, 0) / totalWards;
    const avgWQ = liveWards.reduce((sum, w) => sum + w.currentScores.wq, 0) / totalWards;
    const avgTE = liveWards.reduce((sum, w) => sum + w.currentScores.te, 0) / totalWards;
    const avgWM = liveWards.reduce((sum, w) => sum + w.currentScores.wm, 0) / totalWards;

    const cityScores = {
      aq: Math.round(avgAQ * 10) / 10,
      wq: Math.round(avgWQ * 10) / 10,
      te: Math.round(avgTE * 10) / 10,
      wm: Math.round(avgWM * 10) / 10,
    };

    const { si, sigma } = calculateSI(cityScores);

    return {
      citySI: si,
      citySigma: sigma,
      avgAQ: cityScores.aq,
      avgWQ: cityScores.wq,
      avgTE: cityScores.te,
      avgWM: cityScores.wm,
    };
  }, [liveWards]);

  // Update selectedWard reference if liveWards update
  useEffect(() => {
    if (selectedWard) {
      const updated = liveWards.find(w => w.id === selectedWard.id);
      if (updated) setSelectedWard(updated);
    }
  }, [liveWards]);

  // Handler for adding citizen report
  const handleAddReport = (newReportData: Omit<CitizenReport, 'id' | 'timestamp'>) => {
    const newReport: CitizenReport = {
      ...newReportData,
      id: `rep-${Date.now()}`,
      timestamp: 'Just now',
    };
    setCitizenReports(prev => [newReport, ...prev]);
  };

  // Handler for changing citizen report status
  const handleUpdateReportStatus = (id: string, newStatus: ReportStatus, resolutionNote?: string) => {
    setCitizenReports(prev =>
      prev.map(r => {
        if (r.id === id) {
          return {
            ...r,
            status: newStatus,
            resolvedNotes: resolutionNote || r.resolvedNotes,
          };
        }
        return r;
      })
    );
  };

  // Reset to default seeded reports
  const handleResetDemoData = () => {
    setCitizenReports(INITIAL_CITIZEN_REPORTS);
  };

  const handleOpenReportModalFromWard = (wardId: string) => {
    setSelectedWard(null);
    setReportWardFilter(wardId);
    setActiveTab('citizen-reports');
  };

  const handleSelectWardByName = (wardQuery: string) => {
    const found = liveWards.find(w => 
      w.name.toLowerCase().includes(wardQuery.toLowerCase()) || 
      wardQuery.toLowerCase().includes(w.name.toLowerCase())
    );
    if (found) {
      setSelectedWard(found);
    }
  };

  const activeReportsCount = citizenReports.filter(r => r.status !== 'Resolved').length;

  const navTabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'ward-analytics', label: 'Ward Analytics', icon: <Layers className="w-4 h-4" /> },
    { id: 'health-risk', label: 'Health Risk', icon: <HeartPulse className="w-4 h-4" /> },
    { id: 'smart-commute', label: 'Smart Commute', icon: <Compass className="w-4 h-4" /> },
    { id: 'citizen-reports', label: 'Citizen Reports', icon: <MessageSquareWarning className="w-4 h-4" /> },
    { id: 'scenario-sandbox', label: 'Scenario Sandbox', icon: <Sliders className="w-4 h-4" /> },
    { id: '2030-outlook', label: 'Time-Lapse (2030)', icon: <Clock className="w-4 h-4" /> },
    { id: 'recommendations', label: 'Recommendations', icon: <Lightbulb className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Sticky Header & Navigation Bar */}
      <div className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-lg">
        {/* Top Header */}
        <header className="border-b border-slate-800/60 px-4 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo & Platform Name */}
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-md flex items-center justify-center">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <span className="text-emerald-400 font-black text-lg tracking-tighter">S</span>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold tracking-tight text-white text-base">SustainIQ</span>
                  <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Bengaluru
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 hidden sm:block">
                  Urban Sustainability Intelligence Platform
                </p>
              </div>
            </div>
          </div>

          {/* Right Section: City SI Pill, Alert Bell, Ward Quick-Jump */}
          <div className="flex items-center gap-3">
            {/* Live City Composite SI Badge */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
              <span className="text-slate-400 font-medium">City SI:</span>
              <span className="font-bold text-white text-sm">{cityAggregates.citySI.toFixed(1)}</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>

            {/* Ward Quick Selector */}
            <div className="relative hidden md:block">
              <select
                onChange={e => {
                  const w = liveWards.find(item => item.id === e.target.value);
                  if (w) setSelectedWard(w);
                }}
                value={selectedWard?.id || ''}
                className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 pr-8 cursor-pointer"
              >
                <option value="" disabled>Jump to Ward...</option>
                {liveWards.map(w => (
                  <option key={w.id} value={w.id}>
                    #{w.wardNumber} {w.name} (SI: {w.si.toFixed(1)})
                  </option>
                ))}
              </select>
            </div>

            {/* Terms & Sustainability Intelligence Assistant Button */}
            <button
              onClick={() => setIsAssistantOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-emerald-300 transition-colors text-xs font-semibold"
              aria-label="Ask Sustainability Terms Assistant"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Ask Terms Assistant</span>
            </button>

            {/* Alert Center Trigger with Pulsing Notification Badge */}
            <button
              onClick={() => setIsAlertDrawerOpen(true)}
              className="relative p-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors"
              aria-label="Open Municipal Alert Center"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-[10px] font-bold text-white rounded-full flex items-center justify-center animate-pulse">
                {CIVIC_ALERTS.length}
              </span>
            </button>
          </div>
        </header>

        {/* Navigation Tabs Bar */}
        <nav className="px-4 lg:px-8 py-2 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-1.5 min-w-max">
            {navTabs.map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.id === 'citizen-reports' && activeReportsCount > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
                      {activeReportsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Main Content View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'overview' && (
          <OverviewView
            wards={liveWards}
            citySI={cityAggregates.citySI}
            citySigma={cityAggregates.citySigma}
            avgAQ={cityAggregates.avgAQ}
            avgWQ={cityAggregates.avgWQ}
            avgTE={cityAggregates.avgTE}
            avgWM={cityAggregates.avgWM}
            onSelectWard={setSelectedWard}
            activeReportsCount={activeReportsCount}
          />
        )}

        {activeTab === 'ward-analytics' && (
          <WardAnalyticsView
            wards={liveWards}
            onSelectWard={setSelectedWard}
          />
        )}

        {activeTab === 'health-risk' && (
          <HealthRiskView
            wards={liveWards}
            onSelectWard={setSelectedWard}
          />
        )}

        {activeTab === 'smart-commute' && (
          <SmartCommuteView />
        )}

        {activeTab === 'citizen-reports' && (
          <CitizenReportsView
            reports={citizenReports}
            wards={liveWards}
            onAddReport={handleAddReport}
            onUpdateReportStatus={handleUpdateReportStatus}
            onResetDemoData={handleResetDemoData}
            initialWardFilter={reportWardFilter}
          />
        )}

        {activeTab === 'scenario-sandbox' && (
          <ScenarioSandboxView
            cityAvgScores={{
              aq: cityAggregates.avgAQ,
              wq: cityAggregates.avgWQ,
              te: cityAggregates.avgTE,
              wm: cityAggregates.avgWM,
            }}
          />
        )}

        {activeTab === '2030-outlook' && (
          <Outlook2030View />
        )}

        {activeTab === 'recommendations' && (
          <RecommendationsView />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950/80 px-6 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>SustainIQ Urban Sustainability Intelligence Platform • Bengaluru City</span>
          <span className="flex items-center gap-2">
            <span>CPCB & KSPCB Telemetry Sync</span>
            <span>•</span>
            <span className="text-emerald-400">λ = 0.20 Dispersion Regularization</span>
          </span>
        </div>
      </footer>

      {/* Ward Detail Modal Drawer */}
      <WardDetailModal
        ward={selectedWard}
        onClose={() => setSelectedWard(null)}
        reports={citizenReports}
        onOpenReportModal={handleOpenReportModalFromWard}
      />

      {/* Municipal Sensor Alert Center Drawer */}
      <AlertCenterDrawer
        isOpen={isAlertDrawerOpen}
        onClose={() => setIsAlertDrawerOpen(false)}
        alerts={CIVIC_ALERTS}
        onSelectWardByName={handleSelectWardByName}
      />

      {/* Sustainability & Civic Terms Assistant Drawer */}
      <TermsAssistantDrawer
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
      />

      {/* Floating SustainIQ Terms Assistant Trigger */}
      <button
        onClick={() => setIsAssistantOpen(true)}
        className="fixed bottom-6 right-6 z-30 flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs shadow-xl shadow-emerald-950/60 border border-emerald-400/30 hover:scale-105 active:scale-95 transition-all group"
        aria-label="Open Sustainability Terms Assistant"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-200"></span>
        </span>
        <Sparkles className="w-4 h-4 text-emerald-200 group-hover:rotate-12 transition-transform" />
        <span>Ask Terms Assistant</span>
      </button>
    </div>
  );
}
