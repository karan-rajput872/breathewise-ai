'use client';

import React from 'react';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import {
  Users2,
  Baby,
  HeartPulse,
  Briefcase,
  AlertTriangle,
  Activity,
  PlusCircle,
  Check,
  Info,
} from 'lucide-react';

export default function FamilyPage() {
  const { aqiResult } = useAirData();
  const { profile, updateProfile } = useProfile();

  const aqi = aqiResult?.aqi ?? null;
  const isSevere = aqi !== null && aqi > 250;
  const isPoor = aqi !== null && aqi > 150;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bw-card rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
          <Users2 className="w-3.5 h-3.5 text-teal-700" />
          <span>Family Guidance</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
          Practical Protection for Every Member of Your Household
        </h1>

        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          Air pollution affects different family members in different ways. Toggle the groups that apply to your household to tailor daily guidance across BreatheWise AI.
        </p>

        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>Non-medical guidance:</strong> BreatheWise AI shares general environmental exposure tips based on public health advisories. It does not diagnose health conditions, prescribe medication, or replace advice from a qualified doctor.
          </div>
        </div>

        {aqi === null && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs flex items-center gap-2">
            <Info className="w-4 h-4 text-teal-700 shrink-0" />
            <span>
              Live AQI is currently unavailable or loading. Showing general preventive household guidance below.
            </span>
          </div>
        )}
      </div>

      {/* Demographic Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. Children & Infants */}
        <div
          className={`bw-card p-6 rounded-2xl transition-all space-y-4 ${profile.hasChildren ? 'border-teal-600 ring-1 ring-teal-600/20' : ''
            }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700 shrink-0">
                <Baby className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Children & Infants</h2>
                <span className="text-xs text-slate-500">Developing lungs & higher breathing rates</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => updateProfile({ hasChildren: !profile.hasChildren })}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto ${profile.hasChildren
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                }`}
            >
              {profile.hasChildren ? <Check className="w-3.5 h-3.5" /> : <PlusCircle className="w-3.5 h-3.5" />}
              <span>{profile.hasChildren ? 'In Household' : 'Add to Household'}</span>
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-semibold text-slate-900 block mb-1">Outdoor Activity:</span>
              <p className="text-slate-600 leading-relaxed">
                {isSevere
                  ? 'Move school sports and active play indoors while particulate levels remain high.'
                  : isPoor
                    ? 'Keep vigorous outdoor play brief and avoid early-morning hours before 9:00 AM when smog tends to linger.'
                    : 'Suitable for regular outdoor play and school activities.'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-semibold text-slate-900 block mb-1">Mask Fit Note:</span>
              <p className="text-slate-600 leading-relaxed">
                Adult masks often gap on children’s faces. Use child-sized respirators when needed, and never place masks on infants under 2 years old.
              </p>
            </div>
          </div>
        </div>

        {/* 2. Older Adults */}
        <div
          className={`bw-card p-6 rounded-2xl transition-all space-y-4 ${profile.hasElderly ? 'border-teal-600 ring-1 ring-teal-600/20' : ''
            }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Older Adults</h2>
                <span className="text-xs text-slate-500">Heart & respiratory sensitivity</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => updateProfile({ hasElderly: !profile.hasElderly })}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto ${profile.hasElderly
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                }`}
            >
              {profile.hasElderly ? <Check className="w-3.5 h-3.5" /> : <PlusCircle className="w-3.5 h-3.5" />}
              <span>{profile.hasElderly ? 'In Household' : 'Add to Household'}</span>
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-semibold text-slate-900 block mb-1">Walk Timing:</span>
              <p className="text-slate-600 leading-relaxed">
                {isPoor
                  ? 'Consider shifting early-morning walks to the afternoon (1:30 PM – 4:00 PM) when air mixes more easily, or walk indoors.'
                  : 'Morning and afternoon walks are generally comfortable; dress appropriately for the temperature.'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-semibold text-slate-900 block mb-1">Daily Comfort:</span>
              <p className="text-slate-600 leading-relaxed">
                Stay well hydrated and keep indoor air calm and filtered during high-pollution evenings.
              </p>
            </div>
          </div>
        </div>

        {/* 3. Asthma & Respiratory Sensitivities */}
        <div
          className={`bw-card p-6 rounded-2xl transition-all space-y-4 ${profile.hasRespiratorySensitivities ? 'border-teal-600 ring-1 ring-teal-600/20' : ''
            }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700 shrink-0">
                <HeartPulse className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Asthma & Sensitive Airways</h2>
                <span className="text-xs text-slate-500">Extra sensitivity to PM2.5 and NO2</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => updateProfile({ hasRespiratorySensitivities: !profile.hasRespiratorySensitivities })}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto ${profile.hasRespiratorySensitivities
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                }`}
            >
              {profile.hasRespiratorySensitivities ? <Check className="w-3.5 h-3.5" /> : <PlusCircle className="w-3.5 h-3.5" />}
              <span>{profile.hasRespiratorySensitivities ? 'In Household' : 'Add to Household'}</span>
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-semibold text-slate-900 block mb-1">Preparedness:</span>
              <p className="text-slate-600 leading-relaxed">
                Keep prescribed reliever inhalers accessible and follow the personal action plan provided by your healthcare professional.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900">
              <span className="font-semibold text-rose-950 block mb-1">When to Seek Medical Care:</span>
              <p className="leading-relaxed">
                Seek prompt clinical care if someone experiences persistent shortness of breath, chest tightness, or wheezing that does not improve with their usual reliever.
              </p>
            </div>
          </div>
        </div>

        {/* 4. Commuters & Outdoor Workers */}
        <div
          className={`bw-card p-6 rounded-2xl transition-all space-y-4 ${profile.outdoorWorkerInFamily ? 'border-teal-600 ring-1 ring-teal-600/20' : ''
            }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Daily Commuters & Outdoor Workers</h2>
                <span className="text-xs text-slate-500">Higher exposure near busy roads</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => updateProfile({ outdoorWorkerInFamily: !profile.outdoorWorkerInFamily })}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto ${profile.outdoorWorkerInFamily
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                }`}
            >
              {profile.outdoorWorkerInFamily ? <Check className="w-3.5 h-3.5" /> : <PlusCircle className="w-3.5 h-3.5" />}
              <span>{profile.outdoorWorkerInFamily ? 'In Household' : 'Add to Household'}</span>
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-semibold text-slate-900 block mb-1">In-Vehicle Air:</span>
              <p className="text-slate-600 leading-relaxed">
                In heavy traffic, set car air conditioning to <strong>recirculate</strong> so exhaust fumes from nearby vehicles are not drawn directly into the cabin.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-semibold text-slate-900 block mb-1">Two-Wheeler & Walking Commutes:</span>
              <p className="text-slate-600 leading-relaxed">
                On poor-air days, a well-fitted N95/FFP2 respirator filters fine traffic particles much more effectively than cloth or surgical masks.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
