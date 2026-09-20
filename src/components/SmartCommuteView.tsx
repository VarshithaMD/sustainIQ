import React, { useState, useMemo } from 'react';
import { 
  Train, 
  Bus, 
  Zap, 
  Car, 
  Clock, 
  Leaf, 
  ShieldAlert, 
  IndianRupee, 
  ArrowRight, 
  Award, 
  Compass, 
  ArrowLeftRight, 
  MapPin, 
  Navigation, 
  Info,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Sparkles
} from 'lucide-react';
import { COMMUTE_CORRIDORS } from '../data';
import { CommuteMode } from '../types';

interface CityHub {
  id: string;
  name: string;
  category: 'Tech Corridor' | 'Central Hub' | 'Residential Zone' | 'North' | 'South' | 'East' | 'West';
  lat: number;
  lng: number;
  metroAvailable: boolean;
  busCorridor: string;
}

const CITY_LOCATIONS: CityHub[] = [
  { id: 'whitefield', name: 'Whitefield (Kadugodi/ITPB)', category: 'Tech Corridor', lat: 12.9698, lng: 77.7500, metroAvailable: true, busCorridor: 'Purple Line / 500D' },
  { id: 'mg_road', name: 'MG Road / CBD (Central)', category: 'Central Hub', lat: 12.9756, lng: 77.6066, metroAvailable: true, busCorridor: 'Purple & Green Interchange' },
  { id: 'electronic_city', name: 'Electronic City Phase 1', category: 'Tech Corridor', lat: 12.8399, lng: 77.6770, metroAvailable: true, busCorridor: 'Yellow Line / Hosur Elevated' },
  { id: 'koramangala', name: 'Koramangala 5th Block', category: 'South', lat: 12.9352, lng: 77.6245, metroAvailable: false, busCorridor: 'KBS-3A / Intermediate Ring' },
  { id: 'hebbal', name: 'Hebbal Flyover / Junction', category: 'North', lat: 13.0358, lng: 77.5970, metroAvailable: true, busCorridor: 'Airport Expressway / ORR' },
  { id: 'indiranagar', name: 'Indiranagar 100ft Road', category: 'East', lat: 12.9784, lng: 77.6408, metroAvailable: true, busCorridor: 'Purple Line / CMH Road' },
  { id: 'hsr_layout', name: 'HSR Layout (Sector 1-7)', category: 'South', lat: 12.9121, lng: 77.6446, metroAvailable: false, busCorridor: 'ORR Bus Priority / 500D' },
  { id: 'btm_layout', name: 'BTM Layout (Udupi Garden)', category: 'South', lat: 12.9166, lng: 77.6101, metroAvailable: true, busCorridor: 'Yellow Line / Outer Ring' },
  { id: 'jayanagar', name: 'Jayanagar 4th Block', category: 'South', lat: 12.9308, lng: 77.5838, metroAvailable: true, busCorridor: 'Green Line / South Boulevard' },
  { id: 'malleshwaram', name: 'Malleshwaram (8th Cross)', category: 'West', lat: 13.0031, lng: 77.5643, metroAvailable: true, busCorridor: 'Green Line / Sampige Road' },
  { id: 'bellandur', name: 'Bellandur EcoSpace (ORR)', category: 'Tech Corridor', lat: 12.9304, lng: 77.6784, metroAvailable: false, busCorridor: 'ORR 500 Series' },
  { id: 'yelahanka', name: 'Yelahanka Old Town', category: 'North', lat: 13.1007, lng: 77.5963, metroAvailable: true, busCorridor: 'Airport Line (Phase 2B) / NH44' },
  { id: 'manyata', name: 'Manyata Tech Park (Nagawara)', category: 'Tech Corridor', lat: 13.0475, lng: 77.6197, metroAvailable: false, busCorridor: 'Blue Line Works / ORR' },
  { id: 'majestic', name: 'Majestic / KSR Railway Station', category: 'Central Hub', lat: 12.9767, lng: 77.5713, metroAvailable: true, busCorridor: 'Kempegowda Intermodal Bus & Metro' },
  { id: 'domlur', name: 'Domlur / EGL Tech Park', category: 'East', lat: 12.9609, lng: 77.6387, metroAvailable: false, busCorridor: 'Airport Road / Inner Ring' },
  { id: 'rajajinagar', name: 'Rajajinagar 1st Block', category: 'West', lat: 12.9915, lng: 77.5524, metroAvailable: true, busCorridor: 'Green Line Metro' }
];

