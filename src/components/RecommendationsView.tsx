import React, { useState } from 'react';
import { Lightbulb, Building2, IndianRupee, TrendingUp, CheckCircle, Clock, ShieldCheck, Filter } from 'lucide-react';
import { MUNICIPAL_RECOMMENDATIONS } from '../data';
import { RecommendationPlan } from '../types';

export const RecommendationsView: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedAgency, setSelectedAgency] = useState<string>('All');

  const categories = ['All', 'Air Quality', 'Water Bodies', 'Green Infrastructure', 'Circular Waste'];
  const agencies = ['All', 'City Administration', 'BWSSB', 'KSPCB', 'BMRCL'];

  const filteredPlans = MUNICIPAL_RECOMMENDATIONS.filter(plan => {
    const matchesCat = selectedCategory === 'All' || plan.category === selectedCategory;
    const matchesAgency = selectedAgency === 'All' || plan.agency === selectedAgency;
    return matchesCat && matchesAgency;
  });

  const totalBudgetCr = filteredPlans.reduce((sum, p) => sum + p.estimatedBudgetCr, 0);
  const totalPotentialBoost = filteredPlans.reduce((sum, p) => sum + p.projectedSIBoost, 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold uppercase tracking-wider mb-2">
            <Lightbulb className="w-3.5 h-3.5" />
            <span>AI & Telemetry-Driven Municipal Policy Directives</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Targeted Municipal Intervention Directives
          </h2>
          <p className="text-sm text-slate-400 max-w-2xl mt-1">
            Data-backed municipal action proposals prioritized by cost-effectiveness, execution velocity, and calculated Sustainability Index gain.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-slate-950/80 p-4 rounded-xl border border-slate-800 text-xs">
          <div>
            <div className="text-slate-500 font-semibold">Total Capital Outlay</div>
            <div className="text-lg font-bold text-white">₹{totalBudgetCr} Cr</div>
          </div>
          <div className="w-px h-8 bg-slate-800" />
          <div>
            <div className="text-slate-500 font-semibold">Cumulative SI Boost</div>
            <div className="text-lg font-bold text-emerald-400">+{totalPotentialBoost.toFixed(1)} pts</div>
          </div>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs">
        {/* Category Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-3.5 h-3.5 text-slate-500 mr-1 shrink-0" />
          <span className="text-slate-400 font-medium shrink-0">Category:</span>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg transition-all shrink-0 font-medium ${
                selectedCategory === cat
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Agency Filter */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium shrink-0">Lead Agency:</span>
          <select
            value={selectedAgency}
            onChange={e => setSelectedAgency(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            {agencies.map(agency => (
              <option key={agency} value={agency}>
                {agency === 'All' ? 'All Civic Agencies' : agency}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Plan Cards Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filteredPlans.map(plan => (
          <div
            key={plan.id}
            className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 shadow-md transition-all space-y-4"
          >
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border ${
                  plan.priority === 'Critical'
                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                }`}>
                  {plan.priority} Priority
                </span>

                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-300">
                  {plan.category}
                </span>

                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/20 flex items-center gap-1">
                  <Building2 className="w-3 h-3" />
                  {plan.agency} Lead
                </span>

                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-500" />
                  {plan.timeframe}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Estimated Budget</span>
                  <span className="text-base font-bold text-white">₹{plan.estimatedBudgetCr} Cr</span>
                </div>

                <div className="text-right pl-3 border-l border-slate-800">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">SI Impact</span>
                  <span className="text-base font-bold text-emerald-400">+{plan.projectedSIBoost.toFixed(1)} pts</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-white mb-2">
                {plan.title}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
                {plan.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-800/80 text-xs">
              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Target Wards / Corridors:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {plan.targetWards.map((w, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/60 text-slate-300 text-[11px]">
                      {w}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Implementation Milestones:
                </span>
                <ul className="space-y-1 text-slate-400 text-[11px]">
                  {plan.keyMilestones.map((m, idx) => (
                    <li key={idx} className="flex items-center gap-1.5">
                      <CheckCircle className="w-3 h-3 text-emerald-400 shrink-0" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
