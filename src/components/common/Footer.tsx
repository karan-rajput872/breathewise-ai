'use client';

import React from 'react';
import Link from 'next/link';
import { Wind, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#f3f2ee] border-t border-slate-200 text-slate-600 py-12 mt-16 text-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-teal-700 flex items-center justify-center text-white">
                <Wind className="w-4 h-4" />
              </div>
              <span className="text-base font-bold text-slate-900">BreatheWise AI</span>
            </div>
            <p className="text-slate-600 text-xs leading-relaxed">
              Your family’s intelligent air-quality companion. Clear local readings and practical daily guidance for households.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Explore
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-teal-700 transition-colors">
                  Overview
                </Link>
              </li>
              <li>
                <Link href="/explorer" className="hover:text-teal-700 transition-colors">
                  Explore map
                </Link>
              </li>
              <li>
                <Link href="/family" className="hover:text-teal-700 transition-colors">
                  Family guidance
                </Link>
              </li>
              <li>
                <Link href="/planner" className="hover:text-teal-700 transition-colors">
                  Day planner
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Tools & Data
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/indoor" className="hover:text-teal-700 transition-colors">
                  Indoor air optimizer
                </Link>
              </li>
              <li>
                <Link href="/advisor" className="hover:text-teal-700 transition-colors">
                  AI advisor
                </Link>
              </li>
              <li>
                <Link href="/verification" className="hover:text-teal-700 transition-colors">
                  Methodology & sources
                </Link>
              </li>
              <li>
                <Link href="/settings" className="hover:text-teal-700 transition-colors">
                  Privacy & settings
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Standards & Privacy
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <span>Household preferences stay in your browser; no personal health records are stored on servers.</span>
              </li>
              <li>
                Calculations follow the Indian CPCB 2014 AQI breakpoint standard using Open-Meteo atmospheric data.
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-500 gap-3">
          <p>
            © 2026 BreatheWise AI. Informational environmental guidance only — not medical advice.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/verification" className="hover:text-teal-700 transition-colors">
              Data sources
            </Link>
            <span>·</span>
            <Link href="/settings" className="hover:text-teal-700 transition-colors">
              Privacy controls
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
