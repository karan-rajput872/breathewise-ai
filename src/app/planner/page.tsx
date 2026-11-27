'use client';

import React, { useState } from 'react';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import { generateDailyPlan } from '../../lib/recommendations/plannerEngine';
import {
  CalendarCheck2,
  Clock,
  Sun,
  Sunset,
  Moon,
  AlertTriangle,
  ShieldCheck,
  HelpCircle,
  Info,
  Filter
} from 'lucide-react';
import { TimeOfDay } from '../../types/planner';

export default function PlannerPage() {
  const { aqiResult, weather, hourly, isLoading } = useAirData();
  const { profile } = useProfile();
  const [selectedSlot, setSelectedSlot] = useState<TimeOfDay | 'all'>('all');

  if (isLoading || !aqiResult || !weather) {
    return (
      <div className="w-full h-80 rounded-2xl bg-slate-900/60 border border-slate-800 animate-pulse flex items-center justify-center text-slate-400 text-sm">
        Computing deterministic daily exposure schedule for {profile.location.city}...
      </div>
    );
  }

  const plan = generateDailyPlan(profile, aqiResult, weather, hourly);

  const filteredRecs = selectedSlot === 'all'
    ? plan.recommendations
    : plan.recommendations.filter(r => r.timeSlot === selectedSlot);

  const getSlotIcon = (slot: TimeOfDay) => {
    switch (slot) {
      case 'morning': return Sun;
      case 'afternoon': return Sun;
      case 'evening': return Sunset;
      case 'night': return Moon;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner: Planetary Diurnal Mission Exposure Flight Planner */}
      <div className="mission-panel-glow hud-bracket rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 telemetry-tag">
            <CalendarCheck2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Mission Control • Diurnal Atmospheric Exposure Flight Planner</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Personalized Daily Clean-Air Schedule
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed">
            {plan.overallSummary} Tailored for {profile.householdSize}-member household in {profile.location.displayName}.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-mono text-cyan-300">
              <Clock className="w-3.5 h-3.5 text-cyan-400" /> Date: {plan.date}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5 font-mono text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Tailored for {profile.hasChildren ? 'Children' : ''} {profile.hasElderly ? '• Seniors' : ''}</span>
            </span>
            <span>•</span>
            <span className="font-mono text-cyan-300/80">MIXING: DIURNAL SOLAR CYCLE</span>
          </div>
        </div>
      </div>

      {/* Time Slot Filters */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-2 text-xs">
          <Filter className="w-4 h-4 text-cyan-400" />
          <span className="telemetry-tag text-slate-300">Time Vector:</span>
          {(['all', 'morning', 'afternoon', 'evening', 'night'] as const).map((slot) => (
            <button
              key={slot}
              onClick={() => setSelectedSlot(slot)}
              className={`px-3 py-1.5 rounded-lg capitalize transition-all text-xs font-semibold ${selectedSlot === slot
                ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/25'
                : 'mission-panel text-slate-400 hover:text-white'
                }`}
            >
              {slot}
            </button>
          ))}
        </div>

        <div className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
          <Info className="w-3.5 h-3.5 text-cyan-400" />
          <span>Calculated via thermal convection & solar boundary layer expansion.</span>
        </div>
      </div>

      {/* Timeline List of Recommendations */}
      <div className="space-y-6">
        {filteredRecs.map((rec) => {
          const Icon = getSlotIcon(rec.timeSlot);
          const isUrgent = rec.priority === 'URGENT';

          return (
            <div
              key={rec.id}
              className={`mission-panel p-6 rounded-2xl transition-all shadow-xl ${isUrgent
                ? 'border-red-500/50 shadow-[0_0_24px_rgba(239,68,68,0.15)] ring-1 ring-red-500/30'
                : 'hover:border-cyan-500/40'
                }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isUrgent ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                    }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-mono text-teal-400 uppercase tracking-wide">
                      {rec.timeRangeLabel}
                    </span>
                    <h3 className="text-lg font-bold text-white tracking-tight">
                      {rec.headline}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold tracking-wider uppercase ${isUrgent ? 'bg-red-500 text-slate-950' : 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                    }`}>
                    {rec.priority}
                  </span>
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                    Confidence: {rec.confidenceLevel}
                  </span>
                </div>
              </div>

              {/* Action Description */}
              <div className="mt-4 space-y-3">
                <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 text-xs text-slate-200 leading-relaxed font-medium">
                  <strong className="text-teal-300 mr-1.5">Action:</strong>
                  {rec.action}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
                  <div className="space-y-1">
                    <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1">
                      <HelpCircle className="w-3 h-3 text-slate-500" /> Scientific Justification
                    </span>
                    <p className="text-slate-300 leading-relaxed">{rec.environmentalReason}</p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-500" /> Practical Caveats & Limitations
                    </span>
                    <p className="text-amber-200/80 leading-relaxed">{rec.practicalLimitations}</p>
                  </div>
                </div>
              </div>

              {/* Footer Meta: Beneficiaries & Supporting Data */}
              <div className="mt-4 pt-3 border-t border-slate-800/60 flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400 font-medium">Primary Beneficiaries:</span>
                  <div className="flex flex-wrap gap-1">
                    {rec.intendedBeneficiaries.map((b) => (
                      <span key={b} className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-medium border border-slate-700">
                        {b}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="font-mono text-[10px] text-teal-400">
                  Forecast AQI ~{rec.supportingData.expectedAQI} ({rec.supportingData.category}) • Dominant {rec.supportingData.dominantPollutant}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
