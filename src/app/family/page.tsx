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
  Check
} from 'lucide-react';

export default function FamilyPage() {
  const { aqiResult } = useAirData();
  const { profile, updateProfile } = useProfile();

  const aqi = aqiResult?.aqi ?? null;
  const isSevere = aqi !== null && aqi > 250;
  const isPoor = aqi !== null && aqi > 150;

  return (
    <div className="space-y-8">
      {/* Header Banner: Planetary Mission Crew Protection Console */}
      <div className="mission-panel-glow hud-bracket rounded-3xl p-6 sm:p-8 space-y-3 relative overflow-hidden">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 telemetry-tag">
          <Users2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>Mission Control • Crew & Household Biosphere Defense</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Vulnerability-Specific Health Defense
        </h1>

        <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
          Air pollution does not affect every body equally. Children breathe 50% more air per pound of body weight than adults, while older adults face acute cardiovascular stress during particulate spikes.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono text-cyan-300/80">
          <span>CREW PROFILES: ACTIVE</span>
          <span>•</span>
          <span>PULMONARY RISK MODEL: CPCB/WHO</span>
          <span>•</span>
          <span>STATUS: ARMED</span>
        </div>

        {/* Medical Disclaimers Banner */}
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-3 mt-4">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>Authoritative Health Notice:</strong> BreatheWise AI provides environmental exposure reduction heuristics based on WHO and CPCB public health advisories. We do not diagnose diseases, prescribe inhalers or medication, or replace a licensed pulmonologist or physician.
          </div>
        </div>

        {aqi === null && (
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700/60 text-slate-300 text-xs flex items-center gap-2 font-mono">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping inline-block" />
            <span>Ambient AQI Telemetry: Synchronizing or Unavailable. Applying baseline preventive household exposure protocols.</span>
          </div>
        )}
      </div>

      {/* Demographic Cards Grid with Direct Interactive Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. Children & School-going youth */}
        <div className={`mission-panel p-6 rounded-2xl transition-all space-y-4 ${
          profile.hasChildren ? 'border-pink-500/50 shadow-[0_0_24px_rgba(236,72,153,0.15)] ring-1 ring-pink-500/30' : 'border-slate-800'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 shrink-0">
                <Baby className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Children & Infants</h3>
                <span className="text-xs text-slate-400">Higher respiratory rate & developing lung alveoli</span>
              </div>
            </div>

            {/* Direct Demographic Toggle */}
            <button
              onClick={() => updateProfile({ hasChildren: !profile.hasChildren })}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto ${
                profile.hasChildren
                  ? 'bg-pink-500 text-slate-950 shadow-md shadow-pink-500/30'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700 hover:bg-slate-750'
              }`}
            >
              {profile.hasChildren ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <PlusCircle className="w-3.5 h-3.5" />}
              <span>{profile.hasChildren ? 'Active in Household' : 'Add to Household'}</span>
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800">
              <span className="font-semibold text-slate-200 block mb-1">Outdoor Physical Activity:</span>
              <p className="text-slate-300 leading-relaxed">
                {isSevere
                  ? 'Strictly restrict all school playground sports, PT sessions, and evening outdoor running. Move all games to indoor shaded halls.'
                  : (isPoor
                    ? 'Limit continuous aerobic exertion to under 20 minutes. Avoid morning sports before 9:00 AM.'
                    : 'Safe for regular outdoor school sports and park play.')}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800">
              <span className="font-semibold text-slate-200 block mb-1">Mask Sizing & Fit Note:</span>
              <p className="text-slate-300 leading-relaxed">
                Standard adult N95 masks leak heavily on pediatric faces. Only use pediatric-certified masks with adjustable ear loops. Never place masks on infants under 2 years old due to suffocation risk.
              </p>
            </div>
          </div>
        </div>

        {/* 2. Elderly Members */}
        <div className={`mission-panel p-6 rounded-2xl transition-all space-y-4 ${
          profile.hasElderly ? 'border-amber-500/50 shadow-[0_0_24px_rgba(245,158,11,0.15)] ring-1 ring-amber-500/30' : 'border-slate-800'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Elderly Family Members</h3>
                <span className="text-xs text-slate-400">Cardiovascular sensitivity & reduced lung elasticity</span>
              </div>
            </div>

            {/* Direct Demographic Toggle */}
            <button
              onClick={() => updateProfile({ hasElderly: !profile.hasElderly })}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto ${
                profile.hasElderly
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-500/30'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700 hover:bg-slate-750'
              }`}
            >
              {profile.hasElderly ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <PlusCircle className="w-3.5 h-3.5" />}
              <span>{profile.hasElderly ? 'Active in Household' : 'Add to Household'}</span>
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800">
              <span className="font-semibold text-slate-200 block mb-1">Morning Walk Schedule:</span>
              <p className="text-slate-300 leading-relaxed">
                {isPoor
                  ? 'Avoid customary 6:00 AM dawn walks when cold smog settles near pavement. Shift walks to sunny afternoons (1:30 PM to 4:00 PM) or walk indoors in the corridor.'
                  : 'Maintain morning walks with warm clothing.'}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800">
              <span className="font-semibold text-slate-200 block mb-1">Hydration & Electrolytes:</span>
              <p className="text-slate-300 leading-relaxed">
                Fine particulate induces systemic endothelial inflammation. Encourage warm fluid intake and saline nasal rinses to soothe mucosal passages.
              </p>
            </div>
          </div>
        </div>

        {/* 3. Sensitive Airways (Asthma, COPD, Allergies) */}
        <div className={`mission-panel p-6 rounded-2xl transition-all space-y-4 ${
          profile.hasRespiratorySensitivities ? 'border-rose-500/50 shadow-[0_0_24px_rgba(244,63,94,0.15)] ring-1 ring-rose-500/30' : 'border-slate-800'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
                <HeartPulse className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Respiratory & Cardiac Sensitivities</h3>
                <span className="text-xs text-slate-400">Bronchial hyper-responsiveness to PM2.5 & NO2</span>
              </div>
            </div>

            {/* Direct Demographic Toggle */}
            <button
              onClick={() => updateProfile({ hasRespiratorySensitivities: !profile.hasRespiratorySensitivities })}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto ${
                profile.hasRespiratorySensitivities
                  ? 'bg-rose-500 text-slate-950 shadow-md shadow-rose-500/30'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700 hover:bg-slate-750'
              }`}
            >
              {profile.hasRespiratorySensitivities ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <PlusCircle className="w-3.5 h-3.5" />}
              <span>{profile.hasRespiratorySensitivities ? 'Declared in Profile' : 'Declare Sensitivity'}</span>
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800">
              <span className="font-semibold text-slate-200 block mb-1">Action Protocol:</span>
              <p className="text-slate-300 leading-relaxed">
                Keep prescribed emergency reliever inhalers within immediate reach. Monitor peak expiratory flow (PEF) readings if recommended by your physician during severe smog episodes.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-red-950/20 border border-red-500/30 text-red-200">
              <span className="font-semibold text-red-300 block mb-1">Red-Flag Symptoms:</span>
              <p className="text-[11px] leading-relaxed">
                If experiencing persistent shortness of breath, chest tightness, wheezing unresponsive to rescue inhalers, or blueish tint on lips, seek emergency clinical care immediately.
              </p>
            </div>
          </div>
        </div>

        {/* 4. Outdoor Workers & Commuters */}
        <div className={`mission-panel p-6 rounded-2xl transition-all space-y-4 ${
          profile.outdoorWorkerInFamily ? 'border-cyan-500/50 shadow-[0_0_24px_rgba(6,182,212,0.15)] ring-1 ring-cyan-500/30' : 'border-slate-800'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Daily Commuters & Field Workers</h3>
                <span className="text-xs text-slate-400">High cumulative inhalation dose in traffic micro-environments</span>
              </div>
            </div>

            {/* Direct Demographic Toggle */}
            <button
              onClick={() => updateProfile({ outdoorWorkerInFamily: !profile.outdoorWorkerInFamily })}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-auto ${
                profile.outdoorWorkerInFamily
                  ? 'bg-teal-400 text-slate-950 shadow-md shadow-teal-500/30'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700 hover:bg-slate-750'
              }`}
            >
              {profile.outdoorWorkerInFamily ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <PlusCircle className="w-3.5 h-3.5" />}
              <span>{profile.outdoorWorkerInFamily ? 'Active in Household' : 'Add to Household'}</span>
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800">
              <span className="font-semibold text-slate-200 block mb-1">Vehicle Ventilation Setting:</span>
              <p className="text-slate-300 leading-relaxed">
                When driving or travelling by car in heavy traffic, set air conditioning to <strong>Internal Recirculation Mode</strong>. This prevents direct suction of truck diesel exhaust into the cabin.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800">
              <span className="font-semibold text-slate-200 block mb-1">Two-Wheeler Commute Defense:</span>
              <p className="text-slate-300 leading-relaxed">
                Riders must use an N95/FFP2 mask with a tight nose-wire seal. Handkerchiefs offer less than 15% filtration efficiency against sub-micron vehicular particles.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
