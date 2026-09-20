export type TabType = 
  | 'overview'
  | 'ward-analytics'
  | 'health-risk'
  | 'smart-commute'
  | 'citizen-reports'
  | 'scenario-sandbox'
  | '2030-outlook'
  | 'recommendations';

export interface WardScores {
  aq: number; // Air Quality (0-100)
  wq: number; // Water Quality (0-100)
  te: number; // Tree Cover & Ecology (0-100)
  wm: number; // Waste Management (0-100, dynamically adjusted)
}

export interface WardData {
  id: string;
  wardNumber: number;
  name: string;
  zone: string;
  constituency: string;
  population: number;
  areaSqKm: number;
  baseScores: WardScores;
  // Live computed scores
  currentScores: WardScores;
  sigma: number; // Standard deviation across AQ, WQ, TE, WM
  si: number;    // Final Sustainability Index
  pm25: number;  // ug/m3
  pm10: number;  // ug/m3
  aqi: number;
  waterQualityIndex: number;
  treeCanopyPct: number;
  wasteSegregationPct: number;
  keyIssues: string[];
  ecoAssets: string[];
}

export type ReportCategory = 
  | 'Waste Overflow'
  | 'Lake Contamination'
  | 'Tree Cutting'
  | 'Air/Dust Pollution'
  | 'Drainage Blockage';

export type ReportStatus = 'Pending Investigation' | 'In Progress' | 'Resolved';
export type ReportUrgency = 'Low' | 'Medium' | 'Critical';

export interface CitizenReport {
  id: string;
  wardId: string;
  wardName: string;
  category: ReportCategory;
  urgency: ReportUrgency;
  title: string;
  location: string;
  timestamp: string;
  status: ReportStatus;
  description: string;
  reporterName: string;
  reporterContact: string;
  pointsDeducted: number; // dynamic deduction from WM score
  resolvedNotes?: string;
}

export interface CivicAlert {
  id: string;
  title: string;
  ward: string;
  severity: 'high' | 'medium' | 'info';
  category: 'Air Quality' | 'Lake Overflow' | 'Waste Spike' | 'Forestry';
  timestamp: string;
  detail: string;
  actionRequired: string;
}

export interface CommuteMode {
  id: 'metro_walk' | 'bmtc_bus' | 'electric_vehicle' | 'petrol_car';
  name: string;
  travelTimeMin: number;
  co2Kg: number;
  aqiExposure: number; // scale 0-100 (higher = worse exposure)
  calories: number;
  ecoPoints: number;
  costInr: number;
  routeHighlights: string[];
}

export interface CommuteCorridor {
  id: string;
  name: string;
  from: string;
  to: string;
  distanceKm: number;
  modes: CommuteMode[];
}

export interface PolicySandboxState {
  dieselRestrictionPct: number; // 0 - 75%
  treeCanopyAddedMillions: number; // 0 - 5 million
  decentralizedWasteCompostingPct: number; // 20 - 90%
  lakeSTPUpgradePct: number; // 30 - 100%
  transitElectrificationPct: number; // 15 - 100%
}

export interface RecommendationPlan {
  id: string;
  title: string;
  category: 'Air Quality' | 'Water Bodies' | 'Green Infrastructure' | 'Circular Waste';
  timeframe: 'Immediate (0-60 Days)' | 'Medium-term (6-18 Months)' | 'Long-term (2026-2030)';
  agency: 'City Administration' | 'BWSSB' | 'KSPCB' | 'BMRCL' | 'BESCOM';
  targetWards: string[];
  estimatedBudgetCr: number; // in Crores INR
  projectedSIBoost: number;  // +X.X points
  priority: 'Critical' | 'High' | 'Medium';
  description: string;
  keyMilestones: string[];
}
