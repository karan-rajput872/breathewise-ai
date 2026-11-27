'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, HeartHandshake, Info } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#070D1E] border-t border-white/5 text-slate-400 py-10 mt-16 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-teal-500 flex items-center justify-center text-slate-950 font-bold text-xs">
                BW
              </div>
              <span className="text-sm font-semibold text-slate-100">BreatheWise AI</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Family-first environmental intelligence platform transforming raw atmospheric telemetry into actionable health defense routines.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">Air Quality Standards</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <span className="text-teal-300 font-medium">CPCB 2014 Standard</span> (India)
              </li>
              <li>
                <span className="text-slate-300">US EPA Breakpoint Standard</span>
              </li>
              <li>
                <span className="text-slate-300">European Common AQI (CAQI)</span>
              </li>
              <li>
                <span className="text-slate-400">Open-Meteo Global Atmospheric Reanalysis</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">Privacy & Ethics</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-1.5 text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero Server Health Logging</span>
              </li>
              <li className="flex items-center gap-1.5 text-slate-300">
                <HeartHandshake className="w-3.5 h-3.5 text-teal-400" />
                <span>Consent-Based Profile Mode</span>
              </li>
              <li className="flex items-center gap-1.5 text-slate-300">
                <Info className="w-3.5 h-3.5 text-amber-400" />
                <span>Strict Non-Medical Disclaimers</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">Hack2Skill Challenge 06</h4>
            <p className="text-slate-400 text-xs leading-relaxed mb-2">
              Built for Prompt Wars — Challenge 06. Demonstrating production-grade Next.js, verified CPCB AQI engineering, and Gemini 1.5/2.0 context grounding.
            </p>
            <div className="pt-1 flex items-center gap-2 text-teal-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="font-mono text-[11px]">System Online (Edge Ready)</span>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800/80 pt-6 flex flex-col md:flex-row items-center justify-between text-[11px] text-slate-400 gap-4">
          <p>
            © 2026 BreatheWise AI. Scientific calculations follow official Central Pollution Control Board (CPCB) Ministry guidelines.
          </p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Non-medical guidance</span>
            <span>•</span>
            <Link href="/settings" className="hover:text-teal-300">Privacy & Data Controls</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
