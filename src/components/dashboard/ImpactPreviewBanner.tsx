'use client';

import React from 'react';
import Link from 'next/link';
import { Leaf, ArrowRight, ShieldCheck } from 'lucide-react';

export function ImpactPreviewBanner() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-teal-950/60 border border-emerald-500/30 p-6 sm:p-8 shadow-xl">
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold uppercase tracking-wider">
            <Leaf className="w-3.5 h-3.5 text-emerald-400" />
            <span>Dimension 07 // Collective Action & Emission Mitigation</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Transform personal choices into measurable planetary reduction.
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Every green commute shift, optimized indoor purifier schedule, and coordinated household trip prevents toxic tailpipe particulates and cuts direct GHG emissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/simulator"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold text-xs flex items-center gap-2 hover:opacity-95 transition-opacity shadow-lg shadow-emerald-500/20"
          >
            <span>Launch Commute Simulator</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/family"
            className="px-5 py-3 rounded-xl bg-slate-900/90 hover:bg-slate-850 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center gap-2 hover:text-white transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Family Protection Protocols</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
