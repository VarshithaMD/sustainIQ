import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  SkipBack, 
  SkipForward, 
  Clock, 
  Flame, 
  Sparkles, 
  TrendingUp, 
  Milestone, 
  AlertOctagon, 
  CheckCircle2, 
  Calendar, 
  Layers, 
  Info,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { HISTORICAL_AND_OUTLOOK_PROJECTIONS } from '../data';

interface AreaYearScore {
  name: string;
  grade: 'A' | 'B' | 'C' | 'D';
  score: number;
  delta: number; // change from previous year
  coords: { x: number; y: number }; // Percentage position on map
}

interface YearData {
  year: number;
  cityScore: number;
  milestoneTitle: string;
  milestoneDesc: string;
  areas: AreaYearScore[];
}

const TIMELAPSE_DATA: YearData[] = [
  {
    year: 2018,
    cityScore: 42,
    milestoneTitle: '2018 — BELLANDUR LAKE FOAM CRISIS',
    milestoneDesc: 'Toxic chemical surfactant fires and lake foam spillover trigger NGT direct intervention and emergency drain monitoring.',
    areas: [
      { name: 'Jayanagar', grade: 'B', score: 62, delta: 0, coords: { x: 42, y: 64 } },
      { name: 'Malleshwaram', grade: 'C', score: 52, delta: 0, coords: { x: 36, y: 38 } },
      { name: 'HSR Layout', grade: 'C', score: 54, delta: 0, coords: { x: 62, y: 70 } },
      { name: 'Yelahanka', grade: 'C', score: 50, delta: 0, coords: { x: 50, y: 16 } },
      { name: 'Hebbal', grade: 'C', score: 46, delta: 0, coords: { x: 52, y: 30 } },
      { name: 'Koramangala', grade: 'C', score: 48, delta: 0, coords: { x: 54, y: 60 } },
      { name: 'Whitefield', grade: 'D', score: 38, delta: 0, coords: { x: 82, y: 46 } },
      { name: 'Bellandur', grade: 'D', score: 32, delta: 0, coords: { x: 68, y: 56 } }
    ]
  },
  {
    year: 2019,
    cityScore: 44,
    milestoneTitle: '2019 — CAAQMS SENSOR NETWORK EXPANSION',
    milestoneDesc: 'Continuous Ambient Air Quality Monitoring Stations installed across major tech hubs; baseline particulate data formalized.',
    areas: [
      { name: 'Jayanagar', grade: 'B', score: 64, delta: 2, coords: { x: 42, y: 64 } },
      { name: 'HSR Layout', grade: 'C', score: 57, delta: 3, coords: { x: 62, y: 70 } },
      { name: 'Malleshwaram', grade: 'C', score: 53, delta: 1, coords: { x: 36, y: 38 } },
      { name: 'Yelahanka', grade: 'C', score: 52, delta: 2, coords: { x: 50, y: 16 } },
      { name: 'Koramangala', grade: 'C', score: 49, delta: 1, coords: { x: 54, y: 60 } },
      { name: 'Hebbal', grade: 'C', score: 47, delta: 1, coords: { x: 52, y: 30 } },
      { name: 'Whitefield', grade: 'D', score: 39, delta: 1, coords: { x: 82, y: 46 } },
      { name: 'Bellandur', grade: 'D', score: 34, delta: 2, coords: { x: 68, y: 56 } }
    ]
  },
  {
    year: 2020,
    cityScore: 48,
    milestoneTitle: '2020 — COVID LOCKDOWN EFFECT',
    milestoneDesc: 'Air quality improved 35% during lockdown. AQI dropped below 50 for the first time in a decade.',
    areas: [
      { name: 'HSR Layout', grade: 'B', score: 69, delta: 12, coords: { x: 62, y: 70 } },
      { name: 'Jayanagar', grade: 'B', score: 72, delta: 8, coords: { x: 42, y: 64 } },
      { name: 'Yelahanka', grade: 'C', score: 60, delta: 10, coords: { x: 50, y: 16 } },
      { name: 'Malleshwaram', grade: 'C', score: 56, delta: 6, coords: { x: 36, y: 38 } },
      { name: 'Koramangala', grade: 'C', score: 58, delta: 9, coords: { x: 54, y: 60 } },
      { name: 'Hebbal', grade: 'C', score: 52, delta: 5, coords: { x: 52, y: 30 } },
      { name: 'Whitefield', grade: 'D', score: 45, delta: 6, coords: { x: 82, y: 46 } },
      { name: 'Bellandur', grade: 'D', score: 42, delta: 8, coords: { x: 68, y: 56 } }
    ]
  },
  {
    year: 2021,
    cityScore: 46,
    milestoneTitle: '2021 — POST-PANDEMIC REBOUND',
    milestoneDesc: 'Vehicular traffic returned to 92% of pre-pandemic density; diesel particulate emissions rebounded across Outer Ring Road.',
    areas: [
      { name: 'Jayanagar', grade: 'B', score: 68, delta: -4, coords: { x: 42, y: 64 } },
      { name: 'HSR Layout', grade: 'B', score: 65, delta: -4, coords: { x: 62, y: 70 } },
      { name: 'Yelahanka', grade: 'C', score: 57, delta: -3, coords: { x: 50, y: 16 } },
      { name: 'Malleshwaram', grade: 'C', score: 55, delta: -1, coords: { x: 36, y: 38 } },
      { name: 'Koramangala', grade: 'C', score: 54, delta: -4, coords: { x: 54, y: 60 } },
      { name: 'Hebbal', grade: 'C', score: 49, delta: -3, coords: { x: 52, y: 30 } },
      { name: 'Whitefield', grade: 'D', score: 42, delta: -3, coords: { x: 82, y: 46 } },
      { name: 'Bellandur', grade: 'D', score: 38, delta: -4, coords: { x: 68, y: 56 } }
    ]
  },
  {
    year: 2022,
    cityScore: 50,
    milestoneTitle: '2022 — SWM 3-WAY SEGREGATION BYLAWS',
    milestoneDesc: 'City solid waste bylaws enforced source segregation and empowered Dry Waste Collection Centers (DWCC) in southern wards.',
    areas: [
      { name: 'Jayanagar', grade: 'B', score: 72, delta: 4, coords: { x: 42, y: 64 } },
      { name: 'HSR Layout', grade: 'B', score: 70, delta: 5, coords: { x: 62, y: 70 } },
      { name: 'Malleshwaram', grade: 'C', score: 58, delta: 3, coords: { x: 36, y: 38 } },
      { name: 'Yelahanka', grade: 'C', score: 59, delta: 2, coords: { x: 50, y: 16 } },
      { name: 'Koramangala', grade: 'C', score: 57, delta: 3, coords: { x: 54, y: 60 } },
      { name: 'Hebbal', grade: 'C', score: 51, delta: 2, coords: { x: 52, y: 30 } },
      { name: 'Whitefield', grade: 'C', score: 45, delta: 3, coords: { x: 82, y: 46 } },
      { name: 'Bellandur', grade: 'D', score: 40, delta: 2, coords: { x: 68, y: 56 } }
    ]
  },
  {
    year: 2023,
    cityScore: 53,
    milestoneTitle: '2023 — METRO PURPLE LINE EXTENSION',
    milestoneDesc: 'Whitefield-KR Puram missing link connected, removing 120,000 personal vehicular trips along the ITPL tech corridor.',
    areas: [
      { name: 'Jayanagar', grade: 'A', score: 76, delta: 4, coords: { x: 42, y: 64 } },
      { name: 'HSR Layout', grade: 'B', score: 73, delta: 3, coords: { x: 62, y: 70 } },
      { name: 'Malleshwaram', grade: 'B', score: 63, delta: 5, coords: { x: 36, y: 38 } },
      { name: 'Yelahanka', grade: 'B', score: 62, delta: 3, coords: { x: 50, y: 16 } },
      { name: 'Koramangala', grade: 'B', score: 61, delta: 4, coords: { x: 54, y: 60 } },
      { name: 'Whitefield', grade: 'C', score: 52, delta: 7, coords: { x: 82, y: 46 } },
      { name: 'Hebbal', grade: 'C', score: 53, delta: 2, coords: { x: 52, y: 30 } },
      { name: 'Bellandur', grade: 'C', score: 44, delta: 4, coords: { x: 68, y: 56 } }
    ]
  },
  {
    year: 2024,
    cityScore: 57,
    milestoneTitle: '2024 — SUSTAINIQ PLATFORM & REAL-TIME SENSOR GRID',
    milestoneDesc: 'City administration initiates live telemetry synchronization with citizen blackspot grievance deduction penalties across 15 wards.',
    areas: [
      { name: 'Jayanagar', grade: 'A', score: 81, delta: 5, coords: { x: 42, y: 64 } },
      { name: 'HSR Layout', grade: 'A', score: 77, delta: 4, coords: { x: 62, y: 70 } },
      { name: 'Malleshwaram', grade: 'B', score: 68, delta: 5, coords: { x: 36, y: 38 } },
      { name: 'Yelahanka', grade: 'B', score: 66, delta: 4, coords: { x: 50, y: 16 } },
      { name: 'Koramangala', grade: 'B', score: 65, delta: 4, coords: { x: 54, y: 60 } },
      { name: 'Hebbal', grade: 'C', score: 57, delta: 4, coords: { x: 52, y: 30 } },
      { name: 'Whitefield', grade: 'C', score: 56, delta: 4, coords: { x: 82, y: 46 } },
      { name: 'Bellandur', grade: 'C', score: 48, delta: 4, coords: { x: 68, y: 56 } }
    ]
  },
  {
    year: 2025,
    cityScore: 62,
    milestoneTitle: '2025 — METRO PHASE 2B AIRPORT LINE TRIAL',
    milestoneDesc: 'Central Silk Board to KR Puram elevated line begins trial runs; diesel truck night-restriction enforced.',
    areas: [
      { name: 'Jayanagar', grade: 'A', score: 84, delta: 3, coords: { x: 42, y: 64 } },
      { name: 'HSR Layout', grade: 'A', score: 81, delta: 4, coords: { x: 62, y: 70 } },
      { name: 'Yelahanka', grade: 'A', score: 72, delta: 6, coords: { x: 50, y: 16 } },
      { name: 'Malleshwaram', grade: 'A', score: 72, delta: 4, coords: { x: 36, y: 38 } },
      { name: 'Koramangala', grade: 'B', score: 70, delta: 5, coords: { x: 54, y: 60 } },
      { name: 'Hebbal', grade: 'B', score: 64, delta: 7, coords: { x: 52, y: 30 } },
      { name: 'Whitefield', grade: 'B', score: 62, delta: 6, coords: { x: 82, y: 46 } },
      { name: 'Bellandur', grade: 'C', score: 55, delta: 7, coords: { x: 68, y: 56 } }
    ]
  },
  {
    year: 2026,
    cityScore: 68,
    milestoneTitle: '2026 — 100% STP LAKE ENCLOSURE',
    milestoneDesc: 'Full tertiary biological aeration active across Bellandur and Varthur lakes; foaming incidents drop to zero.',
    areas: [
      { name: 'Jayanagar', grade: 'A', score: 87, delta: 3, coords: { x: 42, y: 64 } },
      { name: 'HSR Layout', grade: 'A', score: 85, delta: 4, coords: { x: 62, y: 70 } },
      { name: 'Yelahanka', grade: 'A', score: 78, delta: 6, coords: { x: 50, y: 16 } },
      { name: 'Malleshwaram', grade: 'A', score: 76, delta: 4, coords: { x: 36, y: 38 } },
      { name: 'Koramangala', grade: 'A', score: 75, delta: 5, coords: { x: 54, y: 60 } },
      { name: 'Hebbal', grade: 'B', score: 70, delta: 6, coords: { x: 52, y: 30 } },
      { name: 'Whitefield', grade: 'B', score: 68, delta: 6, coords: { x: 82, y: 46 } },
      { name: 'Bellandur', grade: 'B', score: 64, delta: 9, coords: { x: 68, y: 56 } }
    ]
  },
  {
    year: 2027,
    cityScore: 74,
    milestoneTitle: '2027 — URBAN MIYAWAKI FOREST BELT',
    milestoneDesc: '1.2 million native micro-forest saplings planted along peri-urban highways, lowering local heat island by 1.8°C.',
    areas: [
      { name: 'Jayanagar', grade: 'A', score: 89, delta: 2, coords: { x: 42, y: 64 } },
      { name: 'HSR Layout', grade: 'A', score: 88, delta: 3, coords: { x: 62, y: 70 } },
      { name: 'Yelahanka', grade: 'A', score: 83, delta: 5, coords: { x: 50, y: 16 } },
      { name: 'Malleshwaram', grade: 'A', score: 80, delta: 4, coords: { x: 36, y: 38 } },
      { name: 'Koramangala', grade: 'A', score: 79, delta: 4, coords: { x: 54, y: 60 } },
      { name: 'Hebbal', grade: 'A', score: 76, delta: 6, coords: { x: 52, y: 30 } },
      { name: 'Whitefield', grade: 'A', score: 74, delta: 6, coords: { x: 82, y: 46 } },
      { name: 'Bellandur', grade: 'A', score: 72, delta: 8, coords: { x: 68, y: 56 } }
    ]
  },
  {
    year: 2028,
    cityScore: 80,
    milestoneTitle: '2028 — CIRCULAR DECENTRALIZED WASTE ECONOMY',
    milestoneDesc: 'In-ward bio-methanation and decentralized composting divert 85% of municipal wet waste away from landfills.',
    areas: [
      { name: 'Jayanagar', grade: 'A', score: 92, delta: 3, coords: { x: 42, y: 64 } },
      { name: 'HSR Layout', grade: 'A', score: 91, delta: 3, coords: { x: 62, y: 70 } },
      { name: 'Yelahanka', grade: 'A', score: 87, delta: 4, coords: { x: 50, y: 16 } },
      { name: 'Malleshwaram', grade: 'A', score: 84, delta: 4, coords: { x: 36, y: 38 } },
      { name: 'Koramangala', grade: 'A', score: 83, delta: 4, coords: { x: 54, y: 60 } },
      { name: 'Hebbal', grade: 'A', score: 81, delta: 5, coords: { x: 52, y: 30 } },
      { name: 'Bellandur', grade: 'A', score: 79, delta: 7, coords: { x: 68, y: 56 } },
      { name: 'Whitefield', grade: 'A', score: 78, delta: 4, coords: { x: 82, y: 46 } }
    ]
  },
  {
    year: 2029,
    cityScore: 86,
    milestoneTitle: '2029 — SUBURBAN RAIL SYSTEM (K-RIDE) ONLINE',
    milestoneDesc: 'Commuter rail connecting Devanahalli, Hosur, and Tumakuru operational; freight transit shifted out of urban core.',
    areas: [
      { name: 'Jayanagar', grade: 'A', score: 94, delta: 2, coords: { x: 42, y: 64 } },
      { name: 'HSR Layout', grade: 'A', score: 93, delta: 2, coords: { x: 62, y: 70 } },
      { name: 'Yelahanka', grade: 'A', score: 90, delta: 3, coords: { x: 50, y: 16 } },
      { name: 'Malleshwaram', grade: 'A', score: 88, delta: 4, coords: { x: 36, y: 38 } },
      { name: 'Koramangala', grade: 'A', score: 87, delta: 4, coords: { x: 54, y: 60 } },
      { name: 'Hebbal', grade: 'A', score: 86, delta: 5, coords: { x: 52, y: 30 } },
      { name: 'Bellandur', grade: 'A', score: 84, delta: 5, coords: { x: 68, y: 56 } },
      { name: 'Whitefield', grade: 'A', score: 83, delta: 5, coords: { x: 82, y: 46 } }
    ]
  },
  {
    year: 2030,
    cityScore: 92,
    milestoneTitle: '2030 — SUSTAINIQ NET-ZERO STANDARD ACHIEVED',
    milestoneDesc: 'Core wards achieve 45% canopy cover, clean lake cascades, and >80% non-motorized/electric commute share.',
    areas: [
      { name: 'Jayanagar', grade: 'A', score: 96, delta: 2, coords: { x: 42, y: 64 } },
      { name: 'HSR Layout', grade: 'A', score: 95, delta: 2, coords: { x: 62, y: 70 } },
      { name: 'Yelahanka', grade: 'A', score: 93, delta: 3, coords: { x: 50, y: 16 } },
      { name: 'Malleshwaram', grade: 'A', score: 91, delta: 3, coords: { x: 36, y: 38 } },
      { name: 'Koramangala', grade: 'A', score: 90, delta: 3, coords: { x: 54, y: 60 } },
      { name: 'Hebbal', grade: 'A', score: 89, delta: 3, coords: { x: 52, y: 30 } },
      { name: 'Bellandur', grade: 'A', score: 88, delta: 4, coords: { x: 68, y: 56 } },
      { name: 'Whitefield', grade: 'A', score: 87, delta: 4, coords: { x: 82, y: 46 } }
    ]
  }
];

