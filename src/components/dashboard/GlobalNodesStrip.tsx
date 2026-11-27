'use client';

import React from 'react';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import { GLOBAL_MONITORING_CITIES } from '../../lib/data/globalCities';
import { ArrowRight, Activity } from 'lucide-react';
import Link from 'next/link';

export function GlobalNodesStrip() {
  const { selectLocation } = useAirData();
  const { profile } = useProfile();

  // Select top featured metropolitan monitoring stations
  const featuredCities = GLOBAL_MONITORING_CITIES.slice(0, 8);

  return (
    <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 space-y-4 shadow-lg backdrop-blur-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-teal-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Planetary Sensor Nodes // Instant Telemetry Switcher
          </h3>
        </div>
        <Link
          href="/explorer"
          className="text-xs font-semibold text-teal-400 hover:text-teal-300 flex items-center gap-1 transition-colors"
        >
          <span>Open Full GIS Map</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {featuredCities.map((city) => {
          const isActive = profile.location.displayName.toLowerCase().includes(city.name.toLowerCase());
          return (
            <button
              key={city.id}
              onClick={() => {
                selectLocation({
                  name: city.name,
                  country: city.country,
                  latitude: city.latitude,
                  longitude: city.longitude,
                });
              }}
              className={`p-3 rounded-xl border text-left transition-all ${
                isActive
                  ? 'bg-teal-500/15 border-teal-400 ring-1 ring-teal-400/30'
                  : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-mono truncate">{city.country}</span>
                {isActive && <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping" />}
              </div>
              <div className="mt-1 font-bold text-xs text-white truncate">{city.name}</div>
              <div className="mt-1.5 text-[9px] text-teal-400/90 font-mono">
                {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
