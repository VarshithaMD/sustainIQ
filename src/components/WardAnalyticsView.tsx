import React, { useState, useMemo } from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Tooltip } from 'recharts';
import { Search, Download, ArrowUpDown, ChevronDown, Check, Eye, AlertCircle } from 'lucide-react';
import { WardData } from '../types';
import { getScoreGrade } from '../calculations';

interface WardAnalyticsViewProps {
  wards: WardData[];
  onSelectWard: (ward: WardData) => void;
}

export const WardAnalyticsView: React.FC<WardAnalyticsViewProps> = ({
  wards,
  onSelectWard,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<'si' | 'aq' | 'wq' | 'te' | 'wm' | 'population'>('si');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  // Selected wards for radar comparison (default to Jayanagar, Bellandur, Malleshwaram)
  const [selectedRadarWardIds, setSelectedRadarWardIds] = useState<string[]>([
    'ward-160', // Jayanagar (High performer)
    'ward-150', // Bellandur (Stressed)
    'ward-85',  // Koramangala (Moderate mixed)
  ]);

  // Handle radar toggle
  const toggleRadarWard = (wardId: string) => {
    if (selectedRadarWardIds.includes(wardId)) {
      if (selectedRadarWardIds.length > 1) {
        setSelectedRadarWardIds(selectedRadarWardIds.filter(id => id !== wardId));
      }
    } else {
      if (selectedRadarWardIds.length < 4) {
        setSelectedRadarWardIds([...selectedRadarWardIds, wardId]);
      } else {
        // Replace first
        setSelectedRadarWardIds([...selectedRadarWardIds.slice(1), wardId]);
      }
    }
  };

  // Filtered & sorted wards for table
  const sortedWards = useMemo(() => {
    return [...wards]
      .filter(w => 
        w.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.zone.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.wardNumber.toString().includes(searchTerm)
      )
      .sort((a, b) => {
        let valA = a.si;
        let valB = b.si;
        if (sortField === 'aq') { valA = a.currentScores.aq; valB = b.currentScores.aq; }
        if (sortField === 'wq') { valA = a.currentScores.wq; valB = b.currentScores.wq; }
        if (sortField === 'te') { valA = a.currentScores.te; valB = b.currentScores.te; }
        if (sortField === 'wm') { valA = a.currentScores.wm; valB = b.currentScores.wm; }
        if (sortField === 'population') { valA = a.population; valB = b.population; }
        return sortOrder === 'desc' ? valB - valA : valA - valB;
      });
  }, [wards, searchTerm, sortField, sortOrder]);

  // Radar chart data preparation: 4 pillars
  const radarData = useMemo(() => {
    const pillars = [
      { subject: 'Air Quality (AQ)', key: 'aq' },
      { subject: 'Water Quality (WQ)', key: 'wq' },
      { subject: 'Tree Ecology (TE)', key: 'te' },
      { subject: 'Waste Mgmt (WM)', key: 'wm' },
    ];

    return pillars.map(p => {
      const entry: Record<string, any> = { pillar: p.subject };
      selectedRadarWardIds.forEach(wId => {
        const ward = wards.find(w => w.id === wId);
        if (ward) {
          entry[ward.name] = ward.currentScores[p.key as keyof typeof ward.currentScores];
        }
      });
      return entry;
    });
  }, [wards, selectedRadarWardIds]);

  const radarColors = ['#10b981', '#f43f5e', '#0ea5e9', '#f59e0b'];

  const handleExportCSV = () => {
    const headers = ['Rank', 'Ward_No', 'Ward_Name', 'Zone', 'Final_SI', 'AQ', 'WQ', 'TE', 'WM', 'Sigma_Penalty', 'PM25', 'Population'];
    const rows = sortedWards.map((w, index) => [
      index + 1,
      w.wardNumber,
      `"${w.name}"`,
      `"${w.zone}"`,
      w.si.toFixed(1),
      w.currentScores.aq,
      w.currentScores.wq,
      w.currentScores.te,
      w.currentScores.wm,
      w.sigma.toFixed(2),
      w.pm25,
      w.population,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `bengaluru_sustainiq_wards_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white">
          Multi-Ward Comparative Analytics
        </h2>
        <p className="text-sm text-slate-400">
          Cross-dimensional radar benchmarks and ranked municipal telemetry across all 15 administrative wards.
        </p>
      </div>

      {/* Radar Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Radar Chart */}
        <div className="lg:col-span-8 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-semibold text-white">
                Multi-Pillar Radar Diagnostic
              </h3>
              <p className="text-xs text-slate-400">
                Comparing 2 to 4 wards simultaneously on balance across AQ, WQ, TE, and WM
              </p>
            </div>
            <div className="text-xs text-slate-400">
              Selected: <span className="text-emerald-400 font-semibold">{selectedRadarWardIds.length}/4</span> wards
            </div>
          </div>

          <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="pillar" stroke="#94a3b8" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                {selectedRadarWardIds.map((wId, idx) => {
                  const ward = wards.find(w => w.id === wId);
                  if (!ward) return null;
                  const color = radarColors[idx % radarColors.length];
                  return (
                    <Radar
                      key={ward.id}
                      name={`${ward.name} (SI: ${ward.si.toFixed(1)})`}
                      dataKey={ward.name}
                      stroke={color}
                      fill={color}
                      fillOpacity={0.25}
                    />
                  );
                })}
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar Selection Picker Panel */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Select Wards to Compare (Max 4)
          </h4>
          <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
            {wards.map(ward => {
              const isSelected = selectedRadarWardIds.includes(ward.id);
              const colorIdx = selectedRadarWardIds.indexOf(ward.id);
              const badgeColor = colorIdx !== -1 ? radarColors[colorIdx] : undefined;

              return (
                <button
                  key={ward.id}
                  onClick={() => toggleRadarWard(ward.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs transition-all border ${
                    isSelected
                      ? 'bg-slate-800 border-slate-600 text-white font-medium'
                      : 'bg-slate-950/40 border-slate-800/80 text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-2.5 h-2.5 rounded-full border border-slate-700" 
                      style={{ backgroundColor: badgeColor || '#475569' }} 
                    />
                    <span>{ward.name}</span>
                    <span className="text-[10px] text-slate-500">#{ward.wardNumber}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-200">{ward.si.toFixed(1)}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full 15-Ward Ranked Table */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white">Full Ranked 15-Ward Municipal Table</h3>
            <p className="text-xs text-slate-400">Dynamically updated with live citizen report deductions</p>
          </div>

          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search ward or zone..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 w-48 sm:w-60"
              />
            </div>

            {/* CSV Export Button */}
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-3 text-center">Rank</th>
                <th className="py-3 px-4">Ward & Zone</th>
                <th 
                  className="py-3 px-3 cursor-pointer hover:text-white"
                  onClick={() => {
                    if (sortField === 'si') setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
                    else { setSortField('si'); setSortOrder('desc'); }
                  }}
                >
                  <div className="flex items-center gap-1">
                    <span>Final SI</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th 
                  className="py-3 px-3 cursor-pointer hover:text-white"
                  onClick={() => {
                    if (sortField === 'aq') setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
                    else { setSortField('aq'); setSortOrder('desc'); }
                  }}
                >
                  <div className="flex items-center gap-1">
                    <span>AQ (30%)</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th 
                  className="py-3 px-3 cursor-pointer hover:text-white"
                  onClick={() => {
                    if (sortField === 'wq') setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
                    else { setSortField('wq'); setSortOrder('desc'); }
                  }}
                >
                  <div className="flex items-center gap-1">
                    <span>WQ (25%)</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th 
                  className="py-3 px-3 cursor-pointer hover:text-white"
                  onClick={() => {
                    if (sortField === 'te') setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
                    else { setSortField('te'); setSortOrder('desc'); }
                  }}
                >
                  <div className="flex items-center gap-1">
                    <span>TE (25%)</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th 
                  className="py-3 px-3 cursor-pointer hover:text-white"
                  onClick={() => {
                    if (sortField === 'wm') setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
                    else { setSortField('wm'); setSortOrder('desc'); }
                  }}
                >
                  <div className="flex items-center gap-1">
                    <span>WM (20%)</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3">Dispersion (σ)</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {sortedWards.map((ward, index) => {
                const grade = getScoreGrade(ward.si);
                const wmHasPenalty = ward.currentScores.wm < ward.baseScores.wm;

                return (
                  <tr 
                    key={ward.id}
                    className="hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-3 text-center font-mono font-bold text-slate-400">
                      #{index + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{ward.name}</div>
                      <div className="text-[11px] text-slate-400">Ward #{ward.wardNumber} • {ward.zone}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-sm font-bold text-white">{ward.si.toFixed(1)}</span>
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-200">
                      {ward.currentScores.aq}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-200">
                      {ward.currentScores.wq}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-200">
                      {ward.currentScores.te}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-slate-200">{ward.currentScores.wm}</span>
                        {wmHasPenalty && (
                          <span 
                            title={`Reduced by ${ward.baseScores.wm - ward.currentScores.wm} pts due to unresolved citizen reports`}
                            className="p-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px]"
                          >
                            <AlertCircle className="w-3 h-3 inline" />
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-400">
                      {ward.sigma.toFixed(1)}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${grade.badgeBg}`}>
                        {grade.label}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => onSelectWard(ward)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-300 font-medium transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