export const Outlook2030View: React.FC = () => {
  // Current active year in the playback (default 2020 as in reference image)
  const [currentYear, setCurrentYear] = useState<number>(2020);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<1 | 2 | 4>(1);
  const [hoveredArea, setHoveredArea] = useState<string | null>(null);

  const years = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030];

  const activeYearData = useMemo(() => {
    return TIMELAPSE_DATA.find(d => d.year === currentYear) || TIMELAPSE_DATA[2];
  }, [currentYear]);

  // Handle Playback Interval
  useEffect(() => {
    if (!isPlaying) return;

    const intervalTime = 1600 / speed;
    const timer = setInterval(() => {
      setCurrentYear(prevYear => {
        if (prevYear >= 2030) {
          setIsPlaying(false);
          return 2030;
        }
        return prevYear + 1;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [isPlaying, speed]);

  const handleTogglePlay = () => {
    if (currentYear >= 2030) {
      setCurrentYear(2018);
    }
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentYear(2018);
  };

  const handlePrevYear = () => {
    setCurrentYear(prev => Math.max(2018, prev - 1));
  };

  const handleNextYear = () => {
    setCurrentYear(prev => Math.min(2030, prev + 1));
  };

  // Calculate timeline progress percentage
  const minYear = 2018;
  const maxYear = 2030;
  const progressPct = ((currentYear - minYear) / (maxYear - minYear)) * 100;

  // Grade color badges
  const getGradeBadge = (grade: 'A' | 'B' | 'C' | 'D') => {
    switch (grade) {
      case 'A':
        return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40';
      case 'B':
        return 'bg-lime-500/20 text-lime-400 border border-lime-500/40';
      case 'C':
        return 'bg-amber-500/20 text-amber-400 border border-amber-500/40';
      case 'D':
        return 'bg-rose-500/20 text-rose-400 border border-rose-500/40';
    }
  };

  const getScoreBarColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 65) return 'bg-lime-400';
    if (score >= 50) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Time-Lapse Top Header */}
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-teal-400 shadow-md shrink-0 mt-0.5">
          <Clock className="w-5 h-5 text-teal-400" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Time-Lapse Visualization
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Watch Bangalore's sustainability evolve from 2018 to 2030 with animated playback
          </p>
        </div>
      </div>

      {/* Main Time-Lapse Player Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#0c101a] border border-slate-800 shadow-2xl flex flex-col items-center justify-center relative overflow-hidden">
        {/* Big Glow Year Display */}
        <div className="text-center my-2 select-none">
          <div className="text-6xl sm:text-7xl font-black tracking-tight text-amber-500 drop-shadow-[0_0_24px_rgba(245,158,11,0.3)] leading-none">
            {currentYear}
          </div>
          <div className="mt-2 text-sm font-semibold text-slate-300 flex items-center justify-center gap-1.5">
            <span className="text-slate-400">City Score:</span>
            <span className="text-amber-400 font-bold text-base">{activeYearData.cityScore}</span>
          </div>
        </div>

        {/* Timeline Slider Track */}
        <div className="w-full max-w-4xl mt-6 px-2">
          {/* Year Ticks */}
          <div className="flex justify-between items-center text-[11px] text-slate-400 mb-2 font-mono">
            {years.map(y => (
              <button
                key={y}
                type="button"
                onClick={() => setCurrentYear(y)}
                className={`transition-colors cursor-pointer ${
                  y === currentYear 
                    ? 'text-amber-400 font-bold scale-110' 
                    : 'hover:text-slate-200'
                }`}
              >
                {y}
              </button>
            ))}
          </div>

          {/* Interactive Progress Bar */}
          <div 
            className="relative w-full h-2.5 bg-slate-800 rounded-full cursor-pointer overflow-visible"
            onClick={e => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const ratio = Math.max(0, Math.min(1, clickX / rect.width));
              const targetYear = Math.round(minYear + ratio * (maxYear - minYear));
              setCurrentYear(targetYear);
            }}
          >
            {/* Orange Filled Elapsed Track */}
            <div 
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-amber-600 to-amber-400 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
            {/* Draggable Thumb Indicator */}
            <div 
              className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-amber-500 shadow-md transition-all duration-300 -ml-2 pointer-events-none"
              style={{ left: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Controls Row */}
        <div className="flex items-center justify-center gap-3 mt-7">
          {/* Reset button */}
          <button
            onClick={handleReset}
            title="Reset to 2018"
            className="p-2.5 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Step Back button */}
          <button
            onClick={handlePrevYear}
            disabled={currentYear <= 2018}
            title="Previous Year"
            className="p-2.5 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-40 transition-colors"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          {/* Large Amber Play / Pause Button */}
          <button
            onClick={handleTogglePlay}
            title={isPlaying ? 'Pause' : 'Play Time-Lapse'}
            className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold shadow-lg shadow-amber-500/30 flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-slate-950" />
            ) : (
              <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
            )}
          </button>

          {/* Step Forward button */}
          <button
            onClick={handleNextYear}
            disabled={currentYear >= 2030}
            title="Next Year"
            className="p-2.5 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-40 transition-colors"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          {/* Speed Selectors: 1x, 2x, 4x */}
          <div className="flex items-center gap-1 ml-2 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            {([1, 2, 4] as const).map(s => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  speed === s
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Milestone / Event Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#0c101a] border border-indigo-900/40 shadow-xl space-y-1">
        <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
          <span>{activeYearData.milestoneTitle}</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 pl-4 leading-relaxed">
          {activeYearData.milestoneDesc}
        </p>
      </div>

      {/* 2-Column Section: Zone Heat Map & Area Scores */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Zone Heat Map */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-[#0c101a] border border-slate-800 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <span className="text-emerald-400">
                <Layers className="w-4 h-4" />
              </span>
              <span>Zone Heat Map — {currentYear}</span>
            </div>
            <span className="text-[11px] text-slate-500 font-mono">
              Spatial Telemetry
            </span>
          </div>

          {/* Spatial Grid Coordinate Canvas */}
          <div className="relative w-full h-80 sm:h-96 bg-slate-950/90 rounded-xl border border-slate-850 overflow-hidden flex items-center justify-center">
            {/* Subtle Grid Lines */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b18_1px,transparent_1px),linear-gradient(to_bottom,#1e293b18_1px,transparent_1px)] bg-[size:28px_28px]" />

            {/* Concentric Coordinate Axis */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-48 h-48 rounded-full border border-slate-800/40" />
              <div className="absolute w-72 h-72 rounded-full border border-slate-800/30" />
            </div>

            {/* Glowing Hotspots for Each Area */}
            {activeYearData.areas.map(area => {
              const isHovered = hoveredArea === area.name;
              const intensity = area.score / 100;
              const glowColor = area.score >= 75 
                ? 'rgba(16, 185, 129, 0.5)' 
                : area.score >= 55 
                ? 'rgba(245, 158, 11, 0.55)' 
                : 'rgba(244, 63, 94, 0.6)';

              return (
                <div
                  key={area.name}
                  style={{
                    left: `${area.coords.x}%`,
                    top: `${area.coords.y}%`,
                  }}
                  onMouseEnter={() => setHoveredArea(area.name)}
                  onMouseLeave={() => setHoveredArea(null)}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform duration-300 hover:scale-125 z-10 group"
                >
                  {/* Outer Pulsing Glow Halo */}
                  <div 
                    className="absolute -inset-3 rounded-full blur-md opacity-70 animate-pulse pointer-events-none"
                    style={{ backgroundColor: glowColor }}
                  />
                  {/* Core Node Dot */}
                  <div className="relative w-4 h-4 rounded-full bg-slate-950 border-2 border-amber-400 flex items-center justify-center shadow-lg">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                  </div>

                  {/* Node Name Label */}
                  <div className={`mt-1 text-[10px] whitespace-nowrap font-semibold text-center transition-all ${
                    isHovered ? 'text-white scale-110' : 'text-slate-400'
                  }`}>
                    {area.name}
                  </div>

                  {/* Tooltip on Hover */}
                  {isHovered && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-white shadow-xl whitespace-nowrap z-30 pointer-events-none">
                      <div className="font-bold">{area.name}</div>
                      <div className="text-amber-400">Score: {area.score}/100 ({area.grade})</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Hover over nodes to inspect localized ward heat index</span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span>Telemetry Node</span>
            </span>
          </div>
        </div>

        {/* Right Column: Area Scores */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-[#0c101a] border border-slate-800 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm font-bold text-white">
                Area Scores — {currentYear}
              </div>
              <span className="text-[11px] text-slate-500">
                Click area for details
              </span>
            </div>

            {/* Ranked List of Areas */}
            <div className="space-y-3 overflow-y-auto max-h-96 pr-1 scrollbar-none">
              {activeYearData.areas.map((area, idx) => {
                const isHovered = hoveredArea === area.name;
                const isPositiveDelta = area.delta > 0;
                const isNeutralDelta = area.delta === 0;

                return (
                  <div
                    key={area.name}
                    onMouseEnter={() => setHoveredArea(area.name)}
                    onMouseLeave={() => setHoveredArea(null)}
                    className={`p-3 rounded-xl transition-all cursor-pointer ${
                      isHovered 
                        ? 'bg-slate-900/90 border border-amber-500/40 shadow-md' 
                        : 'bg-slate-950/60 border border-slate-850 hover:border-slate-750'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-slate-500 w-5">
                          #{idx + 1}
                        </span>
                        <span className="text-xs font-bold text-white">
                          {area.name}
                        </span>
                        <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${getGradeBadge(area.grade)}`}>
                          {area.grade}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-white font-mono">
                          {area.score}
                        </span>
                        {area.delta !== 0 && (
                          <span className={`text-[11px] font-bold font-mono ${
                            isPositiveDelta ? 'text-emerald-400' : 'text-rose-400'
                          }`}>
                            {isPositiveDelta ? `+${area.delta}` : area.delta}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Horizontal Progress Bar */}
                    <div className="w-full h-1.5 bg-slate-850 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${getScoreBarColor(area.score)}`}
                        style={{ width: `${area.score}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-850 text-xs text-slate-400 flex items-center justify-between">
            <span>Overall Bengaluru City Aggregate:</span>
            <span className="text-amber-400 font-bold">{activeYearData.cityScore} / 100</span>
          </div>
        </div>
      </div>

      {/* Long-Term Trajectory Area Chart Modeling (2018 - 2030) */}
      <div className="p-6 rounded-2xl bg-[#0c101a] border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Full Predictive Decarbonization Horizon (2018 - 2030)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Comparative forecast of aggressive systemic reform vs business-as-usual (BAU) stagnation
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              SustainIQ Optimal: 92.4
            </span>
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
              BAU Baseline: 62.0
            </span>
          </div>
        </div>

        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={HISTORICAL_AND_OUTLOOK_PROJECTIONS} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSustainIQ" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                </linearGradient>
                <linearGradient id="colorModerate" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.0}/>
                </linearGradient>
                <linearGradient id="colorBAU" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#64748b" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#64748b" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="year" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis domain={[35, 100]} stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#090d16', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Area 
                type="monotone" 
                name="SustainIQ Accelerated Green (Optimal)" 
                dataKey="sustainiq" 
                stroke="#10b981" 
                strokeWidth={2.5}
                fillOpacity={1} 
                fill="url(#colorSustainIQ)" 
              />
              <Area 
                type="monotone" 
                name="Moderate Municipal Reforms" 
                dataKey="moderate" 
                stroke="#0ea5e9" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorModerate)" 
              />
              <Area 
                type="monotone" 
                name="Business As Usual (BAU Stagnation)" 
                dataKey="bau" 
                stroke="#64748b" 
                strokeWidth={1.5}
                strokeDasharray="4 4"
                fillOpacity={1} 
                fill="url(#colorBAU)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
