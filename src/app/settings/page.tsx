'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useProfile } from '../../lib/context/ProfileContext';
import { HouseholdProfile } from '../../types/profile';
import {
  Settings,
  Users2,
  Trash2,
  Save,
  CheckCircle2,
  AlertTriangle,
  Lock,
  RotateCcw,
  X
} from 'lucide-react';

export default function SettingsPage() {
  const { profile, updateProfile, resetToDefault, deleteProfileData } = useProfile();

  const [householdSize, setHouseholdSize] = useState(profile.householdSize);
  const [hasChildren, setHasChildren] = useState(profile.hasChildren);
  const [hasElderly, setHasElderly] = useState(profile.hasElderly);
  const [hasResp, setHasResp] = useState(profile.hasRespiratorySensitivities);
  const [outdoorWorker, setOutdoorWorker] = useState(profile.outdoorWorkerInFamily);
  const [commuteMinutes, setCommuteMinutes] = useState(profile.typicalCommuteMinutes);
  const [commuteMode, setCommuteMode] = useState(profile.commuteMode);
  const [purifierAvailable, setPurifierAvailable] = useState(profile.airPurifierAvailable);
  const [budgetTier, setBudgetTier] = useState(profile.approximateBudgetLevel);

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const deleteTriggerBtnRef = useRef<HTMLButtonElement | null>(null);
  const prevShowDeleteModalRef = useRef(false);

  useEffect(() => {
    if (showDeleteModal) {
      // 1. Initial focus on Cancel button (safe default)
      cancelBtnRef.current?.focus();

      const handleKeyDown = (e: KeyboardEvent) => {
        // 2. Escape key dismissal
        if (e.key === 'Escape') {
          e.preventDefault();
          setShowDeleteModal(false);
          return;
        }

        // 3. Cyclical keyboard focus trap (Tab & Shift+Tab containment)
        if (e.key === 'Tab') {
          const dialog = dialogRef.current;
          if (!dialog) return;

          const focusableElements = Array.from(
            dialog.querySelectorAll<HTMLElement>(
              'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]):not([disabled])'
            )
          ).filter((el) => el.offsetParent !== null || el.offsetWidth > 0 || el.offsetHeight > 0);

          if (focusableElements.length === 0) {
            e.preventDefault();
            return;
          }

          const firstElement = focusableElements[0];
          const lastElement = focusableElements[focusableElements.length - 1];

          if (e.shiftKey) {
            if (document.activeElement === firstElement || !dialog.contains(document.activeElement)) {
              e.preventDefault();
              lastElement.focus();
            }
          } else {
            if (document.activeElement === lastElement || !dialog.contains(document.activeElement)) {
              e.preventDefault();
              firstElement.focus();
            }
          }
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    } else if (prevShowDeleteModalRef.current) {
      // 4. Focus restoration to the original trigger button
      deleteTriggerBtnRef.current?.focus();
    }
    prevShowDeleteModalRef.current = showDeleteModal;
  }, [showDeleteModal]);

  // Synchronize form inputs whenever the underlying profile changes
  useEffect(() => {
    queueMicrotask(() => {
      setHouseholdSize(profile.householdSize);
      setHasChildren(profile.hasChildren);
      setHasElderly(profile.hasElderly);
      setHasResp(profile.hasRespiratorySensitivities);
      setOutdoorWorker(profile.outdoorWorkerInFamily);
      setCommuteMinutes(profile.typicalCommuteMinutes);
      setCommuteMode(profile.commuteMode);
      setPurifierAvailable(profile.airPurifierAvailable);
      setBudgetTier(profile.approximateBudgetLevel);
    });
  }, [profile]);

  const handleSave = () => {
    updateProfile({
      householdSize,
      hasChildren,
      hasElderly,
      hasRespiratorySensitivities: hasResp,
      outdoorWorkerInFamily: outdoorWorker,
      typicalCommuteMinutes: commuteMinutes,
      commuteMode,
      airPurifierAvailable: purifierAvailable,
      approximateBudgetLevel: budgetTier,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleReset = () => {
    resetToDefault();
    setFeedbackMessage('Household preferences have been reset to factory defaults.');
    setTimeout(() => setFeedbackMessage(null), 3500);
  };

  const confirmDeleteAction = () => {
    deleteProfileData();
    setShowDeleteModal(false);
    setFeedbackMessage('All local storage profile data has been cleared. Reverted to Guest Mode.');
    setTimeout(() => setFeedbackMessage(null), 3500);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header Banner: Mission Control System Configuration & Sensor Calibration */}
      <div className="mission-panel-glow hud-bracket rounded-3xl p-6 sm:p-8 space-y-3 relative overflow-hidden">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 telemetry-tag">
          <Settings className="w-3.5 h-3.5 text-cyan-400" />
          <span>Mission Control • System Configuration & Privacy Calibration</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          Household Profile & Privacy Settings
        </h1>

        <p className="text-sm text-slate-300 leading-relaxed">
          Manage your household&apos;s sensitivity parameters. All data is kept locally on your client machine in Guest Mode and is never logged to external advertising or medical profiling databases.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono text-cyan-300/80">
          <span>DATA STORAGE: CLIENT AIR-GAPPED</span>
          <span>•</span>
          <span>EXTERNAL TELEMETRY LEAKAGE: 0%</span>
          <span>•</span>
          <span>GUEST MODE: VERIFIED</span>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-fadeIn font-mono">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Household preferences saved and synchronized with air quality engine.</span>
        </div>
      )}

      {feedbackMessage && (
        <div className="p-4 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs flex items-center gap-2 animate-fadeIn font-mono">
          <CheckCircle2 className="w-4 h-4 text-cyan-400" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Main Settings Card */}
      <div className="mission-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2 pb-4 border-b border-slate-800">
          <Users2 className="w-5 h-5 text-teal-400" />
          <h2 className="text-base font-bold text-white">Household Demographics & Sensitivities</h2>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <label htmlFor="household-size" className="text-slate-300 block mb-1 font-semibold">Household Size (People):</label>
            <input
              id="household-size"
              type="number"
              min="1"
              max="20"
              value={householdSize}
              onChange={(e) => setHouseholdSize(Number(e.target.value))}
              className="w-full sm:w-48 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
              <input
                type="checkbox"
                checked={hasChildren}
                onChange={(e) => setHasChildren(e.target.checked)}
                className="rounded text-teal-500 focus:ring-teal-400"
              />
              <div>
                <span className="font-semibold text-slate-200 block">Children (Under 14) present</span>
                <span className="text-[10px] text-slate-400">Triggers pediatric outdoor exertion limits</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
              <input
                type="checkbox"
                checked={hasElderly}
                onChange={(e) => setHasElderly(e.target.checked)}
                className="rounded text-teal-500 focus:ring-teal-400"
              />
              <div>
                <span className="font-semibold text-slate-200 block">Elderly (Over 65) present</span>
                <span className="text-[10px] text-slate-400">Triggers morning smog & heart health warnings</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
              <input
                type="checkbox"
                checked={hasResp}
                onChange={(e) => setHasResp(e.target.checked)}
                className="rounded text-teal-500 focus:ring-teal-400"
              />
              <div>
                <span className="font-semibold text-slate-200 block">Respiratory Sensitivities (Asthma/COPD)</span>
                <span className="text-[10px] text-slate-400">Enforces strict indoor air containment advice</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
              <input
                type="checkbox"
                checked={outdoorWorker}
                onChange={(e) => setOutdoorWorker(e.target.checked)}
                className="rounded text-teal-500 focus:ring-teal-400"
              />
              <div>
                <span className="font-semibold text-slate-200 block">Daily Outdoor Worker in Family</span>
                <span className="text-[10px] text-slate-400">Advises N95 mask rotation & nasal saline wash</span>
              </div>
            </label>
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-4">
            <div>
              <label htmlFor="settings-commute-mode" className="text-slate-300 block mb-1 font-semibold">Primary Daily Commute Mode:</label>
              <select
                id="settings-commute-mode"
                value={commuteMode}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setCommuteMode(e.target.value as HouseholdProfile['commuteMode'])}
                className="w-full sm:w-72 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-teal-500"
              >
                <option value="two_wheeler">Two-Wheeler (Motorcycle / Scooter)</option>
                <option value="car_combustion">Private Combustion Car</option>
                <option value="public_transit">Public Transit (Metro / Bus)</option>
                <option value="walking_cycling">Walking / Cycling</option>
                <option value="remote_work">Work from Home / Remote</option>
              </select>
            </div>

            <div>
              <label htmlFor="settings-commute-minutes" className="text-slate-300 block mb-1 font-semibold">One-Way Commute Duration (Minutes):</label>
              <input
                id="settings-commute-minutes"
                type="number"
                min="5"
                max="180"
                value={commuteMinutes}
                onChange={(e) => setCommuteMinutes(Number(e.target.value))}
                className="w-full sm:w-48 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
            <input
              type="checkbox"
              checked={purifierAvailable}
              onChange={(e) => setPurifierAvailable(e.target.checked)}
              className="rounded text-teal-500 focus:ring-teal-400"
            />
            <div>
              <span className="font-semibold text-slate-200 block">Air Purifier currently owned and operational</span>
              <span className="text-[10px] text-slate-400">Enables purifier filter maintenance and speed guidance</span>
            </div>
          </label>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-slate-400 text-[11px]">
            <Lock className="w-3.5 h-3.5 text-teal-400" />
            <span>Encrypted local storage representation (Guest Mode)</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>

            <button
              ref={deleteTriggerBtnRef}
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="px-4 py-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/60 font-semibold text-xs flex items-center gap-1.5 transition-colors focus:ring-2 focus:ring-red-400"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Data</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="px-6 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 hover:opacity-90 transition-opacity shadow-lg shadow-teal-500/20"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      </div>

      {/* IN-APP ACCESSIBLE DELETION CONFIRMATION MODAL (NO BROWSER POPUPS) */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-desc"
            className="bg-[#0b132b] border border-red-500/40 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between text-red-400">
              <div className="flex items-center gap-2 font-bold text-base">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <h3 id="delete-dialog-title">Delete All Household Data?</h3>
              </div>
              <button
                onClick={() => setShowDeleteModal(false)}
                aria-label="Close dialog"
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p id="delete-dialog-desc" className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to permanently delete all stored household sensitivities, commute preferences, and local cache? The application will immediately revert to default Guest Mode.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                ref={cancelBtnRef}
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700 transition-colors focus:ring-2 focus:ring-slate-400"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteAction}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-colors shadow-lg shadow-red-600/30 focus:ring-2 focus:ring-red-400"
              >
                Yes, Delete Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
