'use client';

import React, { useState } from 'react';
import { calculateEmissionsSavings, EMISSION_FACTORS_G_CO2E_PER_KM } from '../../lib/calculators/emissions';
import { useTheme } from '../../lib/context/ThemeContext';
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
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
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
      {/* Header Banner */}
      <div className="bw-card p-6 sm:p-8 space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-medium">
          <Leaf className="w-3.5 h-3.5 text-teal-700" />
          <span>Commute &amp; Emissions Estimator</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-[#0f172a] tracking-tight">
          Commute Footprint &amp; Savings Estimator
        </h1>

        <p className="text-sm text-[#475569] max-w-3xl leading-relaxed">
          Compare estimated tailpipe carbon emissions and monthly fuel expenses across cars, two-wheelers, public transit, and walking or cycling using CPCB and ARAI reference benchmarks.
        </p>

        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2 mt-2">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            <strong>Important context:</strong> Choosing cleaner commuting reduces your personal tailpipe emissions and fuel costs, though city-wide air quality depends on many regional sources.
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Commute Parameters */}
        <div className="lg:col-span-5 bw-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#0f172a]">Your commute details</h2>
            <span className="text-xs text-[#0f766e] font-medium">{distanceKm * 2 * daysPerMonth} km / month</span>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <div className="flex justify-between text-[#475569] mb-1.5">
                <span>One-way distance: <strong className="text-[#0f172a]">{distanceKm} km</strong></span>
                <span>Round-trip: {distanceKm * 2} km/day</span>
              </div>
              <input
                type="range"
                min="2"
                max="50"
                aria-label="One-way commute distance in kilometers"
                value={distanceKm}
                onChange={(e) => setDistanceKm(Number(e.target.value))}
                className="accent-[#0f766e] w-full cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-[#475569] mb-1.5">
                <span>Travel days per month: <strong className="text-[#0f172a]">{daysPerMonth} days</strong></span>
                <span>Total: {result.monthlyKm} km/mo</span>
              </div>
              <input
                type="range"
                min="5"
                max="30"
                aria-label="Commute travel days per month"
                value={daysPerMonth}
                onChange={(e) => setDaysPerMonth(Number(e.target.value))}
                className="accent-[#0f766e] w-full cursor-pointer"
              />
            </div>

            {/* Baseline Mode Selection */}
            <div>
              <label htmlFor="baseline-commute-mode" className="text-[#0f172a] font-semibold block mb-1.5">Current commute mode:</label>
              <select
                id="baseline-commute-mode"
                value={baselineMode}
                onChange={(e) => setBaselineMode(e.target.value as keyof typeof EMISSION_FACTORS_G_CO2E_PER_KM)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#e2e8f0] text-[#0f172a] focus:outline-none focus:border-[#0f766e]"
              >
                <option value="petrol_car_solo">Solo Petrol Car (175 g/km, ~14 km/L)</option>
                <option value="diesel_car_solo">Solo Diesel SUV/Car (195 g/km, ~16 km/L)</option>
                <option value="petrol_car_carpool">Carpool Petrol (2 riders, 87.5 g/km)</option>
                <option value="two_wheeler_petrol">Petrol Motorcycle / Scooter (55 g/km, ~45 km/L)</option>
              </select>
            </div>

            {/* Alternative Mode Selection */}
            <div>
              <label htmlFor="alt-commute-mode" className="text-[#0f172a] font-semibold block mb-1.5">Alternative mode:</label>
              <select
                id="alt-commute-mode"
                value={altMode}
                onChange={(e) => setAltMode(e.target.value as keyof typeof EMISSION_FACTORS_G_CO2E_PER_KM)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#e2e8f0] text-[#0f172a] focus:outline-none focus:border-[#0f766e]"
              >
                <option value="metro_rail">Metro Rail System (14 g/km, ~₹2.2/km fare)</option>
                <option value="city_bus_cng">CNG Public Transit Bus (35 g/km, ~₹1.4/km fare)</option>
                <option value="electric_car_grid">Electric Vehicle (Grid charging: 65 g/km, ~₹1.8/km)</option>
                <option value="electric_scooter">Electric 2-Wheeler (18 g/km, ~₹0.5/km)</option>
                <option value="cycle_walk">Bicycle / Walking (Zero Tailpipe: 0 g/km, ₹0)</option>
              </select>
            </div>

            {isIdentical && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                Please select a different alternative mode above to compare emissions and cost savings.
              </div>
            )}

            {/* Configurable Fuel Price Input */}
            <div className="pt-2 border-t border-[#e2e8f0]">
              <label className="text-[#0f172a] font-semibold flex items-center justify-between mb-1.5">
                <span>Assumed fuel price (₹ / liter):</span>
                <span className="text-[#0f766e]">₹{customFuelPrice}/L</span>
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="70"
                  max="130"
                  aria-label="Assumed fuel price in rupees per liter"
                  value={customFuelPrice}
                  onChange={(e) => setCustomFuelPrice(Number(e.target.value))}
                  className="accent-[#0f766e] flex-1 cursor-pointer"
                />
                <span className="text-xs text-[#475569] w-12 text-right">₹{customFuelPrice}</span>
              </div>
              <span className="text-[11px] text-[#475569] block mt-1">
                Adjust to match local petrol or diesel prices.
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Savings Output & Comparative Chart */}
        <div className="lg:col-span-7 space-y-6">
          {/* Key Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bw-card p-4 text-center space-y-1">
              <span className="text-xs text-[#475569] flex items-center justify-center gap-1 font-medium">
                <TrendingDown className="w-3.5 h-3.5 text-[#0f766e]" />
                <span>Monthly CO2 saved</span>
              </span>
              <div className="text-3xl font-bold text-[#0f766e]">{result.monthlySavingsKg}</div>
              <span className="text-[11px] text-[#475569]">kg CO2e</span>
            </div>

            <div className="bw-card p-4 text-center space-y-1">
              <span className="text-xs text-[#475569] flex items-center justify-center gap-1 font-medium">
                <Trees className="w-3.5 h-3.5 text-emerald-700" />
                <span>Annual tree equivalent</span>
              </span>
              <div className="text-3xl font-bold text-emerald-700">{result.treesEquivalentPerYear}</div>
              <span className="text-[11px] text-[#475569]">trees / year</span>
            </div>

            <div className="bw-card p-4 text-center space-y-1">
              <span className="text-xs text-[#475569] flex items-center justify-center gap-1 font-medium">
                <IndianRupee className="w-3.5 h-3.5 text-amber-700" />
                <span>Monthly fuel saved</span>
              </span>
              <div className="text-3xl font-bold text-amber-700">₹{result.fuelCostSavingsInrPerMonth.toLocaleString()}</div>
              <span className="text-[11px] text-[#475569]">estimated INR / month</span>
            </div>
          </div>

          {/* Monthly Expenditure Comparison Banner */}
          <div className="bw-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-[#475569] block">Estimated monthly commute cost:</span>
              <div className="flex items-center gap-3">
                <span className="text-[#475569]">
                  Current: <strong className="text-red-700">₹{result.baselineMonthlyCostInr.toLocaleString()}</strong>
                </span>
                <span>→</span>
                <span className="text-[#475569]">
                  Alternative: <strong className="text-emerald-700">₹{result.alternativeMonthlyCostInr.toLocaleString()}</strong>
                </span>
              </div>
            </div>

            <div className="px-3.5 py-1.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 font-semibold text-xs">
              Save ₹{result.fuelCostSavingsInrPerMonth.toLocaleString()} / mo
            </div>
          </div>

          {/* Daily Carbon Bar Chart */}
          <div className="bw-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0f172a]">Daily Commute Tailpipe Emissions (kg CO2e)</h3>
              <span className="text-xs text-[#475569]">ARAI reference factor</span>
            </div>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonChartData} layout="vertical" margin={{ top: 10, right: 30, left: 40, bottom: 0 }}>
                  <XAxis type="number" stroke={isDark ? '#8493A8' : '#64748B'} fontSize={11} />
                  <YAxis type="category" dataKey="name" stroke={isDark ? '#A7B4C7' : '#475569'} fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#111E32' : '#ffffff',
                      borderColor: isDark ? '#26364C' : '#e2e8f0',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: isDark ? '#F1F5F9' : '#0f172a',
                    }}
                    formatter={(val: unknown) => [`${val} kg CO2e / day`, 'Tailpipe footprint']}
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
          <div className="bw-card-subtle p-4 text-xs space-y-2">
            <h4 className="font-semibold text-[#0f172a] flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#0f766e]" />
              <span>Assumptions &amp; Limitations</span>
            </h4>
            <ul className="list-disc pl-5 space-y-1 text-[#475569] text-xs leading-relaxed">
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
