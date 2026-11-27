'use client';

import React from 'react';
import Link from 'next/link';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import {
  CalendarCheck2,
  Home,
  ShieldAlert,
  Bot,
  ArrowRight
} from 'lucide-react';

export function ActionSummary() {
  const { aqiResult } = useAirData();
  const { profile } = useProfile();

  if (!aqiResult) return null;

  const aqi = aqiResult.aqi || 120;
  const isHighRisk = aqi > 200;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Day Planner Quick Link */}
      <div className="p-5 rounded-xl bg-gradient-to-b from-slate-900 to-[#0C152B] border border-slate-800 hover:border-teal-500/50 transition-all flex flex-col justify-between group">
        <div className="space-y-3">
          <div className="w-9 h-9 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 group-hover:scale-105 transition-transform">
            <CalendarCheck2 className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-white tracking-tight">&quot;Your Day, Breathe Better&quot;</h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            {isHighRisk
              ? 'Urgent time-of-day exposure shifts required for outdoor commutes & morning sports.'
              : 'Personalized hourly recommendations aligned with your household sensitivity profile.'}
          </p>
        </div>
        <Link
          href="/planner"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-400 group-hover:text-teal-300"
        >
          <span>View Custom Schedule</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* 2. Indoor Air Optimizer Quick Link */}
      <div className="p-5 rounded-xl bg-gradient-to-b from-slate-900 to-[#0C152B] border border-slate-800 hover:border-emerald-500/50 transition-all flex flex-col justify-between group">
        <div className="space-y-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
            <Home className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-white tracking-tight">Indoor Air Optimizer</h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            Calculate exact CADR (Clean Air Delivery Rate) room requirements and non-ozone home sealing tactics.
          </p>
        </div>
        <Link
          href="/indoor"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 group-hover:text-emerald-300"
        >
          <span>Size Room Purifier</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* 3. Family Shield Intelligence */}
      <div className="p-5 rounded-xl bg-gradient-to-b from-slate-900 to-[#0C152B] border border-slate-800 hover:border-indigo-500/50 transition-all flex flex-col justify-between group">
        <div className="space-y-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-white tracking-tight">Family Protection Shield</h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            Tailored health precautions for {profile.hasChildren ? 'children, ' : ''}{profile.hasElderly ? 'seniors, ' : ''}outdoor workers, and sensitive airways.
          </p>
        </div>
        <Link
          href="/family"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 group-hover:text-indigo-300"
        >
          <span>Review Family Protocols</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* 4. AI Advisor Quick Link */}
      <div className="p-5 rounded-xl bg-gradient-to-b from-slate-900 to-[#0C152B] border border-slate-800 hover:border-cyan-500/50 transition-all flex flex-col justify-between group">
        <div className="space-y-3">
          <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
            <Bot className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-white tracking-tight">BreatheWise AI Advisor</h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            Ask Gemini AI context-grounded environmental questions with zero hallucination guardrails.
          </p>
        </div>
        <Link
          href="/advisor"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 group-hover:text-cyan-300"
        >
          <span>Ask AI Advisor</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
