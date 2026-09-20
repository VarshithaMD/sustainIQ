import React, { useState } from 'react';
import { Sliders, RefreshCw, Zap, TrendingUp, DollarSign, Wind, TreePine, Droplets, Trash2, CheckCircle, ShieldAlert, Sparkles } from 'lucide-react';
import { PolicySandboxState, WardScores } from '../types';
import { computeScenarioImpact } from '../calculations';

interface ScenarioSandboxViewProps {
  cityAvgScores: WardScores;
}

const DEFAULT_SANDBOX: PolicySandboxState = {
  dieselRestrictionPct: 0,
  treeCanopyAddedMillions: 0,
  decentralizedWasteCompostingPct: 35,
  lakeSTPUpgradePct: 45,
  transitElectrificationPct: 20,
};

export const ScenarioSandboxView: React.FC<ScenarioSandboxViewProps> = ({
  cityAvgScores,
}) => {
  const [sandbox, setSandbox] = useState<PolicySandboxState>(DEFAULT_SANDBOX);

  const impact = computeScenarioImpact(cityAvgScores, sandbox);
  const deltaSI = Math.round((impact.projectedSI - impact.baseSI) * 10) / 10;

  // Preset policies
  const applyPreset = (preset: 'clean_air' | 'lake_revival' | 'climate_neutral' | 'reset') => {
    switch (preset) {
      case 'clean_air':
        setSandbox({
          dieselRestrictionPct: 60,
          treeCanopyAddedMillions: 2.0,
          decentralizedWasteCompostingPct: 40,
          lakeSTPUpgradePct: 50,
          transitElectrificationPct: 80,
        });
        break;
      case 'lake_revival':
        setSandbox({
          dieselRestrictionPct: 20,
          treeCanopyAddedMillions: 3.5,
          decentralizedWasteCompostingPct: 65,
          lakeSTPUpgradePct: 95,
          transitElectrificationPct: 35,
        });
        break;
      case 'climate_neutral':
        setSandbox({
          dieselRestrictionPct: 75,
          treeCanopyAddedMillions: 5.0,
          decentralizedWasteCompostingPct: 90,
          lakeSTPUpgradePct: 100,
          transitElectrificationPct: 100,
        });
        break;
      case 'reset':
        setSandbox(DEFAULT_SANDBOX);
        break;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sliders className="w-3.5 h-3.5" />
            <span>Predictive Policy Simulation Sandbox</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Urban Policy Intervention Sandbox
          </h2>
          <p className="text-sm text-slate-400 max-w-2xl mt-1">
            Simulate municipal legislative interventions and test real-time parametric feedback on citywide Sustainability Index, ambient PM2.5 reduction, and public health economic dividends.
          </p>
        </div>

        {/* Preset Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => applyPreset('clean_air')}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-sky-600 hover:text-white text-xs font-semibold text-sky-400 border border-slate-700 transition-colors"
          >
            Clean Air 2027
          </button>
          <button
            onClick={() => applyPreset('lake_revival')}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-blue-600 hover:text-white text-xs font-semibold text-blue-400 border border-slate-700 transition-colors"
          >
            Lake Revival
          </button>
          <button
            onClick={() => applyPreset('climate_neutral')}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white shadow-md transition-colors"
          >
            Aggressive 2030 Net-Zero
          </button>
          <button
            onClick={() => applyPreset('reset')}
            title="Reset to Baseline"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Simulation Panel: Sliders on left, Live Output on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sliders (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-6">
          <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <span>Intervention Levers & Regulatory Mandates</span>
          </h3>

          {/* Slider 1: Diesel Restrictions */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200 flex items-center gap-2">
                <Wind className="w-4 h-4 text-sky-400" />
                Diesel Freight Restrictions (Peak Hours)
              </span>
              <span className="font-mono text-emerald-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                {sandbox.dieselRestrictionPct}% reduction
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="75"
              step="5"
              value={sandbox.dieselRestrictionPct}
              onChange={e => setSandbox({ ...sandbox, dieselRestrictionPct: Number(e.target.value) })}
              className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>0% (Current open flow)</span>
              <span>75% (Strict ORR/CBD Geofence)</span>
            </div>
          </div>

          {/* Slider 2: Urban Canopy Addition */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200 flex items-center gap-2">
                <TreePine className="w-4 h-4 text-emerald-400" />
                Urban Micro-Forests & Tree Canopy
              </span>
              <span className="font-mono text-emerald-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                +{sandbox.treeCanopyAddedMillions.toFixed(1)}M saplings
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="5"
              step="0.5"
              value={sandbox.treeCanopyAddedMillions}
              onChange={e => setSandbox({ ...sandbox, treeCanopyAddedMillions: Number(e.target.value) })}
              className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>0 (Baseline canopy)</span>
              <span>5.0 Million (Full Miyawaki expansion)</span>
            </div>
          </div>

          {/* Slider 3: Decentralized Composting */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200 flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-amber-400" />
                In-Ward Decentralized Composting
              </span>
              <span className="font-mono text-emerald-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                {sandbox.decentralizedWasteCompostingPct}% organic diverted
              </span>
            </div>
            <input
              type="range"
              min="20"
              max="90"
              step="5"
              value={sandbox.decentralizedWasteCompostingPct}
              onChange={e => setSandbox({ ...sandbox, decentralizedWasteCompostingPct: Number(e.target.value) })}
              className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>20% (Low bulk compliance)</span>
              <span>90% (Near-Zero landfill organic waste)</span>
            </div>
          </div>

          {/* Slider 4: Lake STP Upgrades */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200 flex items-center gap-2">
                <Droplets className="w-4 h-4 text-blue-400" />
                Lake STP Capacity & Zero Liquid Discharge
              </span>
              <span className="font-mono text-emerald-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                {sandbox.lakeSTPUpgradePct}% treated before inflow
              </span>
            </div>
            <input
              type="range"
              min="30"
              max="100"
              step="5"
              value={sandbox.lakeSTPUpgradePct}
              onChange={e => setSandbox({ ...sandbox, lakeSTPUpgradePct: Number(e.target.value) })}
              className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>30% (Severe raw foaming inflow)</span>
              <span>100% (Full tertiary aeration)</span>
            </div>
          </div>

          {/* Slider 5: Transit Electrification */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200 flex items-center gap-2">
                <Zap className="w-4 h-4 text-purple-400" />
                BMTC Bus Fleet Electrification
              </span>
              <span className="font-mono text-emerald-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                {sandbox.transitElectrificationPct}% EV buses
              </span>
            </div>
            <input
              type="range"
              min="15"
              max="100"
              step="5"
              value={sandbox.transitElectrificationPct}
              onChange={e => setSandbox({ ...sandbox, transitElectrificationPct: Number(e.target.value) })}
              className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>15% (Current EV trial fleet)</span>
              <span>100% (Full 6,500 zero-emission fleet)</span>
            </div>
          </div>
        </div>

        {/* Live Projection Outputs (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Projected SI Card */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 shadow-xl text-center space-y-3">
            <div className="text-xs uppercase font-semibold tracking-wider text-slate-400">
              Projected Citywide SI Score
            </div>
            <div className="flex items-baseline justify-center gap-3">
              <span className="text-5xl font-black text-white">
                {impact.projectedSI.toFixed(1)}
              </span>
              <span className="text-sm font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                +{deltaSI.toFixed(1)} pts
              </span>
            </div>
            <div className="text-xs text-slate-400">
              Current Baseline: <span className="font-semibold text-slate-300">{impact.baseSI.toFixed(1)}</span>
            </div>

            {/* Pillar delta progress bars */}
            <div className="pt-4 border-t border-slate-800 text-xs space-y-2 text-left">
              <div className="flex justify-between">
                <span className="text-sky-400">Air Quality (AQ):</span>
                <span className="font-semibold text-slate-200">{impact.projectedScores.aq} <span className="text-emerald-400 text-[10px]">(+{impact.deltaAQ})</span></span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-400">Water Quality (WQ):</span>
                <span className="font-semibold text-slate-200">{impact.projectedScores.wq} <span className="text-emerald-400 text-[10px]">(+{impact.deltaWQ})</span></span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-400">Tree Ecology (TE):</span>
                <span className="font-semibold text-slate-200">{impact.projectedScores.te} <span className="text-emerald-400 text-[10px]">(+{impact.deltaTE})</span></span>
              </div>
              <div className="flex justify-between">
                <span className="text-amber-400">Waste Mgmt (WM):</span>
                <span className="font-semibold text-slate-200">{impact.projectedScores.wm} <span className="text-emerald-400 text-[10px]">(+{impact.deltaWM})</span></span>
              </div>
            </div>
          </div>

          {/* Macro Impacts Box */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
              Simulated Civic & Economic Yield
            </h4>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
              <div>
                <div className="text-slate-400 text-[11px]">PM2.5 Ambient Drop</div>
                <div className="text-lg font-bold text-emerald-400">-{impact.pm25ImprovementPct}% smog</div>
              </div>
              <Wind className="w-5 h-5 text-emerald-400/60" />
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
              <div>
                <div className="text-slate-400 text-[11px]">CO₂ Emissions Abated</div>
                <div className="text-lg font-bold text-teal-400">{impact.co2ReductionKiloTons.toLocaleString()} kt / yr</div>
              </div>
              <TreePine className="w-5 h-5 text-teal-400/60" />
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
              <div>
                <div className="text-slate-400 text-[11px]">Annual Healthcare Savings</div>
                <div className="text-lg font-bold text-amber-400">₹{impact.healthcareSavingsCrores.toLocaleString()} Crores</div>
              </div>
              <DollarSign className="w-5 h-5 text-amber-400/60" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
