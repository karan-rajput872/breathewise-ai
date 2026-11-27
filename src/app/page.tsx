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
import { Globe2, Radio, BarChart3, Activity, Compass, ShieldCheck, Droplets } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="space-y-12 pb-10">
      {/* ─── DIMENSION 01: PLANETARY PERSPECTIVE & STATION SELECTOR ─── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-sky-400 uppercase">
          <Globe2 className="w-3.5 h-3.5" />
          <span>Dimension 01 // Planetary Perspective & Live Stations</span>
        </div>
        <HeroEarthSection />
        <StationSelector />
      </section>

      {/* ─── DIMENSION 02: LOCALIZED ATMOSPHERIC TELEMETRY ─── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-teal-400 uppercase">
          <Radio className="w-3.5 h-3.5" />
          <span>Dimension 02 // Localized Atmospheric Telemetry & CPCB Index</span>
        </div>
        <AirOverview />
      </section>

      {/* ─── DIMENSION 03: CHEMICAL SPECIES BREAKDOWN ─── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-teal-400 uppercase">
          <Activity className="w-3.5 h-3.5" />
          <span>Dimension 03 // Chemical Pollutant Species & Dominant Factors</span>
        </div>
        <PollutantGrid />
      </section>

      {/* ─── DIMENSION 04: 24-HOUR DIURNAL PREDICTIVE FORECAST ─── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-teal-400 uppercase">
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Dimension 04 // 24-Hour Diurnal Predictive Inversion & Dispersion Forecast</span>
        </div>
        <TrendChart />
      </section>

      {/* ─── DIMENSION 05: ATMOSPHERIC MOISTURE & HUMIDITY INTELLIGENCE ─── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-cyan-400 uppercase">
          <Droplets className="w-3.5 h-3.5" />
          <span>Dimension 05 // Atmospheric Moisture, Dew Point & Hygroscopic Dispersion</span>
        </div>
        <AtmosphericMoistureDashboard />
      </section>

      {/* ─── DIMENSION 06: ACTIONABLE HOUSEHOLD INTERVENTIONS ─── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-teal-400 uppercase">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Dimension 06 // Actionable Household & Personal Interventions</span>
        </div>
        <ActionSummary />
      </section>

      {/* ─── DIMENSION 07: SUSTAINABLE IMPACT & COLLECTIVE ACTION ─── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-emerald-400 uppercase">
          <Compass className="w-3.5 h-3.5" />
          <span>Dimension 07 // Collective Action & Emission Mitigation</span>
        </div>
        <ImpactPreviewBanner />
      </section>
    </div>
  );
}
