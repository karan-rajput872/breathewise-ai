'use client';

import React from 'react';
import Link from 'next/link';
import { useAirData } from '../../lib/context/AirDataContext';
import { useProfile } from '../../lib/context/ProfileContext';
import {
  Calendar,
  Home,
  ShieldCheck,
  MessageSquare,
  ArrowRight
} from 'lucide-react';

export function ActionSummary() {
  const { aqiResult } = useAirData();
  const { profile } = useProfile();

  if (!aqiResult) return null;

  const aqi = aqiResult.aqi;
  const isHighRisk = aqi !== null && aqi > 200;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bw-card p-5 rounded-2xl flex flex-col justify-between group">
        <div className="space-y-3">
          <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700">
            <Calendar className="w-5 h-5" />
          </div>
          <h4 className="text-base font-bold text-slate-900">Daily Activity Planner</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            {isHighRisk
              ? 'Air quality is elevated today. Check cleaner midday windows before scheduling outdoor errands or school commutes.'
              : 'Find the cleanest hours of the day for walks, school runs, and outdoor exercise.'}
          </p>
        </div>
        <Link
          href="/planner"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800"
        >
          <span>Open day planner</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      <div className="bw-card p-5 rounded-2xl flex flex-col justify-between group">
        <div className="space-y-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700">
            <Home className="w-5 h-5" />
          </div>
          <h4 className="text-base font-bold text-slate-900">Indoor Air Guide</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            Calculate the right HEPA purifier size (CADR) for your room and see practical tips for keeping indoor air fresh.
          </p>
        </div>
        <Link
          href="/indoor"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800"
        >
          <span>Size room purifier</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      <div className="bw-card p-5 rounded-2xl flex flex-col justify-between group">
        <div className="space-y-3">
          <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-700">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h4 className="text-base font-bold text-slate-900">Family Guidance</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            Practical, non-medical precautions tailored for {profile.hasChildren ? 'children, ' : ''}{profile.hasElderly ? 'older adults, ' : ''}commuters, and sensitive airways.
          </p>
        </div>
        <Link
          href="/family"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800"
        >
          <span>View family guidance</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      <div className="bw-card p-5 rounded-2xl flex flex-col justify-between group">
        <div className="space-y-3">
          <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
            <MessageSquare className="w-5 h-5" />
          </div>
          <h4 className="text-base font-bold text-slate-900">Ask BreatheWise AI</h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            Ask plain-language questions about today’s reading, ventilation, masks, or outdoor plans for your household.
          </p>
        </div>
        <Link
          href="/advisor"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800"
        >
          <span>Ask AI advisor</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
