import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle2, Clock, AlertTriangle, MapPin, User, FileText, Filter, RotateCcw, ShieldAlert, Sparkles } from 'lucide-react';
import { CitizenReport, ReportCategory, ReportUrgency, ReportStatus, WardData } from '../types';

interface CitizenReportsViewProps {
  reports: CitizenReport[];
  wards: WardData[];
  onAddReport: (report: Omit<CitizenReport, 'id' | 'timestamp'>) => void;
  onUpdateReportStatus: (id: string, newStatus: ReportStatus, resolutionNote?: string) => void;
  onResetDemoData: () => void;
  initialWardFilter?: string;
}

export const CitizenReportsView: React.FC<CitizenReportsViewProps> = ({
  reports,
  wards,
  onAddReport,
  onUpdateReportStatus,
  onResetDemoData,
  initialWardFilter = 'All',
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWardFilter, setSelectedWardFilter] = useState<string>(initialWardFilter);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Resolved'>('All');

  // Form states
  const [formWardId, setFormWardId] = useState<string>(wards[0]?.id || 'ward-150');
  const [formCategory, setFormCategory] = useState<ReportCategory>('Waste Overflow');
  const [formUrgency, setFormUrgency] = useState<ReportUrgency>('Critical');
  const [formTitle, setFormTitle] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formReporterName, setFormReporterName] = useState('');
  const [formContact, setFormContact] = useState('');

  const filteredReports = reports.filter(r => {
    const matchesWard = selectedWardFilter === 'All' || r.wardId === selectedWardFilter;
    const matchesStatus = statusFilter === 'All' 
      ? true 
      : statusFilter === 'Active' 
      ? r.status !== 'Resolved'
      : r.status === 'Resolved';
    return matchesWard && matchesStatus;
  });

  const activeReportsCount = reports.filter(r => r.status !== 'Resolved').length;
  const totalDeductedPoints = reports
    .filter(r => r.status !== 'Resolved')
    .reduce((sum, r) => sum + r.pointsDeducted, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formLocation.trim()) return;

    const targetWard = wards.find(w => w.id === formWardId);
    const wardName = targetWard ? targetWard.name : 'Unknown Ward';

    // Critical = 4.0, Medium = 3.0, Low = 2.0
    const pointsDeducted = formUrgency === 'Critical' ? 4.0 : formUrgency === 'Medium' ? 3.0 : 2.0;

    onAddReport({
      wardId: formWardId,
      wardName,
      category: formCategory,
      urgency: formUrgency,
      title: formTitle.trim(),
      location: formLocation.trim(),
      status: 'Pending Investigation',
      description: formDescription.trim() || 'Citizen reported civic violation.',
      reporterName: formReporterName.trim() || 'Anonymous Resident',
      reporterContact: formContact.trim() || '+91 98XXX-XXXXX',
      pointsDeducted,
    });

    // Reset form
    setFormTitle('');
    setFormLocation('');
    setFormDescription('');
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Real-Time Civic Accountability Loop</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Citizen Grievance & Waste Impact Registry
          </h2>
          <p className="text-sm text-slate-400 max-w-2xl mt-1">
            Active unresolved reports directly penalize the respective ward's Waste Management (WM) score in real time. Resolving issues instantly restores score points. Persisted in <code className="text-emerald-400 bg-slate-950 px-1 py-0.5 rounded text-xs">localStorage</code>.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs shadow-lg transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>File Grievance</span>
          </button>

          <button
            onClick={onResetDemoData}
            title="Reset to default seeded demo reports"
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Deductions</div>
            <div className="text-2xl font-bold text-amber-400 mt-1">{activeReportsCount} issues</div>
          </div>
          <span className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-5 h-5" />
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Score Deducted</div>
            <div className="text-2xl font-bold text-rose-400 mt-1">-{totalDeductedPoints.toFixed(1)} pts</div>
          </div>
          <span className="p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <ShieldAlert className="w-5 h-5" />
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Resolved Rate</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1">
              {reports.length > 0 
                ? Math.round(((reports.length - activeReportsCount) / reports.length) * 100) 
                : 100}%
            </div>
          </div>
          <span className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-5 h-5" />
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-4 h-4 text-slate-500 shrink-0" />
          <span className="text-xs text-slate-400 shrink-0">Filter Status:</span>
          {(['All', 'Active', 'Resolved'] as const).map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                statusFilter === status
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Ward:</span>
          <select
            value={selectedWardFilter}
            onChange={e => setSelectedWardFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All 15 Wards</option>
            {wards.map(w => (
              <option key={w.id} value={w.id}>
                #{w.wardNumber} {w.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Reports List */}
      <div className="space-y-3">
        {filteredReports.length === 0 ? (
          <div className="text-center py-12 bg-slate-900 rounded-2xl border border-slate-800 text-slate-500 text-sm">
            No citizen reports match the selected filters.
          </div>
        ) : (
          filteredReports.map(report => {
            const isResolved = report.status === 'Resolved';

            return (
              <div
                key={report.id}
                className={`p-5 rounded-2xl border transition-all ${
                  isResolved
                    ? 'bg-slate-900/60 border-slate-800 text-slate-400'
                    : 'bg-slate-900 border-slate-800 text-slate-200 shadow-md'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-semibold text-emerald-400 text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                      {report.wardName}
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-medium">
                      {report.category}
                    </span>
                    <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border ${
                      report.urgency === 'Critical'
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}>
                      {report.urgency}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {!isResolved && (
                      <span className="text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2.5 py-0.5 rounded-full">
                        -{report.pointsDeducted.toFixed(1)} WM Score Penalty
                      </span>
                    )}

                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${
                      isResolved
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : report.status === 'In Progress'
                        ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}>
                      {report.status}
                    </span>
                  </div>
                </div>

                <h3 className="text-base font-bold text-white mb-1.5">
                  {report.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-3">
                  {report.description}
                </p>

                {report.resolvedNotes && (
                  <div className="mb-3 p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-xs text-emerald-300 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                    <div>
                      <span className="font-semibold">Resolution Logged: </span>
                      {report.resolvedNotes}
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      {report.location}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-slate-500" />
                      {report.reporterName}
                    </span>
                    <span>•</span>
                    <span>{report.timestamp}</span>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    {!isResolved ? (
                      <button
                        onClick={() => onUpdateReportStatus(report.id, 'Resolved', 'Resolved by municipal task force on ' + new Date().toLocaleDateString() + '. Cleared and recycled.')}
                        className="w-full sm:w-auto px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verify & Resolve (+{report.pointsDeducted} pts)</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => onUpdateReportStatus(report.id, 'Pending Investigation')}
                        className="text-xs text-slate-400 hover:text-slate-200 underline"
                      >
                        Reopen Issue
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* File Report Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-400" />
                <span>File Civic Environmental Grievance</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Ward</label>
                <select
                  value={formWardId}
                  onChange={e => setFormWardId(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:border-emerald-500 focus:outline-none"
                >
                  {wards.map(w => (
                    <option key={w.id} value={w.id}>
                      #{w.wardNumber} {w.name} ({w.zone} Zone)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value as ReportCategory)}
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Waste Overflow">Waste Overflow</option>
                    <option value="Lake Contamination">Lake Contamination</option>
                    <option value="Tree Cutting">Tree Cutting</option>
                    <option value="Air/Dust Pollution">Air/Dust Pollution</option>
                    <option value="Drainage Blockage">Drainage Blockage</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Urgency</label>
                  <select
                    value={formUrgency}
                    onChange={e => setFormUrgency(e.target.value as ReportUrgency)}
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Critical">Critical (-4.0 pts)</option>
                    <option value="Medium">Medium (-3.0 pts)</option>
                    <option value="Low">Low (-2.0 pts)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Incident Headline</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bulk restaurant trash dumped on footpath"
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Precise Location Landmark</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 5th Cross near post office, behind bus shelter"
                  value={formLocation}
                  onChange={e => setFormLocation(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Description / Details</label>
                <textarea
                  rows={3}
                  placeholder="Describe volume of waste, duration, smell, or impact on traffic..."
                  value={formDescription}
                  onChange={e => setFormDescription(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-500 focus:border-emerald-500 focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Reporter Name</label>
                  <input
                    type="text"
                    placeholder="Your name or 'Resident'"
                    value={formReporterName}
                    onChange={e => setFormReporterName(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Phone (Masked)</label>
                  <input
                    type="text"
                    placeholder="+91 98XXX-XXXXX"
                    value={formContact}
                    onChange={e => setFormContact(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                >
                  Submit & Deduct Score
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
