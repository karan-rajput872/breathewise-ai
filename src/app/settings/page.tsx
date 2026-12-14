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
      {/* Header Banner */}
      <div className="bw-card p-6 sm:p-8 space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-medium">
          <Settings className="w-3.5 h-3.5 text-teal-700" />
          <span>Profile &amp; Privacy</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-[#0f172a] tracking-tight">
          Household Profile &amp; Privacy Settings
        </h1>

        <p className="text-sm text-[#475569] leading-relaxed">
          Manage your household&apos;s sensitivity preferences. All settings are stored locally on your device in Guest Mode and are never sent to external advertising or medical profiling services.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#475569]">
          <span className="px-2.5 py-1 rounded-full bg-[#f3f2ee] border border-[#e2e8f0]">Stored locally on your device</span>
          <span className="px-2.5 py-1 rounded-full bg-[#f3f2ee] border border-[#e2e8f0]">No account required</span>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          <span>Household preferences saved.</span>
        </div>
      )}

      {feedbackMessage && (
        <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 text-teal-900 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-teal-700" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Main Settings Card */}
      <div className="bw-card p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2 pb-4 border-b border-[#e2e8f0]">
          <Users2 className="w-5 h-5 text-[#0f766e]" />
          <h2 className="text-base font-semibold text-[#0f172a]">Household details &amp; sensitivities</h2>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <label htmlFor="household-size" className="text-[#0f172a] block mb-1.5 font-semibold">Household size (people):</label>
            <input
              id="household-size"
              type="number"
              min="1"
              max="20"
              value={householdSize}
              onChange={(e) => setHouseholdSize(Number(e.target.value))}
              className="w-full sm:w-48 px-3 py-2 rounded-xl bg-white border border-[#e2e8f0] text-[#0f172a] focus:outline-none focus:border-[#0f766e]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <label className="flex items-center gap-3 p-3 rounded-xl bg-[#f3f2ee]/60 border border-[#e2e8f0] cursor-pointer hover:border-teal-300 transition-colors">
              <input
                type="checkbox"
                checked={hasChildren}
                onChange={(e) => setHasChildren(e.target.checked)}
                className="rounded text-[#0f766e] focus:ring-[#0f766e]"
              />
              <div>
                <span className="font-semibold text-[#0f172a] block">Children (under 14) in household</span>
                <span className="text-[11px] text-[#475569]">Adds child-focused outdoor activity tips</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl bg-[#f3f2ee]/60 border border-[#e2e8f0] cursor-pointer hover:border-teal-300 transition-colors">
              <input
                type="checkbox"
                checked={hasElderly}
                onChange={(e) => setHasElderly(e.target.checked)}
                className="rounded text-[#0f766e] focus:ring-[#0f766e]"
              />
              <div>
                <span className="font-semibold text-[#0f172a] block">Older adults (65+) in household</span>
                <span className="text-[11px] text-[#475569]">Highlights morning smog and pacing guidance</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl bg-[#f3f2ee]/60 border border-[#e2e8f0] cursor-pointer hover:border-teal-300 transition-colors">
              <input
                type="checkbox"
                checked={hasResp}
                onChange={(e) => setHasResp(e.target.checked)}
                className="rounded text-[#0f766e] focus:ring-[#0f766e]"
              />
              <div>
                <span className="font-semibold text-[#0f172a] block">Breathing sensitivities (e.g., asthma)</span>
                <span className="text-[11px] text-[#475569]">Prioritizes indoor air care and precaution alerts</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl bg-[#f3f2ee]/60 border border-[#e2e8f0] cursor-pointer hover:border-teal-300 transition-colors">
              <input
                type="checkbox"
                checked={outdoorWorker}
                onChange={(e) => setOutdoorWorker(e.target.checked)}
                className="rounded text-[#0f766e] focus:ring-[#0f766e]"
              />
              <div>
                <span className="font-semibold text-[#0f172a] block">Daily outdoor worker in family</span>
                <span className="text-[11px] text-[#475569]">Includes fit-checked mask and break reminders</span>
              </div>
            </label>
          </div>

          <div className="pt-4 border-t border-[#e2e8f0] space-y-4">
            <div>
              <label htmlFor="settings-commute-mode" className="text-[#0f172a] block mb-1.5 font-semibold">Primary daily commute mode:</label>
              <select
                id="settings-commute-mode"
                value={commuteMode}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setCommuteMode(e.target.value as HouseholdProfile['commuteMode'])}
                className="w-full sm:w-72 px-3 py-2 rounded-xl bg-white border border-[#e2e8f0] text-[#0f172a] focus:outline-none focus:border-[#0f766e]"
              >
                <option value="two_wheeler">Two-Wheeler (Motorcycle / Scooter)</option>
                <option value="car_combustion">Private Combustion Car</option>
                <option value="public_transit">Public Transit (Metro / Bus)</option>
                <option value="walking_cycling">Walking / Cycling</option>
                <option value="remote_work">Work from Home / Remote</option>
              </select>
            </div>

            <div>
              <label htmlFor="settings-commute-minutes" className="text-[#0f172a] block mb-1.5 font-semibold">One-way commute duration (minutes):</label>
              <input
                id="settings-commute-minutes"
                type="number"
                min="5"
                max="180"
                value={commuteMinutes}
                onChange={(e) => setCommuteMinutes(Number(e.target.value))}
                className="w-full sm:w-48 px-3 py-2 rounded-xl bg-white border border-[#e2e8f0] text-[#0f172a] focus:outline-none focus:border-[#0f766e]"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 p-3 rounded-xl bg-[#f3f2ee]/60 border border-[#e2e8f0] cursor-pointer hover:border-teal-300 transition-colors">
            <input
              type="checkbox"
              checked={purifierAvailable}
              onChange={(e) => setPurifierAvailable(e.target.checked)}
              className="rounded text-[#0f766e] focus:ring-[#0f766e]"
            />
            <div>
              <span className="font-semibold text-[#0f172a] block">Air purifier currently owned and working</span>
              <span className="text-[11px] text-[#475569]">Includes purifier fan speed and filter reminders</span>
            </div>
          </label>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-[#e2e8f0] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[#475569] text-xs">
            <Lock className="w-3.5 h-3.5 text-[#0f766e]" />
            <span>Stored locally in your browser (Guest Mode)</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-xl bg-[#f3f2ee] hover:bg-[#e7e5df] text-[#0f172a] border border-[#e2e8f0] font-semibold text-xs flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>

            <button
              ref={deleteTriggerBtnRef}
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-semibold text-xs flex items-center gap-1.5 transition-colors focus:ring-2 focus:ring-red-400"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Data</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="px-6 py-2 rounded-xl bg-[#0f766e] hover:bg-[#0d655e] text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      </div>

      {/* IN-APP ACCESSIBLE DELETION CONFIRMATION MODAL (NO BROWSER POPUPS) */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-desc"
            className="bg-white border border-red-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between text-red-700">
              <div className="flex items-center gap-2 font-bold text-base">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <h3 id="delete-dialog-title">Delete All Household Data?</h3>
              </div>
              <button
                onClick={() => setShowDeleteModal(false)}
                aria-label="Close dialog"
                className="text-[#475569] hover:text-[#0f172a] p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p id="delete-dialog-desc" className="text-xs text-[#475569] leading-relaxed">
              Are you sure you want to permanently delete all stored household sensitivities, commute preferences, and local cache? The application will immediately revert to default Guest Mode.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                ref={cancelBtnRef}
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded-xl bg-[#f3f2ee] text-[#0f172a] border border-[#e2e8f0] text-xs font-semibold hover:bg-[#e7e5df] transition-colors focus:ring-2 focus:ring-slate-400"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteAction}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors shadow-sm focus:ring-2 focus:ring-red-400"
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
