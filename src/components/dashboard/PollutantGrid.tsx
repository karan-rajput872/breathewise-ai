'use client';

import React, { useMemo } from 'react';
import { useAirData } from '../../lib/context/AirDataContext';
import { getResolvedTableViewModel } from '../../lib/environmental-data/selectors';
import { getCategoryColor } from '../../lib/aqi/cpcb';
import { Info } from 'lucide-react';

const POLLUTANT_DESCRIPTIONS: Record<string, string> = {
  pm2_5: 'Fine inhalable particles ≤2.5µm that penetrate deep into pulmonary alveoli and enter the bloodstream.',
  pm10: 'Inhalable coarse particles ≤10µm including road dust, pollen, and construction particulates.',
  no2: 'Toxic reactive gas produced by vehicle combustion and power stations. Causes airway inflammation.',
  o3: 'Ground-level secondary photochemical oxidant formed by sunlight reacting with NOx and VOCs.',
  so2: 'Pungent precursor gas emitted by industrial burning of coal and heavy fuel oil.',
  co: 'Colorless, odorless gas binding to hemoglobin to reduce systemic oxygen delivery.',
};

function getContrastTextColor(category?: string | null): string {
  if (!category) return '#020617';
  const c = category.toLowerCase();
  // Ensure WCAG 2.1 AA 4.5:1 contrast against dark background colors
  if (c.includes('severe') || c.includes('hazard') || c.includes('very poor')) {
    return '#FFFFFF';
  }
  return '#020617';
}

export function PollutantGrid() {
  const { aqiResult, isLoading, isDemonstrationData } = useAirData();

  const tableVM = useMemo(() => {
    return getResolvedTableViewModel(aqiResult, isDemonstrationData);
  }, [aqiResult, isDemonstrationData]);

  if (isLoading || !aqiResult) {
    return null;
  }

  const subIndices = aqiResult.subIndices;
  const keys = Object.keys(subIndices);

  if (keys.length === 0) {
    return (
      <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-slate-400 text-xs">
        No specific pollutant chemical species were returned by the active sensor station.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-white tracking-tight">Active Pollutant Breakdown</h3>
          <p className="text-xs text-slate-400">
            CPCB individual sub-indices computed via official linear interpolation breakpoints.
          </p>
        </div>
        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-teal-400" />
          <span>Composite AQI: <strong className="text-white">{tableVM.displayAqiText}</strong> • {tableVM.category}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {keys.map((key) => {
          const item = subIndices[key];
          const color = item.category ? getCategoryColor(item.category) : '#64748B';
          const desc = POLLUTANT_DESCRIPTIONS[key] || 'Atmospheric chemical pollutant metric.';

          return (
            <div
              key={key}
              className={`mission-panel p-4 rounded-2xl transition-all ${item.dominant
                  ? 'border-amber-400/60 ring-1 ring-amber-400/20 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
                  : 'hover:border-cyan-500/40'
                }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-white uppercase">{key.replace('_', '.')}</span>
                    {item.dominant && (
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        Dominant
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 block truncate max-w-[170px]">{item.name}</span>
                </div>
                <div className="text-right">
                  <span
                    className="inline-block px-2 py-0.5 rounded text-[10px] font-bold shadow-sm"
                    style={{ backgroundColor: color, color: getContrastTextColor(item.category) }}
                  >
                    Sub-Index {item.subIndex ?? 'N/A'}
                  </span>
                </div>
              </div>

              {/* Concentration Value */}
              <div className="mt-3 flex items-baseline justify-between border-t border-slate-800/60 pt-2.5">
                <div>
                  <span className="text-2xl font-black text-slate-100">{item.concentration.toFixed(1)}</span>
                  <span className="text-xs text-slate-400 ml-1">{item.unit}</span>
                </div>
                <div className="text-[11px] font-semibold text-slate-300">
                  {item.category || 'Monitored'}
                </div>
              </div>

              {/* Explanatory Snippet */}
              <p className="mt-2 text-[10px] text-slate-400 leading-normal line-clamp-2">
                {desc}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
