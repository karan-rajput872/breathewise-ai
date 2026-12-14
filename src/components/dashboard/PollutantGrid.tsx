'use client';

import React, { useMemo } from 'react';
import { useAirData } from '../../lib/context/AirDataContext';
import { getResolvedTableViewModel } from '../../lib/environmental-data/selectors';
import { getCategoryColor } from '../../lib/aqi/cpcb';
import { Info } from 'lucide-react';

const POLLUTANT_DESCRIPTIONS: Record<string, string> = {
  pm2_5: 'Fine particles (≤2.5 µm) small enough to reach deep into the lungs.',
  pm10: 'Coarser dust, pollen, and road particles (≤10 µm) that can irritate airways.',
  no2: 'Traffic and combustion gas that can irritate sensitive airways.',
  o3: 'Ground-level ozone formed in sunlight from vehicle and industrial emissions.',
  so2: 'Sulfur gas from fuel burning that can trigger airway tightness.',
  co: 'Colorless combustion gas that reduces oxygen delivery in the body.',
};

function getContrastTextColor(category?: string | null): string {
  if (!category) return '#0F172A';
  const c = category.toLowerCase();
  if (c.includes('severe') || c.includes('hazard') || c.includes('very poor')) {
    return '#FFFFFF';
  }
  return '#0F172A';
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
      <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center text-slate-600 text-sm">
        No individual pollutant readings were returned for this location right now.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-slate-900 tracking-tight">
            Individual Pollutants
          </h3>
          <p className="text-xs text-slate-500">
            Sub-indices calculated using official CPCB 2014 linear breakpoints.
          </p>
        </div>
        <div className="text-xs text-slate-600 flex items-center gap-1.5">
          <Info className="w-4 h-4 text-teal-700" />
          <span>
            Composite AQI: <strong className="text-slate-900">{tableVM.displayAqiText}</strong> · {tableVM.category}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {keys.map((key) => {
          const item = subIndices[key];
          const color = item.category ? getCategoryColor(item.category) : '#64748B';
          const desc = POLLUTANT_DESCRIPTIONS[key] || 'Measured atmospheric pollutant concentration.';

          return (
            <div
              key={key}
              className={`bw-card p-5 rounded-2xl transition-colors ${item.dominant ? 'border-amber-400 ring-1 ring-amber-200' : ''
                }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-slate-900 uppercase">
                      {key.replace('_', '.')}
                    </span>
                    {item.dominant && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                        Main Pollutant
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-500 block truncate max-w-[175px]">
                    {item.name}
                  </span>
                </div>
                <span
                  className="inline-block px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0"
                  style={{ backgroundColor: color, color: getContrastTextColor(item.category) }}
                >
                  Index {item.subIndex ?? 'N/A'}
                </span>
              </div>

              <div className="mt-3 flex items-baseline justify-between border-t border-slate-100 pt-3">
                <div>
                  <span className="text-2xl font-bold text-slate-900">
                    {item.concentration.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-500 ml-1">{item.unit}</span>
                </div>
                <div className="text-xs font-medium text-slate-700">
                  {item.category || 'Monitored'}
                </div>
              </div>

              <p className="mt-2 text-xs text-slate-500 leading-relaxed line-clamp-2">
                {desc}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
