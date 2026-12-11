import { useRef, useState, type ChangeEvent } from 'react';
import { Download, Upload, X } from 'lucide-react';
import {
  THEME_SEEDS,
  type AppSettings,
  type CalendarEvent,
  type CalendarView,
  type ThemeSeedId,
  type WeekStartDay,
} from '../utils/types';
import { IcsService } from '../services/icsService';

interface SettingsViewProps {
  settings: AppSettings;
  events: readonly CalendarEvent[];
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onImportEvents: (events: readonly CalendarEvent[]) => number;
  onBackToCalendar: () => void;
}

type SettingsTab = 'calendar' | 'appearance' | 'about';

interface ToggleSwitchProps {
  id: string;
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}

function ToggleSwitch({ id, checked, label, onChange }: ToggleSwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-8 w-13 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors"
      style={{
        backgroundColor: checked ? 'var(--md-primary)' : 'var(--md-outline-variant)',
      }}
    >
      <span
        aria-hidden="true"
        className="block h-6 w-6 rounded-full shadow-sm transition-transform"
        style={{
          backgroundColor: checked
            ? 'var(--md-on-primary)'
            : 'var(--md-surface-container-lowest)',
          transform: checked ? 'translateX(20px)' : 'translateX(0px)',
        }}
      />
    </button>
  );
}

