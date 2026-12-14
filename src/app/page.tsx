'use client';

import React from 'react';
import Link from 'next/link';
import { HeroEarthSection } from '../components/dashboard/HeroEarthSection';
import { StationSelector } from '../components/dashboard/StationSelector';
import { AirOverview } from '../components/dashboard/AirOverview';
import { PollutantGrid } from '../components/dashboard/PollutantGrid';
import { TrendChart } from '../components/dashboard/TrendChart';
import { AtmosphericMoistureDashboard } from '../components/dashboard/AtmosphericMoistureDashboard';
import { ActionSummary } from '../components/dashboard/ActionSummary';
import { ImpactPreviewBanner } from '../components/dashboard/ImpactPreviewBanner';
import {
  ShieldCheck,
  BarChart3,
  Droplets,
  BookOpen,
  ChevronRight,
  Wind,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="space-y-12 pb-16">
      {/* 1. Welcome, Current Reading, Family Summary & Supporting Globe */}
      <section className="space-y-6">
        <HeroEarthSection />
        <StationSelector />
      </section>

      {/* 2. Family Guidance & Tools */}
      <section aria-labelledby="family-guidance-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-teal-700" />
            <h2 id="family-guidance-heading" className="text-xl font-bold text-slate-900 tracking-tight">
              Practical Steps for Your Family
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Everyday tools for schedules, indoor air, and household guidance
          </p>
        </div>

        <ActionSummary />
      </section>

      {/* 3. Pollutant Details & Weather Context */}
      <section aria-labelledby="pollutant-details-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <Wind className="w-5 h-5 text-teal-700" />
            <h2 id="pollutant-details-heading" className="text-xl font-bold text-slate-900 tracking-tight">
              Local Air Quality & Pollutant Breakdown
            </h2>
          </div>
          <span className="text-xs font-medium text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200 self-start sm:self-auto">
            CPCB 2014 Standard
          </span>
        </div>

        <AirOverview />
        <PollutantGrid />
      </section>

      {/* 4. Trends & Forecast */}
      <section aria-labelledby="forecast-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-teal-700" />
            <h2 id="forecast-heading" className="text-xl font-bold text-slate-900 tracking-tight">
              Air Quality Forecast
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            48-hour modeled outlook (Open-Meteo)
          </span>
        </div>

        <TrendChart />
      </section>

      {/* 5. Moisture & Indoor Comfort */}
      <section aria-labelledby="moisture-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <Droplets className="w-5 h-5 text-teal-700" />
            <h2 id="moisture-heading" className="text-xl font-bold text-slate-900 tracking-tight">
              Humidity & Indoor Comfort
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Dew point & ventilation context
          </span>
        </div>

        <AtmosphericMoistureDashboard />
      </section>

      {/* 6. Methodology, Sources & Everyday Impact */}
      <section aria-labelledby="methodology-heading" className="space-y-6">
        <div className="bw-card rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-5 h-5 text-teal-700" />
              <h2 id="methodology-heading" className="text-lg font-bold text-slate-900">
                How This Is Calculated & Data Sources
              </h2>
            </div>
            <Link
              href="/verification"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              <span>Read full methodology & verification</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-600 leading-relaxed pt-2">
            <div className="space-y-1.5">
              <h3 className="font-semibold text-slate-900">CPCB 2014 AQI Standard</h3>
              <p>
                Composite AQI is calculated using Indian Central Pollution Control Board (CPCB) linear breakpoints. At least three pollutants—including PM2.5 or PM10—are required; otherwise the composite reading is shown as unavailable.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-semibold text-slate-900">Measured vs. Modeled Data</h3>
              <p>
                Live atmospheric and weather readings are retrieved from Open-Meteo’s global atmospheric model grid. When upstream feeds are unreachable, BreatheWise AI clearly labels fallback values as illustrative sample data.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-semibold text-slate-900">Non-Medical Guidance</h3>
              <p>
                BreatheWise AI provides general informational guidance to help households plan daily routines. It does not provide medical diagnoses, clinical advice, or guaranteed safety predictions.
              </p>
            </div>
          </div>
        </div>

        <ImpactPreviewBanner />
      </section>
    </div>
  );
}
