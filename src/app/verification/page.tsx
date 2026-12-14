'use client';

import React from 'react';
import {
  CheckCircle2,
  ShieldCheck,
  BookOpen,
  Wind,
  Lock,
  Eye,
  Database,
} from 'lucide-react';

export default function VerificationPage() {
  const sections = [
    {
      title: 'CPCB 2014 AQI Calculation',
      subtitle: 'Official Indian National Air Quality Index Breakpoints',
      details:
        'Composite AQI is computed via piecewise linear interpolation across PM2.5, PM10, NO2, O3, SO2, CO, NH3, and Pb. In line with CPCB methodology, at least three valid pollutants—including PM2.5 or PM10—must be present; otherwise the composite AQI is shown as unavailable.',
      icon: Wind,
    },
    {
      title: 'Data Sources & Provenance',
      subtitle: 'Measured Stations vs. Modeled Estimates',
      details:
        'Live air-quality and meteorological readings are fetched from Open-Meteo’s atmospheric model grid and geocoding services. BreatheWise AI distinguishes model-grid estimates from official physical monitoring stations and explicitly labels fallback sample data if live feeds are unreachable.',
      icon: Database,
    },
    {
      title: 'Stagnation & Moisture Context',
      subtitle: 'Transparent Heuristic Limitations',
      details:
        'The Boundary-Layer Stagnation Index (0–100) combines surface wind speed, dew-point depression, and local city time of day. It is an indicative heuristic—not an empirical inversion probability or radiosonde-calibrated dispersion model. Humidity metrics use Sonntag90 and Stull formulations.',
      icon: BookOpen,
    },
    {
      title: 'Privacy & Security',
      subtitle: 'Client-Side Household Preferences',
      details:
        'Household sensitivity settings stay in your browser’s local storage. API keys for the optional AI advisor remain strictly on the server, with 64 KB payload limits, rate limiting, and non-medical safety guardrails.',
      icon: Lock,
    },
    {
      title: 'Accessibility & Clarity',
      subtitle: 'Readable Without Color Alone',
      details:
        'Every air-quality category pairs color with text labels, icons, and numerical readings. Interactive controls support keyboard navigation, modal focus management, screen-reader chart summaries, and reduced-motion preferences.',
      icon: Eye,
    },
    {
      title: 'Automated Quality Checks',
      subtitle: 'Continuous Verification',
      details:
        'BreatheWise AI is verified with automated Vitest suites (covering CPCB math, thermodynamics, CADR sizing, Open-Meteo parsing, cross-component data consistency, and API bounds), TypeScript strict checks, ESLint, and Playwright browser regression tests.',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      <div className="bw-card rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
            <BookOpen className="w-3.5 h-3.5 text-teal-700" />
            <span>Methodology, Sources & Quality</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            How BreatheWise AI Calculates & Presents Air Quality
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Clear explanations of our air-quality standards, weather data sources, privacy practices, and scientific limitations.
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 shrink-0 self-start md:self-auto">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          <span className="text-emerald-900 font-semibold text-xs">
            CPCB 2014 & Open-Meteo Grounded
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sections.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="bw-card p-6 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">{item.title}</h2>
                  <span className="text-xs font-medium text-teal-800">{item.subtitle}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.details}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