export function SettingsView({
  settings,
  events,
  onUpdateSettings,
  onImportEvents,
  onBackToCalendar,
}: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('appearance');
  const [transferStatus, setTransferStatus] = useState<{
    kind: 'success' | 'error';
    message: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const followSystem = settings.theme === 'system';
  const isDarkChecked = settings.theme === 'dark';

  const handleToggleFollowSystem = (checked: boolean) => {
    if (checked) {
      onUpdateSettings({ theme: 'system' });
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      onUpdateSettings({ theme: prefersDark ? 'dark' : 'light' });
    }
  };

  const handleToggleDarkTheme = (checked: boolean) => {
    onUpdateSettings({ theme: checked ? 'dark' : 'light' });
  };

  const handleSelectSeed = (seedId: ThemeSeedId) => {
    onUpdateSettings({ colorSeed: seedId });
  };

  const handleExportAll = () => {
    IcsService.downloadEvents(events, 'rithu-calendar.ics');
    setTransferStatus({
      kind: 'success',
      message: `Exported ${events.length} ${events.length === 1 ? 'event' : 'events'} to rithu-calendar.ics.`,
    });
  };

  const handleImportChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const result = await IcsService.importFromFile(file);
    if (!result.ok) {
      setTransferStatus({
        kind: 'error',
        message: result.message,
      });
      return;
    }

    const addedCount = onImportEvents(result.events);
    setTransferStatus({
      kind: 'success',
      message:
        addedCount > 0
          ? `Imported ${addedCount} new ${addedCount === 1 ? 'event' : 'events'} from ${file.name}.`
          : `All ${result.events.length} events in ${file.name} are already on your calendar.`,
    });
  };

  return (
    <div
      className="mx-auto flex w-full max-w-xl flex-col overflow-hidden rounded-[28px] border shadow-sm"
      style={{
        backgroundColor: 'var(--md-surface-container-lowest)',
        borderColor: 'var(--md-outline-variant)',
      }}
    >
      {/* Header matching Material 3 Settings Sheet */}
      <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4">
        <div>
          <h1
            className="font-display text-2xl font-bold tracking-tight"
            style={{ color: 'var(--md-on-surface)' }}
          >
            Calendar Settings
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
            Customize calendar preferences, theme, storage, and source details
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToCalendar}
          aria-label="Close settings"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* 3-Tab Material 3 Segmented Bar */}
      <div className="px-6 pb-5">
        <div
          role="tablist"
          aria-label="Settings sections"
          className="grid grid-cols-3 rounded-full border p-1"
          style={{
            borderColor: 'var(--md-outline-variant)',
            backgroundColor: 'var(--md-surface-container-lowest)',
          }}
        >
          {(
            [
              { id: 'calendar', label: 'Calendar' },
              { id: 'appearance', label: 'Appearance' },
              { id: 'about', label: 'About' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className="h-10 rounded-full text-sm font-medium transition-colors"
                style={{
                  backgroundColor: active
                    ? 'var(--md-secondary-container)'
                    : 'transparent',
                  color: active
                    ? 'var(--md-on-secondary-container)'
                    : 'var(--md-on-surface-variant)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="px-6 pb-6">
        {activeTab === 'appearance' && (
          <div role="tabpanel" aria-label="Appearance settings" className="space-y-5">
            {/* Follow System Theme & Accent */}
            <div
              className="flex items-center justify-between gap-4 rounded-2xl p-4"
              style={{ backgroundColor: 'var(--md-surface-container-low)' }}
            >
              <div className="min-w-0">
                <label
                  htmlFor="switch-follow-system"
                  className="block cursor-pointer text-sm font-semibold"
                  style={{ color: 'var(--md-on-surface)' }}
                >
                  Follow System Theme &amp; Accent
                </label>
                <p
                  className="mt-0.5 text-xs leading-relaxed"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Uses Debian (xdg-desktop-portal) or Android (Material You) theme &amp; accent
                  palette
                </p>
              </div>
              <ToggleSwitch
                id="switch-follow-system"
                checked={followSystem}
                label="Follow System Theme and Accent"
                onChange={handleToggleFollowSystem}
              />
            </div>

            {/* Material 3 Color Seed 2x2 Grid */}
            <section aria-label="Material 3 Color Seed">
              <h2
                className="font-display mb-3 text-sm font-semibold"
                style={{ color: 'var(--md-on-surface)' }}
              >
                Material 3 Color Seed
              </h2>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {THEME_SEEDS.map((seed) => {
                  const selected = settings.colorSeed === seed.id;
                  return (
                    <button
                      key={seed.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSelectSeed(seed.id)}
                      className="flex h-12 items-center gap-3 rounded-xl px-4 text-left text-sm font-medium transition-colors"
                      style={{
                        backgroundColor: selected
                          ? 'var(--md-secondary-container)'
                          : 'var(--md-surface-container-low)',
                        color: selected
                          ? 'var(--md-on-secondary-container)'
                          : 'var(--md-on-surface)',
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 rounded-full"
                        style={{ backgroundColor: seed.swatchHex }}
                      />
                      <span className="truncate">{seed.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Dark Theme Switch */}
            <div
              className="flex items-center justify-between gap-4 rounded-2xl p-4"
              style={{ backgroundColor: 'var(--md-surface-container-low)' }}
            >
              <div className="min-w-0">
                <label
                  htmlFor="switch-dark-theme"
                  className="block cursor-pointer text-sm font-semibold"
                  style={{ color: 'var(--md-on-surface)' }}
                >
                  Dark Theme
                </label>
                <p
                  className="mt-0.5 text-xs leading-relaxed"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Updates MaterialTheme.qml default appearance
                </p>
              </div>
              <ToggleSwitch
                id="switch-dark-theme"
                checked={isDarkChecked}
                label="Dark Theme"
                onChange={handleToggleDarkTheme}
              />
            </div>
          </div>
        )}

        {activeTab === 'calendar' && (
          <div role="tabpanel" aria-label="Calendar settings" className="space-y-5">
            <div
              className="space-y-4 rounded-2xl p-4"
              style={{ backgroundColor: 'var(--md-surface-container-low)' }}
            >
              <h2
                className="font-display text-sm font-semibold"
                style={{ color: 'var(--md-on-surface)' }}
              >
                Calendar Preferences
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="pref-week-start"
                    className="mb-1.5 block text-xs font-medium"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  >
                    Week Starts On
                  </label>
                  <select
                    id="pref-week-start"
                    value={settings.weekStartsOn}
                    onChange={(e) =>
                      onUpdateSettings({ weekStartsOn: Number(e.target.value) as WeekStartDay })
                    }
                    className="h-10 w-full rounded-xl border px-3 text-sm"
                    style={{
                      backgroundColor: 'var(--md-surface-container-lowest)',
                      borderColor: 'var(--md-outline-variant)',
                      color: 'var(--md-on-surface)',
                    }}
                  >
                    <option value={1}>Monday</option>
                    <option value={0}>Sunday</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pref-time-format"
                    className="mb-1.5 block text-xs font-medium"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  >
                    Time Format
                  </label>
                  <select
                    id="pref-time-format"
                    value={settings.use24Hour ? '24' : '12'}
                    onChange={(e) => onUpdateSettings({ use24Hour: e.target.value === '24' })}
                    className="h-10 w-full rounded-xl border px-3 text-sm"
                    style={{
                      backgroundColor: 'var(--md-surface-container-lowest)',
                      borderColor: 'var(--md-outline-variant)',
                      color: 'var(--md-on-surface)',
                    }}
                  >
                    <option value="12">12-hour (AM/PM)</option>
                    <option value="24">24-hour (14:00)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pref-default-view"
                    className="mb-1.5 block text-xs font-medium"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  >
                    Default View
                  </label>
                  <select
                    id="pref-default-view"
                    value={settings.defaultView}
                    onChange={(e) =>
                      onUpdateSettings({ defaultView: e.target.value as CalendarView })
                    }
                    className="h-10 w-full rounded-xl border px-3 text-sm"
                    style={{
                      backgroundColor: 'var(--md-surface-container-lowest)',
                      borderColor: 'var(--md-outline-variant)',
                      color: 'var(--md-on-surface)',
                    }}
                  >
                    <option value="month">Month</option>
                    <option value="week">Week</option>
                    <option value="day">Day</option>
                    <option value="agenda">Agenda</option>
                  </select>
                </div>
              </div>
            </div>

            <div
              className="space-y-3 rounded-2xl p-4"
              style={{ backgroundColor: 'var(--md-surface-container-low)' }}
            >
              <div>
                <h2
                  className="font-display text-sm font-semibold"
                  style={{ color: 'var(--md-on-surface)' }}
                >
                  Local Calendar Backup (.ics)
                </h2>
                <p className="mt-0.5 text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                  Import or export RFC 5545 iCalendar files directly on your device.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleExportAll}
                  className="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--md-secondary-container)',
                    color: 'var(--md-on-secondary-container)',
                  }}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Export All (.ics)</span>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".ics,text/calendar"
                  onChange={handleImportChange}
                  className="hidden"
                  aria-label="Import .ics calendar file"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                  style={{
                    backgroundColor: 'var(--md-surface-container-lowest)',
                    borderColor: 'var(--md-outline-variant)',
                    color: 'var(--md-on-surface)',
                  }}
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>Import .ics</span>
                </button>
              </div>

              {transferStatus && (
                <p
                  role={transferStatus.kind === 'error' ? 'alert' : 'status'}
                  className="rounded-xl px-3.5 py-2.5 text-xs font-medium"
                  style={{
                    backgroundColor:
                      transferStatus.kind === 'error'
                        ? 'var(--md-error-container)'
                        : 'var(--md-primary-container)',
                    color:
                      transferStatus.kind === 'error'
                        ? 'var(--md-on-error-container)'
                        : 'var(--md-on-primary-container)',
                  }}
                >
                  {transferStatus.message}
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div role="tabpanel" aria-label="About Rithu" className="space-y-4 text-sm leading-relaxed">
            <div
              className="flex items-center gap-4 rounded-2xl p-4"
              style={{ backgroundColor: 'var(--md-surface-container-low)' }}
            >
              <img
                src="./rithu-icon.svg"
                alt="Rithu icon"
                className="h-12 w-12 rounded-xl"
              />
              <div>
                <h2
                  className="font-display text-lg font-bold"
                  style={{ color: 'var(--md-on-surface)' }}
                >
                  Rithu Calendar
                </h2>
                <p className="text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                  Version 1.0.0 · Local-first Material 3 calendar
                </p>
              </div>
            </div>

            <div
              className="space-y-2 rounded-2xl p-4"
              style={{ backgroundColor: 'var(--md-surface-container-low)' }}
            >
              <h3
                className="font-display text-sm font-semibold"
                style={{ color: 'var(--md-on-surface)' }}
              >
                Cross-Platform Targets
              </h3>
              <ul
                className="space-y-1.5 text-xs leading-relaxed"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                <li>
                  <strong style={{ color: 'var(--md-on-surface)' }}>Web (GitHub Pages):</strong>{' '}
                  React, TypeScript, Vite, and Tailwind CSS with shared Material 3 color seeds.
                </li>
                <li>
                  <strong style={{ color: 'var(--md-on-surface)' }}>Debian Linux (.deb):</strong> Qt
                  6 QML and C++20 packaged for amd64 and arm64 with Debian t64 compatibility.
                </li>
                <li>
                  <strong style={{ color: 'var(--md-on-surface)' }}>Android (.apk):</strong> Native
                  Qt 6 QML and C++20 compiled for arm64-v8a and armeabi-v7a with 16 KB page
                  alignment.
                </li>
              </ul>
            </div>

            <div
              className="space-y-1.5 rounded-2xl p-4"
              style={{ backgroundColor: 'var(--md-surface-container-low)' }}
            >
              <h3
                className="font-display text-sm font-semibold"
                style={{ color: 'var(--md-on-surface)' }}
              >
                Privacy &amp; License
              </h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
                All events stay on your device with zero cloud upload. Released under the MIT
                License (<span className="font-mono-tabular">org.example.rithu</span>).
              </p>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={onBackToCalendar}
                className="h-10 rounded-xl px-4 text-sm font-medium transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--md-primary)',
                  color: 'var(--md-on-primary)',
                }}
              >
                Back to Calendar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