// Corridors preset shortcuts
const POPULAR_PRESETS = [
  { name: 'Whitefield ↔ MG Road', from: 'whitefield', to: 'mg_road' },
  { name: 'Electronic City ↔ Koramangala', from: 'electronic_city', to: 'koramangala' },
  { name: 'Hebbal ↔ Indiranagar', from: 'hebbal', to: 'indiranagar' },
  { name: 'HSR Layout ↔ Manyata', from: 'hsr_layout', to: 'manyata' },
  { name: 'BTM Layout ↔ Whitefield', from: 'btm_layout', to: 'whitefield' },
  { name: 'Jayanagar ↔ Malleshwaram', from: 'jayanagar', to: 'malleshwaram' },
];

// Helper to calculate approximate driving distance between two points in km
function calculateDistanceKm(loc1: CityHub, loc2: CityHub): number {
  if (loc1.id === loc2.id) return 3.2; // Local neighborhood trip
  
  // Haversine formula
  const R = 6371; // km
  const dLat = ((loc2.lat - loc1.lat) * Math.PI) / 180;
  const dLon = ((loc2.lng - loc1.lng) * Math.PI) / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((loc1.lat * Math.PI) / 180) * Math.cos((loc2.lat * Math.PI) / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const straightLine = R * c;
  
  // Bengaluru road detour factor ~1.38
  return Math.round(straightLine * 1.38 * 10) / 10;
}

export const SmartCommuteView: React.FC = () => {
  const [fromId, setFromId] = useState<string>('whitefield');
  const [toId, setToId] = useState<string>('mg_road');
  const [selectedModeId, setSelectedModeId] = useState<string>('metro_walk');

  // Handle swap
  const handleSwap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  const fromLocation = useMemo(() => {
    return CITY_LOCATIONS.find(l => l.id === fromId) || CITY_LOCATIONS[0];
  }, [fromId]);

  const toLocation = useMemo(() => {
    return CITY_LOCATIONS.find(l => l.id === toId) || CITY_LOCATIONS[1];
  }, [toId]);

  // Distance computation
  const distanceKm = useMemo(() => {
    return calculateDistanceKm(fromLocation, toLocation);
  }, [fromLocation, toLocation]);

  // Check if predefined exact corridor matches
  const predefinedCorridor = useMemo(() => {
    return COMMUTE_CORRIDORS.find(c => 
      (c.from.toLowerCase().includes(fromLocation.name.split(' ')[0].toLowerCase()) && 
       c.to.toLowerCase().includes(toLocation.name.split(' ')[0].toLowerCase())) ||
      (c.to.toLowerCase().includes(fromLocation.name.split(' ')[0].toLowerCase()) && 
       c.from.toLowerCase().includes(toLocation.name.split(' ')[0].toLowerCase()))
    );
  }, [fromLocation, toLocation]);

  // Dynamically synthesized modes based on calculated distance
  const commuteModes: CommuteMode[] = useMemo(() => {
    if (predefinedCorridor) {
      return predefinedCorridor.modes;
    }

    // Dynamic calculation formula based on actual km
    const dist = distanceKm;

    // 1. Namma Metro + Walk / E-Feeder
    const metroSpeed = 26; // km/h
    const metroWalkTime = Math.max(18, Math.round((dist / metroSpeed) * 60) + 12);
    const metroCo2 = Math.round(dist * 0.011 * 100) / 100;
    const metroFare = Math.min(60, Math.max(20, Math.round(dist * 2.8 + 10)));
    const metroAqi = 24 + Math.round(Math.min(dist * 0.6, 14));
    const metroHighlights = [
      fromLocation.metroAvailable && toLocation.metroAvailable 
        ? 'Direct / rapid metro transfer across city corridor' 
        : 'Metro trunk line with electric feeder bus for last-mile',
      'Zero road-tailpipe greenhouse gas emissions',
      'Bypasses peak surface road chokepoints'
    ];

    // 2. BMTC Bus (Electric / Vajra AC)
    const busSpeed = 16; // km/h
    const busTime = Math.max(25, Math.round((dist / busSpeed) * 60) + 10);
    const busCo2 = Math.round(dist * 0.042 * 100) / 100;
    const busFare = Math.min(75, Math.max(15, Math.round(dist * 2.4 + 10)));
    const busAqi = 48 + Math.round(Math.min(dist * 0.9, 20));
    const busHighlights = [
      `Shared high-capacity transit via ${fromLocation.busCorridor}`,
      'Eligible for BMTC daily smart transit pass',
      'Subject to intermediate arterial junction delays'
    ];

    // 3. Electric Vehicle (EV Scooter / Cab)
    const evSpeed = 22; // km/h
    const evTime = Math.max(20, Math.round((dist / evSpeed) * 60) + 6);
    const evCo2 = Math.round(dist * 0.024 * 100) / 100;
    const evCost = Math.round(dist * 3.5 + 15);
    const evAqi = 65 + Math.round(Math.min(dist * 0.8, 18));
    const evHighlights = [
      'Personal clean mobility with zero localized tailpipe emissions',
      'Exposed to roadway particulate matter and tire dust',
      'Energy efficient motor regenerative braking'
    ];

    // 4. Solo Petrol / Diesel SUV Driving
    const carSpeed = 15; // heavy Bangalore traffic
    const carTime = Math.max(30, Math.round((dist / carSpeed) * 60) + 15);
    const carCo2 = Math.round(dist * 0.21 * 100) / 100;
    const carCost = Math.round(dist * 12.5 + 30);
    const carAqi = 62;
    const carHighlights = [
      `Generates ~${carCo2} kg greenhouse gas footprint`,
      `Estimated ${Math.round(dist * 1.5)} minutes spent idling at congested signals`,
      'Highest financial cost per commuter trip'
    ];

    return [
      {
        id: 'metro_walk',
        name: 'Namma Metro + Walk / E-Feeder',
        travelTimeMin: metroWalkTime,
        co2Kg: metroCo2,
        aqiExposure: metroAqi,
        calories: 110 + Math.round(dist * 2),
        ecoPoints: Math.round(dist * 2.4 + 15),
        costInr: metroFare,
        routeHighlights: metroHighlights
      },
      {
        id: 'bmtc_bus',
        name: 'BMTC Electric Bus (Vajra / EV)',
        travelTimeMin: busTime,
        co2Kg: busCo2,
        aqiExposure: busAqi,
        calories: 30,
        ecoPoints: Math.round(dist * 1.5 + 10),
        costInr: busFare,
        routeHighlights: busHighlights
      },
      {
        id: 'electric_vehicle',
        name: 'Electric Scooter / EV Cab',
        travelTimeMin: evTime,
        co2Kg: evCo2,
        aqiExposure: evAqi,
        calories: 18,
        ecoPoints: Math.round(dist * 1.1 + 5),
        costInr: evCost,
        routeHighlights: evHighlights
      },
      {
        id: 'petrol_car',
        name: 'Solo Petrol / Diesel Car Driving',
        travelTimeMin: carTime,
        co2Kg: carCo2,
        aqiExposure: carAqi,
        calories: 6,
        ecoPoints: 0,
        costInr: carCost,
        routeHighlights: carHighlights
      }
    ];
  }, [distanceKm, fromLocation, toLocation, predefinedCorridor]);

  const activeMode = commuteModes.find(m => m.id === selectedModeId) || commuteModes[0];
  const carMode = commuteModes.find(m => m.id === 'petrol_car') || commuteModes[commuteModes.length - 1];

  // Savings compared to solo car driving
  const co2SavedKg = Math.max(0, Math.round((carMode.co2Kg - activeMode.co2Kg) * 100) / 100);
  const timeSavedMin = carMode.travelTimeMin - activeMode.travelTimeMin;
  const moneySavedInr = Math.max(0, carMode.costInr - activeMode.costInr);

  const getModeIcon = (id: string) => {
    switch (id) {
      case 'metro_walk': return <Train className="w-5 h-5 text-emerald-400" />;
      case 'bmtc_bus': return <Bus className="w-5 h-5 text-sky-400" />;
      case 'electric_vehicle': return <Zap className="w-5 h-5 text-amber-400" />;
      default: return <Car className="w-5 h-5 text-rose-400" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold uppercase tracking-wider mb-2">
            <Compass className="w-3.5 h-3.5" />
            <span>Multimodal Green Transit Planner</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Smart Commute & Carbon Optimizer
          </h2>
          <p className="text-sm text-slate-400">
            Select or enter city origin and destination to compare travel duration, emission footprint, and transit savings across Bengaluru.
          </p>
        </div>

        {/* Real-time Distance Chip */}
        <div className="px-4 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-3 self-start sm:self-auto shadow-sm">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-mono font-bold text-xs">
            {distanceKm}
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Estimated Route</div>
            <div className="text-xs font-bold text-white font-mono">{distanceKm} km transit span</div>
          </div>
        </div>
      </div>

      {/* Origin & Destination Interactive Input Box */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#0c101a] border border-slate-800 shadow-xl space-y-4">
        <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <Navigation className="w-4 h-4 text-teal-400" />
          <span>Trip Route Selector (From & To City Corridors)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* FROM Dropdown / Input */}
          <div className="md:col-span-5 space-y-1.5">
            <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span>From (Origin Location / Ward)</span>
            </label>
            <div className="relative">
              <select
                id="commute-from-select"
                value={fromId}
                onChange={e => setFromId(e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl bg-slate-900 border border-slate-750 text-sm font-semibold text-white focus:outline-none focus:border-emerald-500 transition-colors appearance-none cursor-pointer"
              >
                {CITY_LOCATIONS.map(loc => (
                  <option key={loc.id} value={loc.id} className="bg-slate-900 text-white">
                    {loc.name} ({loc.category})
                  </option>
                ))}
              </select>
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-xs">
                ▼
              </div>
            </div>
          </div>

          {/* SWAP BUTTON */}
          <div className="md:col-span-2 flex justify-center pt-2 md:pt-5">
            <button
              type="button"
              onClick={handleSwap}
              title="Swap From and To locations"
              className="p-3 rounded-full bg-slate-850 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-transform hover:scale-105 active:scale-95 shadow-md flex items-center justify-center gap-1 group"
            >
              <ArrowLeftRight className="w-4 h-4 text-emerald-400 group-hover:rotate-180 transition-transform duration-300" />
              <span className="text-[11px] font-bold md:hidden">Swap Direction</span>
            </button>
          </div>

          {/* TO Dropdown / Input */}
          <div className="md:col-span-5 space-y-1.5">
            <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <span>To (Destination Location / Ward)</span>
            </label>
            <div className="relative">
              <select
                id="commute-to-select"
                value={toId}
                onChange={e => setToId(e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl bg-slate-900 border border-slate-750 text-sm font-semibold text-white focus:outline-none focus:border-emerald-500 transition-colors appearance-none cursor-pointer"
              >
                {CITY_LOCATIONS.map(loc => (
                  <option key={loc.id} value={loc.id} className="bg-slate-900 text-white">
                    {loc.name} ({loc.category})
                  </option>
                ))}
              </select>
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-xs">
                ▼
              </div>
            </div>
          </div>
        </div>

        {/* Quick Corridor Presets */}
        <div className="pt-2 border-t border-slate-850/80 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 mr-1 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Popular Corridors:</span>
          </span>
          {POPULAR_PRESETS.map(preset => {
            const isActive = (fromId === preset.from && toId === preset.to) || (fromId === preset.to && toId === preset.from);
            return (
              <button
                key={preset.name}
                type="button"
                onClick={() => {
                  setFromId(preset.from);
                  setToId(preset.to);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800 hover:border-slate-700'
                }`}
              >
                {preset.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Trip Route Summary Banner */}
      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-white flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{fromLocation.name}</span>
          </span>
          <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />
          <span className="font-bold text-white flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{toLocation.name}</span>
          </span>
        </div>
        <div className="flex items-center gap-3 text-slate-400">
          <span>Distance: <strong className="text-white font-mono">{distanceKm} km</strong></span>
          <span>•</span>
          <span className="text-emerald-400 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Metro / EV Corridor Available
          </span>
        </div>
      </div>

      {/* Mode Comparison Grid (4 Modes) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {commuteModes.map(mode => {
          const isSelected = mode.id === selectedModeId;
          return (
            <div
              key={mode.id}
              onClick={() => setSelectedModeId(mode.id)}
              className={`cursor-pointer p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-850/90 border-emerald-500 shadow-lg ring-1 ring-emerald-500/30'
                  : 'bg-[#0c101a] border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    {getModeIcon(mode.id)}
                  </span>
                  {mode.ecoPoints > 0 ? (
                    <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <Award className="w-3 h-3" />
                      +{mode.ecoPoints} Pts
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                      High Emission
                    </span>
                  )}
                </div>

                <h4 className="text-sm font-bold text-white mb-3">
                  {mode.name}
                </h4>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      Duration:
                    </span>
                    <span className="font-semibold text-slate-200 font-mono">{mode.travelTimeMin} min</span>
                  </div>

                  <div className="flex items-center justify-between text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Leaf className="w-3.5 h-3.5 text-emerald-400" />
                      CO₂ Footprint:
                    </span>
                    <span className={`font-semibold font-mono ${mode.co2Kg < 1 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {mode.co2Kg} kg
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                      Inhaled AQI Exposure:
                    </span>
                    <span className="font-semibold text-slate-200 font-mono">{mode.aqiExposure}/100</span>
                  </div>

                  <div className="flex items-center justify-between text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <IndianRupee className="w-3.5 h-3.5 text-slate-500" />
                      Trip Cost:
                    </span>
                    <span className="font-semibold text-slate-200 font-mono">₹{mode.costInr}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 space-y-1">
                <div className="text-slate-300 font-medium">{mode.routeHighlights[0]}</div>
                {mode.routeHighlights[1] && (
                  <div className="text-slate-500 text-[10px]">{mode.routeHighlights[1]}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Mode Savings Impact Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Personal Sustainability Dividend vs Solo Driving
            </span>
            <h3 className="text-xl font-bold text-white">
              Choosing {activeMode.name}
            </h3>
            <p className="text-xs text-slate-400 max-w-xl">
              Travelling from <strong className="text-slate-300">{fromLocation.name}</strong> to <strong className="text-slate-300">{toLocation.name}</strong> ({distanceKm} km) via sustainable transit avoids vehicular tailpipe exhaust while insulating your lungs during peak rush-hour gridlock.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 w-full md:w-auto">
            <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 text-center">
              <div className="text-[10px] uppercase font-semibold text-slate-400">CO₂ Avoided</div>
              <div className="text-xl font-extrabold text-emerald-400 mt-0.5 font-mono">
                {co2SavedKg} <span className="text-xs font-normal">kg</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 text-center">
              <div className="text-[10px] uppercase font-semibold text-slate-400">Time Delta</div>
              <div className={`text-xl font-extrabold mt-0.5 font-mono ${timeSavedMin >= 0 ? 'text-emerald-400' : 'text-slate-300'}`}>
                {timeSavedMin >= 0 ? `-${timeSavedMin}m` : `+${Math.abs(timeSavedMin)}m`}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 text-center">
              <div className="text-[10px] uppercase font-semibold text-slate-400">Money Saved</div>
              <div className="text-xl font-extrabold text-teal-400 mt-0.5 font-mono">
                ₹{moneySavedInr}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
