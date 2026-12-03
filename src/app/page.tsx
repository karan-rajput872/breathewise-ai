'use client';

import React from 'react';
import { HeroEarthSection } from '../components/dashboard/HeroEarthSection';
import { StationSelector } from '../components/dashboard/StationSelector';
import { AirOverview } from '../components/dashboard/AirOverview';
import { PollutantGrid } from '../components/dashboard/PollutantGrid';
import { TrendChart } from '../components/dashboard/TrendChart';
import { AtmosphericMoistureDashboard } from '../components/dashboard/AtmosphericMoistureDashboard';
import { ActionSummary } from '../components/dashboard/ActionSummary';
import { ImpactPreviewBanner } from '../components/dashboard/ImpactPreviewBanner';
import {
  Radio,
  BarChart3,
  ShieldCheck,
  Droplets
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="space-y-10 pb-16">
      {/* ─── COMMAND CONSOLE STAGE 01: 3D PLANETARY EARTH & STATION TELEMETRY ─── */}
      <section className="space-y-4">
        <HeroEarthSection />
        <StationSelector />
      </section>

      {/* ─── COMMAND CONSOLE STAGE 02: LOCALIZED ATMOSPHERIC CHEMISTRY & AIR QUALITY ─── */}
      <section className="space-y-6 pt-2 animate-cinematic-in">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2.5">
            <Radio className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-widest">
              Atmospheric Telemetry & Chemical Species Matrix
            </h2>
          </div>
          <span className="text-[11px] font-mono text-sky-300 bg-sky-500/10 px-2.5 py-0.5 rounded-full border border-sky-500/20">
            CPCB 2014 Protocol
          </span>
        </div>

        <AirOverview />
        <PollutantGrid />
      </section>

      {/* ─── COMMAND CONSOLE STAGE 03: 24-HOUR DIURNAL DISPERSION & INVERSION PREDICTOR ─── */}
      <section className="space-y-4 pt-2 animate-cinematic-in">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-4 h-4 text-teal-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-widest">
              Diurnal Boundary Layer Inversion & Exposure Forecast
            </h2>
          </div>
          <span className="text-[11px] font-mono text-teal-300 bg-teal-500/10 px-2.5 py-0.5 rounded-full border border-teal-500/20">
            48-Hour High-Resolution Run
          </span>
        </div>

        <TrendChart />
      </section>

      {/* ─── COMMAND CONSOLE STAGE 04: ATMOSPHERIC MOISTURE & HYGROSCOPIC DYNAMICS ─── */}
      <section className="space-y-4 pt-2 animate-cinematic-in">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2.5">
            <Droplets className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-widest">
              Atmospheric Moisture, Dew Point & Thermodynamic Saturation
            </h2>
          </div>
          <span className="text-[11px] font-mono text-sky-300 bg-sky-500/10 px-2.5 py-0.5 rounded-full border border-sky-500/20">
            Sonntag90 Physics
          </span>
        </div>

        <AtmosphericMoistureDashboard />
      </section>

      {/* ─── COMMAND CONSOLE STAGE 05: HOUSEHOLD HEALTH DEFENSE & SUSTAINABILITY ─── */}
      <section className="space-y-6 pt-2 animate-cinematic-in">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-widest">
              Actionable Household Interventions & Ecological Mitigation
            </h2>
          </div>
          <span className="text-[11px] font-mono text-emerald-300 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            Evidence-Based Heuristics
          </span>
        </div>

        <ActionSummary />
        <ImpactPreviewBanner />
      </section>
    </div>
  );
}
