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
      {/* Header Banner */}
      <div className="bw-card p-6 sm:p-8 space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-medium">
          <Home className="w-3.5 h-3.5 text-teal-700" />
          <span>Indoor air &amp; filtration guide</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-[#0f172a] tracking-tight">
          Indoor Air &amp; Purifier Sizer
        </h1>

        <p className="text-sm text-[#475569] max-w-3xl leading-relaxed">
          Estimate the Clean Air Delivery Rate (CADR) needed for your room based on AHAM AC-1 sizing guidelines, along with practical low-cost sealing and ventilation steps.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#475569]">
          <span className="px-2.5 py-1 rounded-full bg-[#f3f2ee] border border-[#e2e8f0]">Target: 5.0 air changes/hr</span>
          <span className="px-2.5 py-1 rounded-full bg-[#f3f2ee] border border-[#e2e8f0]">Reference: AHAM AC-1</span>
          <span className="px-2.5 py-1 rounded-full bg-[#f3f2ee] border border-[#e2e8f0]">True HEPA / Non-ozone</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Room Dimension Modeler */}
        <div className="lg:col-span-5 bw-card p-6 space-y-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#0f172a] flex items-center gap-2">
              <Maximize2 className="w-4 h-4 text-[#0f766e]" />
              <span>Room dimensions</span>
            </h2>

            {/* Metric / Imperial Unit Switcher */}
            <div className="flex items-center p-1 rounded-xl bg-[#f3f2ee] border border-[#e2e8f0] text-xs font-medium">
              <button
                type="button"
                onClick={() => setUnitSystem('imperial')}
                className={`px-2.5 py-1 rounded-lg transition-all ${unitSystem === 'imperial'
                  ? 'bg-[#0f766e] text-white font-semibold shadow-sm'
                  : 'text-[#475569] hover:text-[#0f172a]'
                  }`}
              >
                Feet (ft)
              </button>
              <button
                type="button"
                onClick={() => setUnitSystem('metric')}
                className={`px-2.5 py-1 rounded-lg transition-all ${unitSystem === 'metric'
                  ? 'bg-[#0f766e] text-white font-semibold shadow-sm'
                  : 'text-[#475569] hover:text-[#0f172a]'
                  }`}
              >
                Meters (m)
              </button>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            {/* Dimensions */}
            <div>
              <div className="flex justify-between text-[#475569] mb-1.5">
                <span>
                  Length:{' '}
                  <strong className="text-[#0f172a]">
                    {unitSystem === 'imperial' ? `${lengthFt} ft` : `${lengthMeters} m`}
                  </strong>
                </span>
                <span>
                  Width:{' '}
                  <strong className="text-[#0f172a]">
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
                      className="accent-[#0f766e] w-full cursor-pointer"
                    />
                    <input
                      type="range"
                      min="8"
                      max="35"
                      step="1"
                      aria-label="Room width"
                      value={widthFt}
                      onChange={(e) => setWidthFt(Number(e.target.value))}
                      className="accent-[#0f766e] w-full cursor-pointer"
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
                      className="accent-[#0f766e] w-full cursor-pointer"
                    />
                    <input
                      type="range"
                      min="2.4"
                      max="10.5"
                      step="0.1"
                      aria-label="Room width in meters"
                      value={widthMeters}
                      onChange={(e) => setWidthFt(Math.round(Number(e.target.value) / 0.3048))}
                      className="accent-[#0f766e] w-full cursor-pointer"
                    />
                  </>
                )}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[#475569] mb-1.5">
                <span>
                  Ceiling height:{' '}
                  <strong className="text-[#0f172a]">
                    {unitSystem === 'imperial' ? `${ceilingHeightFt} ft` : `${heightMeters} m`}
                  </strong>
                </span>
                <span className="text-[#475569]">
                  Floor area: {unitSystem === 'imperial' ? `${cadrResults.roomAreaSqFt} sq ft` : `${areaSqMeters} m²`}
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
                  className="accent-[#0f766e] w-full cursor-pointer"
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
                  className="accent-[#0f766e] w-full cursor-pointer"
                />
              )}
            </div>

            {/* Indoor Pollution Source Toggles */}
            <div className="border-t border-[#e2e8f0] pt-4 space-y-2">
              <span className="font-semibold text-[#0f172a] block mb-2">Indoor sources in this room:</span>

              <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#f3f2ee]/60 border border-[#e2e8f0] hover:border-teal-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasIndoorCooking}
                  onChange={(e) => setHasIndoorCooking(e.target.checked)}
                  className="rounded text-[#0f766e] focus:ring-[#0f766e]"
                />
                <div>
                  <span className="text-[#0f172a] font-medium block">Indoor cooking &amp; oil frying</span>
                  <span className="text-[11px] text-[#475569]">Generates fine particles and cooking vapors</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#f3f2ee]/60 border border-[#e2e8f0] hover:border-teal-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPets}
                  onChange={(e) => setHasPets(e.target.checked)}
                  className="rounded text-[#0f766e] focus:ring-[#0f766e]"
                />
                <div>
                  <span className="text-[#0f172a] font-medium block">Household pets (dogs or cats)</span>
                  <span className="text-[11px] text-[#475569]">Adds dander and airborne hair load</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#f3f2ee]/60 border border-[#e2e8f0] hover:border-teal-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasIncense}
                  onChange={(e) => setHasIncense(e.target.checked)}
                  className="rounded text-[#0f766e] focus:ring-[#0f766e]"
                />
                <div>
                  <span className="text-[#0f172a] font-medium block">Incense, agarbatti, or dhoop sticks</span>
                  <span className="text-[11px] text-[#475569]">Adds smoke particles and volatile compounds</span>
                </div>
              </label>
            </div>

            {/* Budget Preference */}
            <div className="border-t border-[#e2e8f0] pt-4">
              <span className="font-semibold text-[#0f172a] block mb-2">Budget preference:</span>
              <div className="grid grid-cols-3 gap-2">
                {(['low_cost', 'moderate', 'premium'] as const).map((tier) => (
                  <button
                    key={tier}
                    onClick={() => setBudgetTier(tier)}
                    className={`py-2 px-2 text-center rounded-xl capitalize font-medium text-xs transition-all ${budgetTier === tier
                      ? 'bg-[#0f766e] text-white font-semibold shadow-sm'
                      : 'bg-[#f3f2ee] text-[#475569] hover:text-[#0f172a] border border-[#e2e8f0]'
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
          <div className="bw-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#e2e8f0] pb-3">
              <div>
                <span className="text-xs font-medium text-[#0f766e]">
                  Recommended sizing (AHAM AC-1)
                </span>
                <h2 className="text-xl font-bold text-[#0f172a]">Air Purifier Capacity</h2>
              </div>
              <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-[#0f766e]">
                <Fan className="w-5 h-5" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#f3f2ee]/70 border border-[#e2e8f0] space-y-1">
                <span className="text-xs text-[#475569]">Required Clean Air Delivery Rate (CADR)</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-[#0f766e]">{cadrResults.recommendedCADRM3h}</span>
                  <span className="text-xs text-[#0f172a] font-semibold">m³ / hour</span>
                </div>
                <div className="text-xs text-[#475569]">
                  Equivalent: <strong className="text-[#0f172a]">{cadrResults.recommendedCADRCfm} CFM</strong>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#f3f2ee]/70 border border-[#e2e8f0] space-y-1">
                <span className="text-xs text-[#475569]">Target Air Changes Per Hour (ACH)</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-[#0f766e]">{cadrResults.targetACH}</span>
                  <span className="text-xs text-[#0f172a] font-semibold">changes / hr</span>
                </div>
                <div className="text-xs text-[#475569]">
                  Estimated PM2.5 reduction:{' '}
                  <strong className="text-[#0f172a]">{cadrResults.estimatedPM25ReductionPercent}%</strong> in room
                </div>
              </div>
            </div>

            {/* Fan Speed & Placement Advice */}
            <div className="space-y-2 text-xs pt-1">
              <div className="p-3 rounded-xl bg-[#faf9f6] border border-[#e2e8f0] text-[#475569]">
                <strong className="text-[#0f172a] mr-1">Fan speed tip:</strong>
                {cadrResults.fanSpeedGuidance}
              </div>
              <div className="p-3 rounded-xl bg-[#faf9f6] border border-[#e2e8f0] text-[#475569]">
                <strong className="text-[#0f172a] mr-1">Placement tip:</strong>
                {cadrResults.purifierPlacementTip}
              </div>
            </div>
          </div>

          {/* Practical Low-Cost Interventions */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#0f172a] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#0f766e]" />
              <span>Affordable &amp; Zero-Cost Sealing Steps</span>
            </h3>

            <div className="grid grid-cols-1 gap-3 text-xs">
              {cadrResults.practicalLowCostInterventions.map((action, idx) => (
                <div key={idx} className="bw-card p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#0f172a] text-sm">{action.title}</span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-teal-50 text-teal-800 border border-teal-200 shrink-0">
                      {action.costEstimate}
                    </span>
                  </div>
                  <p className="text-[#475569] text-xs leading-relaxed">{action.description}</p>
                  <p className="text-[11px] text-amber-800">Note: {action.caution}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Safety Warnings & Anti-Ozone Notice */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2">
            <div className="flex items-center gap-2 font-semibold text-amber-950">
              <AlertOctagon className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Safety Note (Avoid Ozone-Generating Devices)</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-xs text-amber-900 leading-relaxed">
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
