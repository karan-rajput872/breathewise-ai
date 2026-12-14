'use client';

import React from 'react';
import Link from 'next/link';
import { Leaf, ArrowRight, ShieldCheck } from 'lucide-react';

export function ImpactPreviewBanner() {
  return (
    <div className="bw-card rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-teal-50/70 via-white to-emerald-50/40">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100/70 text-teal-800 text-xs font-semibold">
            <Leaf className="w-3.5 h-3.5 text-teal-700" />
            <span>Everyday Choices & Cleaner Commutes</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            See how small commute and home habits reduce exposure.
          </h3>

          <p className="text-sm text-slate-600 leading-relaxed">
            Estimate how switching short car trips to transit or walking, timing ventilation, and running HEPA filtration can lower household exposure and local emissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/simulator"
            className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs flex items-center gap-2 transition-colors shadow-sm"
          >
            <span>Try commute simulator</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/family"
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold text-xs flex items-center gap-2 transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-teal-700" />
            <span>Family guidance</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
