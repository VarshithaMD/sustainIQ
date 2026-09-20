import React from 'react';
import { 
  X, 
  AlertTriangle, 
  ShieldCheck, 
  TreePine, 
  Droplets, 
  Wind, 
  Trash2, 
  MapPin, 
  Users, 
  TrendingUp, 
  CheckCircle2,
  Leaf,
  Recycle,
  ArrowUpRight
} from 'lucide-react';
import { WardData, CitizenReport } from '../types';
import { getScoreGrade } from '../calculations';

interface WardDetailModalProps {
  ward: WardData | null;
  onClose: () => void;
  reports: CitizenReport[];
  onOpenReportModal?: (wardId: string) => void;
}

export const WardDetailModal: React.FC<WardDetailModalProps> = ({
  ward,
  onClose,
  reports,
  onOpenReportModal,
}) => {
  if (!ward) return null;

  const grade = getScoreGrade(ward.si);
  const wardReports = reports.filter(r => r.wardId === ward.id);
  const activeReports = wardReports.filter(r => r.status !== 'Resolved');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/60 backdrop-blur-sm transition-opacity">
      <div 
        className="w-full max-w-2xl h-full bg-slate-900 border-l border-slate-800 flex flex-col shadow-2xl overflow-y-auto animate-in slide-in-from-right duration-300 text-slate-100"
        id="ward-detail-drawer"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur border-b border-slate-800 p-6 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Ward #{ward.wardNumber}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {ward.zone} Zone • {ward.constituency}
              </span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              {ward.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 flex-1">
          {/* Main SI Banner */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-900/90 border border-slate-700/60 shadow-inner flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-1">
                Dynamic Sustainability Index (SI)
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-extrabold tracking-tight text-white">
                  {ward.si.toFixed(1)}
                </span>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${grade.badgeBg}`}>
                  {grade.label}
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-2">
                Dispersion penalty: <span className="text-rose-400 font-medium">-(0.20 × {ward.sigma.toFixed(1)}σ) = -{(0.20 * ward.sigma).toFixed(1)} pts</span>
              </div>
            </div>

            <div className="text-right space-y-1 text-xs text-slate-400">
              <div className="flex items-center justify-end gap-1.5">
                <Users className="w-3.5 h-3.5 text-slate-500" />
                <span>{ward.population.toLocaleString()} residents</span>
              </div>
              <div className="flex items-center justify-end gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                <span>{ward.areaSqKm} sq. km</span>
              </div>
              <div className="text-emerald-400 font-medium mt-1">
                Density: {Math.round(ward.population / ward.areaSqKm).toLocaleString()} / km²
              </div>
            </div>
          </div>

          {/* Core Pillars Performance - Sleek Ward Performance Card as in reference image */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0b0f19] border border-slate-800 shadow-xl space-y-4">
            {/* Top Bar of the Card */}
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-slate-500">
                    #{ward.wardNumber}
                  </span>
                  <h3 className="text-xl font-bold tracking-tight text-white">
                    {ward.name}
                  </h3>
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-850 text-slate-400 border border-slate-750">
                    {ward.zone}
                  </span>
                </div>
                <div className="text-xs text-slate-400 font-medium mt-0.5">
                  Pop. {Math.round(ward.population / 1000)}k
                </div>
              </div>

              {/* Grade Badge & Arrow */}
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-sm shadow-sm">
                  {grade.label.split(' ')[0]}
                </span>
                <span className="text-teal-400 p-1">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* 4 Pillars Progress Bars: Water, Air, Waste, Green */}
            <div className="space-y-4 pt-1">
              {/* 1. Water */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-semibold text-slate-200">
                    <Droplets className="w-4 h-4 text-sky-400 fill-sky-400/20" />
                    <span>Water</span>
                  </span>
                  <span className="font-bold text-slate-100 font-mono text-sm">
                    {ward.currentScores.wq}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800/80 overflow-hidden">
                  <div 
                    className="h-full rounded-full bg-lime-400 transition-all duration-500" 
                    style={{ width: `${ward.currentScores.wq}%` }} 
                  />
                </div>
              </div>

              {/* 2. Air */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-semibold text-slate-200">
                    <Wind className="w-4 h-4 text-sky-400" />
                    <span>Air</span>
                  </span>
                  <span className="font-bold text-slate-100 font-mono text-sm">
                    {ward.currentScores.aq}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800/80 overflow-hidden">
                  <div 
                    className="h-full rounded-full bg-lime-400 transition-all duration-500" 
                    style={{ width: `${ward.currentScores.aq}%` }} 
                  />
                </div>
              </div>

              {/* 3. Waste */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-semibold text-slate-200">
                    <Recycle className="w-4 h-4 text-emerald-400" />
                    <span>Waste</span>
                  </span>
                  <span className="font-bold text-slate-100 font-mono text-sm">
                    {ward.currentScores.wm}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800/80 overflow-hidden">
                  <div 
                    className="h-full rounded-full bg-lime-400 transition-all duration-500" 
                    style={{ width: `${ward.currentScores.wm}%` }} 
                  />
                </div>
              </div>

              {/* 4. Green */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-semibold text-slate-200">
                    <Leaf className="w-4 h-4 text-lime-400 fill-lime-400/20" />
                    <span>Green</span>
                  </span>
                  <span className="font-bold text-slate-100 font-mono text-sm">
                    {ward.currentScores.te}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800/80 overflow-hidden">
                  <div 
                    className="h-full rounded-full bg-emerald-400 transition-all duration-500" 
                    style={{ width: `${ward.currentScores.te}%` }} 
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Key Stress Factors vs Ecological Assets */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/20">
              <div className="text-xs font-semibold text-rose-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Key Environmental Stressors
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {ward.keyIssues.map((issue, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0" />
                    <span>{issue}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
              <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                Ecological Assets & Reserves
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {ward.ecoAssets.map((asset, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                    <span>{asset}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Citizen Reports in this Ward */}
          <div className="border-t border-slate-800 pt-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <span>Citizen Reports ({wardReports.length})</span>
                {activeReports.length > 0 && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    {activeReports.length} Active Deductions
                  </span>
                )}
              </h3>
              {onOpenReportModal && (
                <button
                  onClick={() => onOpenReportModal(ward.id)}
                  className="text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:underline"
                >
                  + Report an Issue in {ward.name}
                </button>
              )}
            </div>

            {wardReports.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500 bg-slate-800/30 rounded-xl border border-slate-800">
                No active complaints filed for this ward. Waste management score operating at full baseline.
              </div>
            ) : (
              <div className="space-y-2.5">
                {wardReports.map(report => (
                  <div 
                    key={report.id}
                    className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/50 text-xs flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-200">{report.title}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        report.status === 'Resolved' 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {report.status}
                      </span>
                    </div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">{report.description}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800">
                      <span>{report.location}</span>
                      <span>{report.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-medium text-slate-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
