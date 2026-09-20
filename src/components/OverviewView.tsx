import React, { useState } from 'react';
import { Wind, Droplets, TreePine, Trash2, ArrowUpRight, ArrowDownRight, Filter, Sparkles, Activity, Leaf, Recycle } from 'lucide-react';
import { WardData } from '../types';
import { getScoreGrade } from '../calculations';

interface OverviewViewProps {
  wards: WardData[];
  citySI: number;
  citySigma: number;
  avgAQ: number;
  avgWQ: number;
  avgTE: number;
  avgWM: number;
  onSelectWard: (ward: WardData) => void;
  activeReportsCount: number;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  wards,
  citySI,
  citySigma,
  avgAQ,
  avgWQ,
  avgTE,
  avgWM,
  onSelectWard,
  activeReportsCount,
}) => {
  const [selectedZone, setSelectedZone] = useState<string>('All');

  const zones = ['All', 'Mahadevapura', 'South', 'East', 'Bommanahalli', 'West', 'North'];

  const filteredWards = selectedZone === 'All' 
    ? wards 
    : wards.filter(w => w.zone.toLowerCase().includes(selectedZone.toLowerCase()));

  const cityGrade = getScoreGrade(citySI);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner / City Composite Overview */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800/95 to-slate-900 border border-slate-800 p-6 md:p-8 shadow-xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-12 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Bengaluru Urban Telemetry • 15 Wards Monitored</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Citywide Sustainability Index
            </h1>
            <p className="text-slate-300 text-sm md:text-base leading-relaxed max-w-2xl">
              Composite ecological performance index combining ambient particulate metrics, lake water health, mature tree cover, and active solid waste compliance across Bengaluru urban wards.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row items-center justify-end gap-6 border-t lg:border-t-0 lg:border-l border-slate-800 pt-6 lg:pt-0 lg:pl-8">
            <div className="text-center sm:text-right">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Composite City SI
              </div>
              <div className="flex items-baseline justify-center sm:justify-end gap-2">
                <span className="text-5xl md:text-6xl font-black tracking-tight text-white">
                  {citySI.toFixed(1)}
                </span>
                <span className="text-sm text-slate-400 font-semibold">/ 100</span>
              </div>
              <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-medium">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cityGrade.badgeBg}`}>
                  {cityGrade.label}
                </span>
              </div>
            </div>

            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 text-xs space-y-2 w-full sm:w-auto">
              <div className="flex items-center justify-between gap-4 text-slate-400">
                <span>Inter-Pillar σ (Dispersion):</span>
                <span className="font-semibold text-slate-200">{citySigma.toFixed(1)}</span>
              </div>
              <div className="flex items-center justify-between gap-4 text-slate-400">
                <span>Standard Dev Penalty:</span>
                <span className="font-semibold text-rose-400">-(0.20 × σ) = -{(0.20 * citySigma).toFixed(1)}</span>
              </div>
              <div className="flex items-center justify-between gap-4 text-slate-400 border-t border-slate-800 pt-1.5">
                <span>Active Citizen Reports:</span>
                <span className="font-semibold text-amber-400">{activeReportsCount} unresolved</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Category Pillar Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Air Quality (AQ) */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all shadow-md group">
          <div className="flex items-center justify-between mb-3">
            <span className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20 group-hover:scale-105 transition-transform">
              <Wind className="w-5 h-5" />
            </span>
            <span className="text-xs font-semibold text-slate-400 px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700">
              Weight: 30%
            </span>
          </div>
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">Air Quality (AQ)</div>
          <div className="flex items-baseline justify-between mt-1 mb-2">
            <span className="text-3xl font-bold text-white">{avgAQ.toFixed(1)}</span>
            <span className="text-xs font-medium text-emerald-400 flex items-center">
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
              +1.4 pts
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            City avg PM2.5 at 54.8 µg/m³. Severe localized stress in ORR and Whitefield corridors.
          </p>
        </div>

        {/* Water Quality (WQ) */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all shadow-md group">
          <div className="flex items-center justify-between mb-3">
            <span className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 group-hover:scale-105 transition-transform">
              <Droplets className="w-5 h-5" />
            </span>
            <span className="text-xs font-semibold text-slate-400 px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700">
              Weight: 25%
            </span>
          </div>
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">Water Quality (WQ)</div>
          <div className="flex items-baseline justify-between mt-1 mb-2">
            <span className="text-3xl font-bold text-white">{avgWQ.toFixed(1)}</span>
            <span className="text-xs font-medium text-rose-400 flex items-center">
              <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
              -0.8 pts
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Varthur & Bellandur lakes facing untreated discharge. Sankey and Agara lakes performing well.
          </p>
        </div>

        {/* Tree Cover & Ecology (TE) */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all shadow-md group">
          <div className="flex items-center justify-between mb-3">
            <span className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-105 transition-transform">
              <TreePine className="w-5 h-5" />
            </span>
            <span className="text-xs font-semibold text-slate-400 px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700">
              Weight: 25%
            </span>
          </div>
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">Tree Cover (TE)</div>
          <div className="flex items-baseline justify-between mt-1 mb-2">
            <span className="text-3xl font-bold text-white">{avgTE.toFixed(1)}</span>
            <span className="text-xs font-medium text-emerald-400 flex items-center">
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
              +0.5 pts
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Southern wards (Jayanagar, Malleshwaram) boast &gt;40% canopy; Mahadevapura lags below 18%.
          </p>
        </div>

        {/* Waste Management (WM) */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all shadow-md group">
          <div className="flex items-center justify-between mb-3">
            <span className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:scale-105 transition-transform">
              <Trash2 className="w-5 h-5" />
            </span>
            <span className="text-xs font-semibold text-slate-400 px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700">
              Weight: 20%
            </span>
          </div>
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">Waste Mgmt (WM)</div>
          <div className="flex items-baseline justify-between mt-1 mb-2">
            <span className="text-3xl font-bold text-white">{avgWM.toFixed(1)}</span>
            <span className="text-xs font-medium text-amber-400 flex items-center">
              <Activity className="w-3.5 h-3.5 mr-0.5" />
              {activeReportsCount} active deductions
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Dynamically penalized by open dump blackspots and citizen complaint resolution velocity.
          </p>
        </div>
      </div>

      {/* Ward Heatmap Matrix */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Ward Sustainability Heatmap Matrix
            </h2>
            <p className="text-xs text-slate-400">
              Click any ward tile to open the complete deep-dive telemetry drawer
            </p>
          </div>

          {/* Zone Filter Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 max-w-full">
            <Filter className="w-3.5 h-3.5 text-slate-400 mr-1 shrink-0" />
            {zones.map(zone => (
              <button
                key={zone}
                onClick={() => setSelectedZone(zone)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all shrink-0 ${
                  selectedZone === zone
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {zone}
              </button>
            ))}
          </div>
        </div>

        {/* Heatmap Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredWards.map(ward => {
            const grade = getScoreGrade(ward.si);
            const rank = wards.findIndex(w => w.id === ward.id) + 1;

            return (
              <button
                key={ward.id}
                onClick={() => onSelectWard(ward)}
                className="group text-left p-4 sm:p-5 rounded-2xl bg-[#0c101a] border border-slate-800 hover:border-slate-700 hover:bg-[#0f1422] hover:shadow-xl transition-all relative overflow-hidden flex flex-col justify-between space-y-4"
              >
                {/* Header */}
                <div className="flex items-start justify-between w-full">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-500">
                        #{rank}
                      </span>
                      <h4 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-1">
                        {ward.name}
                      </h4>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-400 border border-slate-700/60">
                        {ward.zone}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 font-medium">
                      Pop. {Math.round(ward.population / 1000)}k
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-6 h-6 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-xs">
                      {grade.label.split(' ')[0]}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-teal-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </div>

                {/* 4 Pillars Progress Bars */}
                <div className="space-y-2.5 w-full pt-1">
                  {/* Water */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1.5 text-slate-300">
                        <Droplets className="w-3 h-3 text-sky-400 fill-sky-400/20" />
                        <span>Water</span>
                      </span>
                      <span className="font-bold text-slate-100 font-mono">
                        {ward.currentScores.wq}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-lime-400 transition-all duration-300"
                        style={{ width: `${ward.currentScores.wq}%` }}
                      />
                    </div>
                  </div>

                  {/* Air */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1.5 text-slate-300">
                        <Wind className="w-3 h-3 text-sky-400" />
                        <span>Air</span>
                      </span>
                      <span className="font-bold text-slate-100 font-mono">
                        {ward.currentScores.aq}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-lime-400 transition-all duration-300"
                        style={{ width: `${ward.currentScores.aq}%` }}
                      />
                    </div>
                  </div>

                  {/* Waste */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1.5 text-slate-300">
                        <Recycle className="w-3 h-3 text-emerald-400" />
                        <span>Waste</span>
                      </span>
                      <span className="font-bold text-slate-100 font-mono">
                        {ward.currentScores.wm}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-lime-400 transition-all duration-300"
                        style={{ width: `${ward.currentScores.wm}%` }}
                      />
                    </div>
                  </div>

                  {/* Green */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1.5 text-slate-300">
                        <Leaf className="w-3 h-3 text-lime-400 fill-lime-400/20" />
                        <span>Green</span>
                      </span>
                      <span className="font-bold text-slate-100 font-mono">
                        {ward.currentScores.te}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                        style={{ width: `${ward.currentScores.te}%` }}
                      />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
