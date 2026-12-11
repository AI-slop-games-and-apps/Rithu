import type { AppSettings, CalendarEvent } from '../utils/types';
import { DEFAULT_SETTINGS } from '../utils/types';
import { addDays, toIsoDate } from '../utils/calendarMath';

const EVENTS_KEY = 'rithu.events.v1';
const SETTINGS_KEY = 'rithu.settings.v1';

export function buildSeedEvents(todayIso: string): CalendarEvent[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: 'seed-1',
      title: 'Design System Sync',
      date: todayIso,
      allDay: false,
      startTime: '09:30',
      endTime: '10:30',
      category: 'work',
      recurrence: 'weekly',
      location: 'Studio Room B',
      notes: 'Review Material 3 light and dark tonal tokens across Web and Qt QML targets.',
      starred: true,
      updatedAt: nowIso,
    },
    {
      id: 'seed-2',
      title: 'Deep Focus: Release Packaging',
      date: todayIso,
      allDay: false,
      startTime: '13:00',
      endTime: '15:00',
      category: 'focus',
      recurrence: 'none',
      location: 'Desk',
      notes: 'Verify Debian t64 library dependencies and Android 16 KB APK alignment.',
      starred: false,
      updatedAt: nowIso,
    },
    {
      id: 'seed-3',
      title: 'Evening Trail Run',
      date: todayIso,
      allDay: false,
      startTime: '17:30',
      endTime: '18:30',
      category: 'personal',
      recurrence: 'none',
      location: 'Cedar Ridge Loop',
      notes: 'Easy 6 km pace before dinner.',
      starred: false,
      updatedAt: nowIso,
    },
    {
      id: 'seed-4',
      title: 'Sprint Milestone Freeze',
      date: addDays(todayIso, 2),
      allDay: true,
      startTime: '09:00',
      endTime: '17:00',
      category: 'deadline',
      recurrence: 'none',
      location: '',
      notes: 'Tag v1.0.0 release candidate and inspect automated build artifacts.',
      starred: true,
      updatedAt: nowIso,
    },
    {
      id: 'seed-5',
      title: 'Quarterly Roadmap Planning',
      date: addDays(todayIso, 1),
      allDay: false,
      startTime: '11:00',
      endTime: '12:15',
      category: 'work',
      recurrence: 'none',
      location: 'Main Conference Hall',
      notes: 'Align on Q2 offline sync milestones and accessibility audits.',
      starred: false,
      updatedAt: nowIso,
    },
    {
      id: 'seed-6',
      title: 'Dentist Appointment',
      date: addDays(todayIso, 3),
      allDay: false,
      startTime: '14:30',
      endTime: '15:30',
      category: 'personal',
      recurrence: 'none',
      location: 'Harbor Dental Clinic',
      notes: 'Routine 6-month checkup.',
      starred: false,
      updatedAt: nowIso,
    },
    {
      id: 'seed-7',
      title: 'Monthly Architecture Review',
      date: addDays(todayIso, -1),
      allDay: false,
      startTime: '10:00',
      endTime: '11:00',
      category: 'work',
      recurrence: 'monthly',
      location: 'Engineering Wing',
      notes: 'Walk through C++20 model boundaries and QML rendering performance.',
      starred: false,
      updatedAt: nowIso,
    },
    {
      id: 'seed-8',
      title: 'Weekly Reading Block',
      date: addDays(todayIso, 4),
      allDay: false,
      startTime: '08:30',
      endTime: '09:45',
      category: 'focus',
      recurrence: 'weekly',
      location: 'Home Study',
      notes: 'Uninterrupted technical reading and note synthesis.',
      starred: false,
      updatedAt: nowIso,
    },
  ];
}

export const CalendarStorageService = {
  loadEvents(todayIso = toIsoDate(new Date())): CalendarEvent[] {
    try {
      const raw = window.localStorage.getItem(EVENTS_KEY);
      if (!raw) {
        const seeded = buildSeedEvents(todayIso);
        window.localStorage.setItem(EVENTS_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return buildSeedEvents(todayIso);
      }
      return parsed as CalendarEvent[];
    } catch {
      return buildSeedEvents(todayIso);
    }
  },

  saveEvents(events: readonly CalendarEvent[]): void {
    try {
      window.localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
    } catch {
      // Storage quota or restricted mode; keep in-memory state intact.
    }
  },

  loadSettings(): AppSettings {
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        hiddenCategories: Array.isArray(parsed.hiddenCategories) ? parsed.hiddenCategories : [],
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  },

  saveSettings(settings: AppSettings): void {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore write failures in restricted storage contexts.
    }
  },
};
