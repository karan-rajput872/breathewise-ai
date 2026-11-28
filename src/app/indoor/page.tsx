'use client';

import React, { useState } from 'react';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import { calculateCADRRequirements } from '../../lib/calculators/cadr';
import {
  Home,
  Fan,
  Sparkles,
  AlertOctagon,
  Maximize2
} from 'lucide-react';

export default function IndoorPage() {
  const { aqiResult } = useAirData();
  const { profile } = useProfile();

  // Internal calculation units are stored consistently in feet to maintain exact physics
  const [lengthFt, setLengthFt] = useState<number>(16);
  const [widthFt, setWidthFt] = useState<number>(14);
  const [ceilingHeightFt, setCeilingHeightFt] = useState<number>(9);

  // Unit system toggle: 'imperial' (feet) or 'metric' (meters)
  const [unitSystem, setUnitSystem] = useState<'imperial' | 'metric'>('imperial');

  const [hasIndoorCooking, setHasIndoorCooking] = useState<boolean>(true);
  const [hasPets, setHasPets] = useState<boolean>(false);
  const [hasIncense, setHasIncense] = useState<boolean>(false);
  const [budgetTier, setBudgetTier] = useState<'low_cost' | 'moderate' | 'premium'>(profile.approximateBudgetLevel);

  const outdoorPollution = (aqiResult?.category as string) || 'Poor';

  const sources: ('cooking' | 'incense_smoke' | 'pets' | 'poor_sealing')[] = [];
  if (hasIndoorCooking) sources.push('cooking');
  if (hasPets) sources.push('pets');
  if (hasIncense) sources.push('incense_smoke');

  const cadrResults = calculateCADRRequirements({
    roomLengthFeet: lengthFt,
    roomWidthFeet: widthFt,
    ceilingHeightFeet: ceilingHeightFt,
    outdoorPollutionLevel: outdoorPollution === 'Severe' ? 'Severe' : (outdoorPollution === 'Very Poor' ? 'Very Poor' : 'Poor'),
    indoorPollutionSources: sources,
    budgetLevel: budgetTier,
  });

  // Conversion helpers: 1 ft = 0.3048 m, 1 sq ft = 0.092903 m²
  const lengthMeters = (lengthFt * 0.3048).toFixed(1);
  const widthMeters = (widthFt * 0.3048).toFixed(1);
  const heightMeters = (ceilingHeightFt * 0.3048).toFixed(1);
  const areaSqMeters = (cadrResults.roomAreaSqFt * 0.092903).toFixed(1);

  return (
    <div className="space-y-8">
      {/* Header Banner: Mission Control Habitation Biosphere & CADR Engineering */}
      <div className="mission-panel-glow hud-bracket rounded-3xl p-6 sm:p-8 space-y-3 relative overflow-hidden">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 telemetry-tag">
          <Home className="w-3.5 h-3.5 text-emerald-400" />
          <span>Mission Control • Indoor Habitation Biosphere & Air Engineering</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Indoor Air Engineering & Purifier Sizer
        </h1>

        <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
          Calculate the exact Clean Air Delivery Rate (CADR) required for your living space based on AHAM AC-1 and CPCB guidelines, with high-impact, non-ozone low-cost sealing interventions.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono text-emerald-300/80">
          <span>AIR CYCLES: 5.0 ACH TARGET</span>
          <span>•</span>
          <span>STANDARD: AHAM AC-1 / CPCB</span>
          <span>•</span>
          <span>FILTRATION: TRUE HEPA / NON-OZONE</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Room Dimension Modeler */}
        <div className="lg:col-span-5 mission-panel rounded-3xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Maximize2 className="w-4 h-4 text-emerald-400" />
              <span>Room Geometry</span>
            </h3>

            {/* Metric / Imperial Unit Switcher */}
            <div className="flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setUnitSystem('imperial')}
                className={`px-2.5 py-1 rounded-lg transition-all ${unitSystem === 'imperial'
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
                  }`}
              >
                Feet (ft)
              </button>
              <button
                type="button"
                onClick={() => setUnitSystem('metric')}
                className={`px-2.5 py-1 rounded-lg transition-all ${unitSystem === 'metric'
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
                  }`}
              >
                Meters (m)
              </button>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            {/* Dimensions */}
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>
                  Length:{' '}
                  <strong className="text-white">
                    {unitSystem === 'imperial' ? `${lengthFt} ft` : `${lengthMeters} m`}
                  </strong>
                </span>
                <span>
                  Width:{' '}
                  <strong className="text-white">
                    {unitSystem === 'imperial' ? `${widthFt} ft` : `${widthMeters} m`}
                  </strong>
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {unitSystem === 'imperial' ? (
                  <>
                    <input
                      type="range"
                      min="8"
                      max="35"
                      step="1"
                      aria-label="Room length"
                      value={lengthFt}
                      onChange={(e) => setLengthFt(Number(e.target.value))}
                      className="accent-emerald-400 w-full cursor-pointer"
                    />
                    <input
                      type="range"
                      min="8"
                      max="35"
                      step="1"
                      aria-label="Room width"
                      value={widthFt}
                      onChange={(e) => setWidthFt(Number(e.target.value))}
                      className="accent-emerald-400 w-full cursor-pointer"
                    />
                  </>
                ) : (
                  <>
                    <input
                      type="range"
                      min="2.4"
                      max="10.5"
                      step="0.1"
                      aria-label="Room length in meters"
                      value={lengthMeters}
                      onChange={(e) => setLengthFt(Math.round(Number(e.target.value) / 0.3048))}
                      className="accent-emerald-400 w-full cursor-pointer"
                    />
                    <input
                      type="range"
                      min="2.4"
                      max="10.5"
                      step="0.1"
                      aria-label="Room width in meters"
                      value={widthMeters}
                      onChange={(e) => setWidthFt(Math.round(Number(e.target.value) / 0.3048))}
                      className="accent-emerald-400 w-full cursor-pointer"
                    />
                  </>
                )}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>
                  Ceiling Height:{' '}
                  <strong className="text-white">
                    {unitSystem === 'imperial' ? `${ceilingHeightFt} ft` : `${heightMeters} m`}
                  </strong>
                </span>
                <span className="text-slate-400 font-mono">
                  Floor Area: {unitSystem === 'imperial' ? `${cadrResults.roomAreaSqFt} sq ft` : `${areaSqMeters} m²`}
                </span>
              </div>
              {unitSystem === 'imperial' ? (
                <input
                  type="range"
                  min="8"
                  max="14"
                  step="0.5"
                  aria-label="Ceiling height"
                  value={ceilingHeightFt}
                  onChange={(e) => setCeilingHeightFt(Number(e.target.value))}
                  className="accent-emerald-400 w-full cursor-pointer"
                />
              ) : (
                <input
                  type="range"
                  min="2.4"
                  max="4.2"
                  step="0.1"
                  aria-label="Ceiling height in meters"
                  value={heightMeters}
                  onChange={(e) => setCeilingHeightFt(Math.round(Number(e.target.value) / 0.3048))}
                  className="accent-emerald-400 w-full cursor-pointer"
                />
              )}
            </div>

            {/* Indoor Pollution Source Toggles */}
            <div className="border-t border-slate-800 pt-4 space-y-2">
              <span className="font-semibold text-slate-300 block mb-2">Active Indoor Emission Sources:</span>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-800/40 border border-slate-800 hover:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasIndoorCooking}
                  onChange={(e) => setHasIndoorCooking(e.target.checked)}
                  className="rounded text-emerald-500 focus:ring-emerald-400"
                />
                <div>
                  <span className="text-slate-200 font-medium block">Indoor Kitchen & Oil Frying</span>
                  <span className="text-[10px] text-slate-400">Generates ultra-fine aerosol and VOCs</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-800/40 border border-slate-800 hover:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPets}
                  onChange={(e) => setHasPets(e.target.checked)}
                  className="rounded text-emerald-500 focus:ring-emerald-400"
                />
                <div>
                  <span className="text-slate-200 font-medium block">Household Pets (Dogs/Cats)</span>
                  <span className="text-[10px] text-slate-400">Adds fur shed and airborne allergen load</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-800/40 border border-slate-800 hover:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasIncense}
                  onChange={(e) => setHasIncense(e.target.checked)}
                  className="rounded text-emerald-500 focus:ring-emerald-400"
                />
                <div>
                  <span className="text-slate-200 font-medium block">Incense, Agarbatti or Dhoop Sticks</span>
                  <span className="text-[10px] text-slate-400">Significant benzene and formaldehyde emitter</span>
                </div>
              </label>
            </div>

            {/* Budget Preference */}
            <div className="border-t border-slate-800 pt-4">
              <span className="font-semibold text-slate-300 block mb-2">Budget Target:</span>
              <div className="grid grid-cols-3 gap-2">
                {(['low_cost', 'moderate', 'premium'] as const).map((tier) => (
                  <button
                    key={tier}
                    onClick={() => setBudgetTier(tier)}
                    className={`py-2 px-2 text-center rounded-lg capitalize font-medium text-xs transition-all ${budgetTier === tier
                      ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                      : 'bg-slate-800/60 text-slate-400 hover:text-white border border-slate-700'
                      }`}
                  >
                    {tier.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: CADR Sizing & Recommendation Engine */}
        <div className="lg:col-span-7 space-y-6">
          {/* Purifier Sizing Card */}
          <div className="mission-panel hud-bracket rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs uppercase font-mono text-emerald-400 tracking-wider">
                  Engineered Filtration Target (AHAM AC-1)
                </span>
                <h3 className="text-xl font-bold text-white">Recommended Air Purifier Capacity</h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Fan className="w-5 h-5" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                <span className="text-[11px] text-slate-400">Required Clean Air Delivery Rate (CADR)</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-emerald-400">{cadrResults.recommendedCADRM3h}</span>
                  <span className="text-xs text-slate-300 font-semibold">m³ / hour</span>
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  Equivalent: <strong className="text-white">{cadrResults.recommendedCADRCfm} CFM</strong> (Cubic Feet / Min)
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                <span className="text-[11px] text-slate-400">Calculated Air Changes Per Hour (ACH)</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-teal-400">{cadrResults.targetACH}</span>
                  <span className="text-xs text-slate-300 font-semibold">Air Changes / hr</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  Estimated PM2.5 reduction:{' '}
                  <strong className="text-emerald-300">{cadrResults.estimatedPM25ReductionPercent}%</strong> in room
                </div>
              </div>
            </div>

            {/* Fan Speed & Placement Advice */}
            <div className="space-y-2 text-xs pt-1">
              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-slate-300">
                <strong className="text-emerald-400 mr-1">Fan Speed Protocol:</strong>
                {cadrResults.fanSpeedGuidance}
              </div>
              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-slate-300">
                <strong className="text-teal-400 mr-1">Optimal Placement:</strong>
                {cadrResults.purifierPlacementTip}
              </div>
            </div>
          </div>

          {/* Practical Low-Cost Interventions */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Affordable & Zero-Cost Sealing Interventions</span>
            </h4>

            <div className="grid grid-cols-1 gap-3 text-xs">
              {cadrResults.practicalLowCostInterventions.map((action, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5 hover:border-slate-700 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-xs">{action.title}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {action.costEstimate}
                    </span>
                  </div>
                  <p className="text-slate-300 text-[11px] leading-relaxed">{action.description}</p>
                  <p className="text-[10px] text-amber-300/80 italic">Caution: {action.caution}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Safety Warnings & Anti-Ozone Notice */}
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-300">
              <AlertOctagon className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Critical Health & Safety Rule (Non-Ozone Policy)</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-[11px] text-amber-200/90 leading-relaxed">
              {cadrResults.criticalSafetyWarnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
