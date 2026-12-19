'use client';

import React, { useSyncExternalStore } from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme, ThemePreference } from '../../lib/context/ThemeContext';

const THEME_OPTIONS: { key: ThemePreference; label: string; title: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'light', label: 'Light mode', title: 'Light mode', Icon: Sun },
  { key: 'dark', label: 'Dark mode', title: 'Dark mode', Icon: Moon },
  { key: 'system', label: 'System theme', title: 'Follow system theme', Icon: Monitor },
];

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#17243A] border border-slate-200 dark:border-[#26364C] transition-colors"
    >
      {THEME_OPTIONS.map(({ key, label, title, Icon }) => {
        const isActive = mounted && theme === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => setTheme(key)}
            aria-label={label}
            aria-pressed={isActive}
            title={title}
            className={`p-1.5 rounded-md transition-colors outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:focus-visible:ring-sky-400 ${
              isActive
                ? 'bg-white dark:bg-[#080F1D] text-teal-700 dark:text-sky-400 shadow-sm'
                : 'text-slate-500 dark:text-[#8493A8] hover:text-slate-900 dark:hover:text-[#F1F5F9]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
          </button>
        );
      })}
    </div>
  );
}
