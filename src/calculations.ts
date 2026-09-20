import { WardScores, CitizenReport, PolicySandboxState } from './types';

export const LAMBDA_PENALTY = 0.20;
export const WEIGHT_AQ = 0.30;
export const WEIGHT_WQ = 0.25;
export const WEIGHT_TE = 0.25;
export const WEIGHT_WM = 0.20;

/**
 * Calculates standard deviation (sigma) across AQ, WQ, TE, and WM.
 */
export function calculateSigma(scores: WardScores): number {
  const values = [scores.aq, scores.wq, scores.te, scores.wm];
  const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
  const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
  return Math.sqrt(variance);
}

/**
 * Calculates the Sustainability Index:
 * SI = (AQ * 0.30 + WQ * 0.25 + TE * 0.25 + WM * 0.20) - (lambda * sigma)
 */
export function calculateSI(scores: WardScores): { si: number; sigma: number; weightedBase: number; penalty: number } {
  const weightedBase = 
    scores.aq * WEIGHT_AQ +
    scores.wq * WEIGHT_WQ +
    scores.te * WEIGHT_TE +
    scores.wm * WEIGHT_WM;
  
  const sigma = calculateSigma(scores);
  const penalty = LAMBDA_PENALTY * sigma;
  const rawSI = weightedBase - penalty;
  const si = Math.max(0, Math.min(100, Math.round(rawSI * 10) / 10));

  return {
    si,
    sigma: Math.round(sigma * 10) / 10,
    weightedBase: Math.round(weightedBase * 10) / 10,
    penalty: Math.round(penalty * 10) / 10,
  };
}

/**
 * Calculates the total WM score deduction for a ward based on active unresolved citizen reports.
 */
export function getWardReportDeduction(wardId: string, reports: CitizenReport[]): number {
  const activeReports = reports.filter(r => r.wardId === wardId && r.status !== 'Resolved');
  // Sum up deductions (clamped to max 35 points deduction to prevent negative distortion)
  const totalDeduction = activeReports.reduce((sum, r) => sum + (r.pointsDeducted || 3), 0);
  return Math.min(35, totalDeduction);
}

/**
 * Computes projected impact of policy sandbox sliders
 */
export function computeScenarioImpact(baseScores: WardScores, sandbox: PolicySandboxState): {
  projectedScores: WardScores;
  deltaAQ: number;
  deltaWQ: number;
  deltaTE: number;
  deltaWM: number;
  projectedSI: number;
  baseSI: number;
  co2ReductionKiloTons: number;
  pm25ImprovementPct: number;
  healthcareSavingsCrores: number;
} {
  // Baseline SI
  const baseCalc = calculateSI(baseScores);

  // Policy formulas:
  // Diesel restrictions (0-75%) + Public Transit electrification (15-100%) directly boost AQ
  const dieselBonus = (sandbox.dieselRestrictionPct / 75) * 14;
  const transitBonus = ((sandbox.transitElectrificationPct - 15) / 85) * 8;
  const deltaAQ = Math.min(22, dieselBonus + transitBonus);

  // Lake STP upgrades (30-100%) boost WQ
  const deltaWQ = Math.min(20, ((sandbox.lakeSTPUpgradePct - 30) / 70) * 19);

  // Urban canopy addition (0-5M trees) boosts TE
  const deltaTE = Math.min(18, (sandbox.treeCanopyAddedMillions / 5) * 18);

  // Decentralized composting (20-90%) boosts WM
  const deltaWM = Math.min(20, ((sandbox.decentralizedWasteCompostingPct - 20) / 70) * 19);

  const projectedScores: WardScores = {
    aq: Math.min(100, Math.round((baseScores.aq + deltaAQ) * 10) / 10),
    wq: Math.min(100, Math.round((baseScores.wq + deltaWQ) * 10) / 10),
    te: Math.min(100, Math.round((baseScores.te + deltaTE) * 10) / 10),
    wm: Math.min(100, Math.round((baseScores.wm + deltaWM) * 10) / 10),
  };

  const projectedCalc = calculateSI(projectedScores);

  // Secondary metrics
  const co2ReductionKiloTons = Math.round(
    (sandbox.dieselRestrictionPct * 12.5) + (sandbox.transitElectrificationPct * 8.2) + (sandbox.treeCanopyAddedMillions * 45)
  );

  const pm25ImprovementPct = Math.round(
    (sandbox.dieselRestrictionPct * 0.42) + (sandbox.transitElectrificationPct * 0.22)
  );

  const healthcareSavingsCrores = Math.round(
    pm25ImprovementPct * 38.5 + deltaWQ * 24.2
  );

  return {
    projectedScores,
    deltaAQ: Math.round(deltaAQ * 10) / 10,
    deltaWQ: Math.round(deltaWQ * 10) / 10,
    deltaTE: Math.round(deltaTE * 10) / 10,
    deltaWM: Math.round(deltaWM * 10) / 10,
    projectedSI: projectedCalc.si,
    baseSI: baseCalc.si,
    co2ReductionKiloTons,
    pm25ImprovementPct,
    healthcareSavingsCrores,
  };
}

/**
 * Returns a color grade based on SI score
 */
export function getScoreGrade(score: number): {
  label: string;
  colorClass: string;
  badgeBg: string;
  textClass: string;
} {
  if (score >= 75) {
    return {
      label: 'Optimal',
      colorClass: 'text-emerald-500',
      badgeBg: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30',
      textClass: 'text-emerald-600',
    };
  } else if (score >= 60) {
    return {
      label: 'Moderate',
      colorClass: 'text-teal-500',
      badgeBg: 'bg-teal-500/10 text-teal-600 border-teal-500/30',
      textClass: 'text-teal-600',
    };
  } else if (score >= 45) {
    return {
      label: 'Stressed',
      colorClass: 'text-amber-500',
      badgeBg: 'bg-amber-500/10 text-amber-600 border-amber-500/30',
      textClass: 'text-amber-600',
    };
  } else {
    return {
      label: 'Critical Alert',
      colorClass: 'text-rose-500',
      badgeBg: 'bg-rose-500/10 text-rose-600 border-rose-500/30',
      textClass: 'text-rose-600',
    };
  }
}
