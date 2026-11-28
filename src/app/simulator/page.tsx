'use client';

import React, { useState } from 'react';
import { calculateEmissionsSavings, EMISSION_FACTORS_G_CO2E_PER_KM } from '../../lib/calculators/emissions';
import {
  Leaf,
  TrendingDown,
  Trees,
  Info,
  AlertCircle,
  IndianRupee
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

export default function SimulatorPage() {
  const [distanceKm, setDistanceKm] = useState<number>(14);
  const [daysPerMonth, setDaysPerMonth] = useState<number>(22);
  const [baselineMode, setBaselineMode] = useState<keyof typeof EMISSION_FACTORS_G_CO2E_PER_KM>('petrol_car_solo');
  const [altMode, setAltMode] = useState<keyof typeof EMISSION_FACTORS_G_CO2E_PER_KM>('metro_rail');
  const [customFuelPrice, setCustomFuelPrice] = useState<number>(96);

  const result = calculateEmissionsSavings({
    oneWayDistanceKm: distanceKm,
    commuteDaysPerMonth: daysPerMonth,
    baselineMode,
    alternativeMode: altMode,
    customFuelPricePerLiter: customFuelPrice,
  });

  const comparisonChartData = [
    {
      name: 'Current Commute',
      co2: Number((result.baselineDailyCO2Grams / 1000).toFixed(2)),
      cost: result.baselineMonthlyCostInr,
      fill: '#EF4444',
    },
    {
      name: 'Green Alternative',
      co2: Number((result.alternativeDailyCO2Grams / 1000).toFixed(2)),
      cost: result.alternativeMonthlyCostInr,
      fill: '#10B981',
    },
  ];

  const isIdentical = baselineMode === altMode;

  return (
    <div className="space-y-8">
      {/* Header Banner: Mission Control Decarbonization Flight Simulator */}
      <div className="mission-panel-glow hud-bracket rounded-3xl p-6 sm:p-8 space-y-3 relative overflow-hidden">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 telemetry-tag">
          <Leaf className="w-3.5 h-3.5 text-cyan-400" />
          <span>Mission Control • Commute Decarbonization & Planetary Impact Simulator</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Commute Carbon Footprint & Financial Savings Engine
        </h1>

        <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
          Simulate carbon emissions and monthly household fuel expenditure differences between private combustion vehicles, rapid transit, and active non-motorized mobility using transparent CPCB and ARAI fleet benchmarks.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono text-cyan-300/80">
          <span>EMISSION BENCHMARKS: CPCB / ARAI</span>
          <span>•</span>
          <span>CARBON FORMULA: WELL-TO-WHEEL CO2E</span>
          <span>•</span>
          <span>ACCURACY: SECTOR-CALIBRATED</span>
        </div>

        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-center gap-2 mt-2">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>Scientific Boundary:</strong> Individual green commuting directly mitigates your personal tailpipe contribution. It does not claim to single-handedly clear city-wide ambient air quality.
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Commute Parameters */}
        <div className="lg:col-span-5 mission-panel rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Commute Parameters</h3>
            <span className="text-[11px] text-teal-400 font-mono">{distanceKm * 2 * daysPerMonth} km / month</span>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>One-Way Distance: <strong className="text-white">{distanceKm} km</strong></span>
                <span className="text-slate-400 font-mono">Round-trip: {distanceKm * 2} km/day</span>
              </div>
              <input
                type="range"
                min="2"
                max="50"
                aria-label="One-way commute distance in kilometers"
                value={distanceKm}
                onChange={(e) => setDistanceKm(Number(e.target.value))}
                className="accent-teal-400 w-full cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Travel Days / Month: <strong className="text-white">{daysPerMonth} days</strong></span>
                <span className="text-slate-400 font-mono">Total: {result.monthlyKm} km/mo</span>
              </div>
              <input
                type="range"
                min="5"
                max="30"
                aria-label="Commute travel days per month"
                value={daysPerMonth}
                onChange={(e) => setDaysPerMonth(Number(e.target.value))}
                className="accent-teal-400 w-full cursor-pointer"
              />
            </div>

            {/* Baseline Mode Selection */}
            <div>
              <label htmlFor="baseline-commute-mode" className="text-slate-300 font-semibold block mb-1.5">Current Baseline Commute:</label>
              <select
                id="baseline-commute-mode"
                value={baselineMode}
                onChange={(e) => setBaselineMode(e.target.value as keyof typeof EMISSION_FACTORS_G_CO2E_PER_KM)}
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 focus:outline-none focus:border-teal-500"
              >
                <option value="petrol_car_solo">Solo Petrol Car (175 g/km, ~14 km/L)</option>
                <option value="diesel_car_solo">Solo Diesel SUV/Car (195 g/km, ~16 km/L)</option>
                <option value="petrol_car_carpool">Carpool Petrol (2 riders, 87.5 g/km)</option>
                <option value="two_wheeler_petrol">Petrol Motorcycle / Scooter (55 g/km, ~45 km/L)</option>
              </select>
            </div>

            {/* Alternative Mode Selection */}
            <div>
              <label htmlFor="alt-commute-mode" className="text-slate-300 font-semibold block mb-1.5">Alternative Sustainable Mode:</label>
              <select
                id="alt-commute-mode"
                value={altMode}
                onChange={(e) => setAltMode(e.target.value as keyof typeof EMISSION_FACTORS_G_CO2E_PER_KM)}
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 focus:outline-none focus:border-teal-500"
              >
                <option value="metro_rail">Metro Rail System (14 g/km, ~₹2.2/km fare)</option>
                <option value="city_bus_cng">CNG Public Transit Bus (35 g/km, ~₹1.4/km fare)</option>
                <option value="electric_car_grid">Electric Vehicle (Grid charging: 65 g/km, ~₹1.8/km)</option>
                <option value="electric_scooter">Electric 2-Wheeler (18 g/km, ~₹0.5/km)</option>
                <option value="cycle_walk">Bicycle / Walking (Zero Tailpipe: 0 g/km, ₹0)</option>
              </select>
            </div>

            {isIdentical && (
              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px]">
                Please select a different alternative mode above to compute emissions and financial savings.
              </div>
            )}

            {/* Configurable Fuel Price Input */}
            <div className="pt-2 border-t border-slate-800">
              <label className="text-slate-300 font-semibold flex items-center justify-between mb-1.5">
                <span>Assumed Fuel Price (₹ / Liter):</span>
                <span className="font-mono text-teal-400">₹{customFuelPrice}/L</span>
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="70"
                  max="130"
                  aria-label="Assumed fuel price in rupees per liter"
                  value={customFuelPrice}
                  onChange={(e) => setCustomFuelPrice(Number(e.target.value))}
                  className="accent-teal-400 flex-1 cursor-pointer"
                />
                <span className="text-[11px] text-slate-400 font-mono w-12 text-right">₹{customFuelPrice}</span>
              </div>
              <span className="text-[10px] text-slate-500 block mt-1">
                Indicative urban fuel benchmark. Adjust slider to model localized fuel prices.
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Savings Output & Comparative Chart */}
        <div className="lg:col-span-7 space-y-6">
          {/* Key Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="mission-panel rounded-2xl p-4 text-center space-y-1 shadow-md border-cyan-500/30">
              <span className="text-xs text-slate-400 flex items-center justify-center gap-1 font-mono">
                <TrendingDown className="w-3.5 h-3.5 text-cyan-400" />
                <span className="telemetry-tag text-slate-300">Monthly CO2 Saved</span>
              </span>
              <div className="text-3xl font-black text-cyan-400 font-mono">{result.monthlySavingsKg}</div>
              <span className="text-[10px] text-slate-400 font-mono">Kilograms CO2e</span>
            </div>

            <div className="mission-panel rounded-2xl p-4 text-center space-y-1 shadow-md border-emerald-500/30">
              <span className="text-xs text-slate-400 flex items-center justify-center gap-1 font-mono">
                <Trees className="w-3.5 h-3.5 text-emerald-400" />
                <span className="telemetry-tag text-slate-300">Annual Tree Offset</span>
              </span>
              <div className="text-3xl font-black text-emerald-400 font-mono">{result.treesEquivalentPerYear}</div>
              <span className="text-[10px] text-slate-400 font-mono">Mature Trees / Year</span>
            </div>

            <div className="mission-panel rounded-2xl p-4 text-center space-y-1 shadow-md border-amber-500/30">
              <span className="text-xs text-slate-400 flex items-center justify-center gap-1 font-mono">
                <IndianRupee className="w-3.5 h-3.5 text-amber-400" />
                <span className="telemetry-tag text-slate-300">Monthly Fuel Saved</span>
              </span>
              <div className="text-3xl font-black text-amber-400 font-mono">₹{result.fuelCostSavingsInrPerMonth.toLocaleString()}</div>
              <span className="text-[10px] text-slate-400 font-mono">Estimated INR / Month</span>
            </div>
          </div>

          {/* Monthly Expenditure Comparison Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-slate-400 text-[11px] block">Estimated Monthly Commute Expenditure:</span>
              <div className="flex items-center gap-3">
                <span className="text-slate-300">
                  Current: <strong className="text-red-400">₹{result.baselineMonthlyCostInr.toLocaleString()}</strong>
                </span>
                <span>→</span>
                <span className="text-slate-300">
                  Alternative: <strong className="text-emerald-400">₹{result.alternativeMonthlyCostInr.toLocaleString()}</strong>
                </span>
              </div>
            </div>

            <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold text-xs">
              Save ₹{result.fuelCostSavingsInrPerMonth.toLocaleString()} / mo
            </div>
          </div>

          {/* Daily Carbon Bar Chart */}
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-white">Daily Commute Tailpipe Emissions (kg CO2e)</h4>
              <span className="text-[10px] text-slate-400 font-mono">ARAI Load Factor</span>
            </div>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonChartData} layout="vertical" margin={{ top: 10, right: 30, left: 40, bottom: 0 }}>
                  <XAxis type="number" stroke="#64748B" fontSize={11} />
                  <YAxis type="category" dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0B132B', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                    formatter={(val: unknown) => [`${val} kg CO2e / day`, 'Tailpipe Footprint']}
                  />
                  <Bar dataKey="co2" radius={[0, 6, 6, 0]}>
                    {comparisonChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Transparent Assumptions & Methodological Caveats */}
          <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 text-xs space-y-2">
            <h5 className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-teal-400" />
              <span>Transparent Assumptions & Limitations</span>
            </h5>
            <ul className="list-disc pl-5 space-y-1 text-slate-400 text-[11px] leading-relaxed">
              {result.caveatsAndAssumptions.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
