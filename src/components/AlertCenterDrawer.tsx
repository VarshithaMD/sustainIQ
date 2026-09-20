import React, { useState } from 'react';
import { X, Bell, AlertTriangle, CheckCircle, ShieldAlert, Wind, Droplets, Trash2, ArrowRight } from 'lucide-react';
import { CivicAlert } from '../types';

interface AlertCenterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: CivicAlert[];
  onSelectWardByName: (wardName: string) => void;
}

export const AlertCenterDrawer: React.FC<AlertCenterDrawerProps> = ({
  isOpen,
  onClose,
  alerts,
  onSelectWardByName,
}) => {
  const [acknowledgedAlerts, setAcknowledgedAlerts] = useState<string[]>([]);
  const [deployedMarshals, setDeployedMarshals] = useState<string[]>([]);

  if (!isOpen) return null;

  const handleAcknowledge = (id: string) => {
    if (!acknowledgedAlerts.includes(id)) {
      setAcknowledgedAlerts(prev => [...prev, id]);
    }
  };

  const handleDeploy = (id: string) => {
    if (!deployedMarshals.includes(id)) {
      setDeployedMarshals(prev => [...prev, id]);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Air Quality':
        return <Wind className="w-4 h-4 text-sky-400" />;
      case 'Lake Overflow':
        return <Droplets className="w-4 h-4 text-blue-400" />;
      case 'Waste Spike':
        return <Trash2 className="w-4 h-4 text-amber-400" />;
      default:
        return <ShieldAlert className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/60 backdrop-blur-sm transition-opacity">
      <div 
        className="w-full max-w-lg h-full bg-slate-900 border-l border-slate-800 flex flex-col shadow-2xl overflow-y-auto animate-in slide-in-from-right duration-300 text-slate-100"
        id="alert-center-drawer"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur border-b border-slate-800 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <Bell className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Municipal Sensor Alarms
              </h2>
              <p className="text-xs text-slate-400">
                Live automated telemetry thresholds & citizen reports
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close Alert Center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Alerts List */}
        <div className="p-5 space-y-4 flex-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{alerts.length} Total Alerts Logged</span>
            <span>{alerts.filter(a => !acknowledgedAlerts.includes(a.id)).length} Requiring Action</span>
          </div>

          {alerts.map(alert => {
            const isAcknowledged = acknowledgedAlerts.includes(alert.id);
            const isDeployed = deployedMarshals.includes(alert.id);

            return (
              <div 
                key={alert.id}
                className={`p-4 rounded-xl border transition-all ${
                  alert.severity === 'high'
                    ? 'bg-rose-950/20 border-rose-500/30'
                    : alert.severity === 'medium'
                    ? 'bg-amber-950/20 border-amber-500/30'
                    : 'bg-slate-800/50 border-slate-700/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-slate-800 border border-slate-700">
                      {getCategoryIcon(alert.category)}
                    </span>
                    <div>
                      <h4 className="text-sm font-semibold text-white">
                        {alert.title}
                      </h4>
                      <div className="text-xs text-slate-400 flex items-center gap-1.5">
                        <button 
                          onClick={() => {
                            onSelectWardByName(alert.ward);
                            onClose();
                          }}
                          className="hover:text-emerald-400 hover:underline font-medium"
                        >
                          {alert.ward}
                        </button>
                        <span>•</span>
                        <span>{alert.timestamp}</span>
                      </div>
                    </div>
                  </div>

                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${
                    alert.severity === 'high'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                      : alert.severity === 'medium'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  }`}>
                    {alert.severity}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mb-3">
                  {alert.detail}
                </p>

                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] text-slate-300 mb-3">
                  <span className="font-semibold text-emerald-400">Civic Action: </span>
                  {alert.actionRequired}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                  <button
                    onClick={() => handleDeploy(alert.id)}
                    disabled={isDeployed}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                      isDeployed
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-default'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    {isDeployed ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Team Dispatched</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>Deploy Response Team</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleAcknowledge(alert.id)}
                    disabled={isAcknowledged}
                    className={`py-1.5 px-3 rounded-lg text-xs font-medium border transition-colors ${
                      isAcknowledged
                        ? 'bg-slate-800 text-slate-500 border-slate-800 cursor-default'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                    }`}
                  >
                    {isAcknowledged ? 'Acknowledged' : 'Acknowledge'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
          <span>Urban Environmental Control Hub</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
