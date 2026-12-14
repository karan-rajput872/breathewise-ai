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
      <div className="w-full h-64 rounded-2xl bg-white border border-slate-200 animate-pulse flex items-center justify-center text-slate-500 text-sm">
        Preparing daily schedule for {profile.location.city}...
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
      <div className="bw-card rounded-2xl p-6 sm:p-8 space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
          <CalendarCheck2 className="w-3.5 h-3.5 text-teal-700" />
          <span>Daily Activity Planner</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
          Plan Your Day Around Cleaner Air
        </h1>

        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          {plan.overallSummary} Tailored for a {profile.householdSize}-person household in {profile.location.displayName}.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-500">
          <span className="flex items-center gap-1.5 text-slate-700 font-medium">
            <Clock className="w-3.5 h-3.5 text-teal-700" /> Date: {plan.date}
          </span>
          {(profile.hasChildren || profile.hasElderly) && (
            <>
              <span>·</span>
              <span className="flex items-center gap-1.5 text-slate-700 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                <span>
                  Tailored for {[profile.hasChildren ? 'children' : null, profile.hasElderly ? 'older adults' : null].filter(Boolean).join(' & ')}
                </span>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Time Slot Filters */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Filter className="w-4 h-4 text-teal-700" />
          <span className="font-semibold text-slate-700">Time of day:</span>
          {(['all', 'morning', 'afternoon', 'evening', 'night'] as const).map((slot) => (
            <button
              key={slot}
              type="button"
              onClick={() => setSelectedSlot(slot)}
              className={`px-3 py-1.5 rounded-lg capitalize transition-colors text-xs font-semibold ${selectedSlot === slot
                  ? 'bg-teal-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
            >
              {slot}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-500 flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-teal-700" />
          <span>Based on diurnal mixing and local weather patterns.</span>
        </div>
      </div>

      {/* Timeline List of Recommendations */}
      <div className="space-y-5">
        {filteredRecs.map((rec) => {
          const Icon = getSlotIcon(rec.timeSlot);
          const isUrgent = rec.priority === 'URGENT';

          return (
            <div
              key={rec.id}
              className={`bw-card p-6 rounded-2xl transition-all ${isUrgent ? 'border-rose-300 ring-1 ring-rose-200' : ''
                }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${isUrgent
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-teal-50 text-teal-700 border border-teal-200'
                      }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-teal-700">
                      {rec.timeRangeLabel}
                    </span>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                      {rec.headline}
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${isUrgent
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : 'bg-teal-50 text-teal-800 border-teal-200'
                      }`}
                  >
                    {rec.priority}
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
                    Confidence: {rec.confidenceLevel}
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed">
                  <strong className="text-teal-800 mr-1.5">Suggested step:</strong>
                  {rec.action}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
                  <div className="space-y-1">
                    <span className="text-slate-700 font-semibold flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5 text-slate-500" /> Why this helps
                    </span>
                    <p className="text-slate-600 leading-relaxed">{rec.environmentalReason}</p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-amber-800 font-semibold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Keep in mind
                    </span>
                    <p className="text-slate-600 leading-relaxed">{rec.practicalLimitations}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-medium text-slate-600">Helpful for:</span>
                  {rec.intendedBeneficiaries.map((b) => (
                    <span
                      key={b}
                      className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium border border-slate-200"
                    >
                      {b}
                    </span>
                  ))}
                </div>

                <div className="text-[11px] text-teal-800 font-medium">
                  Estimated AQI ~{rec.supportingData.expectedAQI} ({rec.supportingData.category}) · {rec.supportingData.dominantPollutant}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
