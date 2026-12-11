export type CalendarCategoryId = 'work' | 'personal' | 'focus' | 'deadline';

export type RecurrenceFrequency = 'none' | 'daily' | 'weekly' | 'monthly';

export type CalendarView = 'month' | 'week' | 'day' | 'agenda';

export type ThemePreference = 'light' | 'dark' | 'system';

export type ThemeSeedId = 'deep-teal' | 'slate-indigo' | 'pine-sage' | 'nordic-cobalt';

export interface ThemeSeedOption {
  id: ThemeSeedId;
  name: string;
  swatchHex: string;
}

export const THEME_SEEDS: readonly ThemeSeedOption[] = [
  { id: 'deep-teal', name: 'Deep Teal', swatchHex: '#006874' },
  { id: 'slate-indigo', name: 'Slate Indigo', swatchHex: '#4355b9' },
  { id: 'pine-sage', name: 'Pine Sage', swatchHex: '#2d6a4f' },
  { id: 'nordic-cobalt', name: 'Nordic Cobalt', swatchHex: '#1d5fa7' },
] as const;

export type WeekStartDay = 0 | 1; // 0 = Sunday, 1 = Monday

export interface CalendarCategory {
  id: CalendarCategoryId;
  name: string;
  accentHex: string;
  bgVar: string;
  fgVar: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  allDay: boolean;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  category: CalendarCategoryId;
  recurrence: RecurrenceFrequency;
  recurrenceEndDate?: string; // YYYY-MM-DD
  location: string;
  notes: string;
  starred: boolean;
  updatedAt: string;
}

export type EventDraft = Omit<CalendarEvent, 'id' | 'updatedAt'> & {
  id?: string;
};

export interface EventOccurrence {
  occurrenceKey: string;
  event: CalendarEvent;
  date: string; // YYYY-MM-DD of this specific occurrence
  isRecurringInstance: boolean;
}

export interface PositionedEvent {
  occurrence: EventOccurrence;
  startMinutes: number;
  endMinutes: number;
  column: number;
  totalColumns: number;
}

export interface EventValidationErrors {
  title?: string;
  date?: string;
  time?: string;
  recurrenceEndDate?: string;
}

export interface EventValidationResult {
  valid: boolean;
  errors: EventValidationErrors;
}

export interface AppSettings {
  theme: ThemePreference;
  colorSeed: ThemeSeedId;
  weekStartsOn: WeekStartDay;
  use24Hour: boolean;
  defaultView: CalendarView;
  hiddenCategories: CalendarCategoryId[];
}

export const CALENDAR_CATEGORIES: readonly CalendarCategory[] = [
  {
    id: 'work',
    name: 'Work',
    accentHex: 'var(--md-primary)',
    bgVar: 'var(--cat-work-bg)',
    fgVar: 'var(--cat-work-fg)',
  },
  {
    id: 'personal',
    name: 'Personal',
    accentHex: '#525e7d',
    bgVar: 'var(--cat-personal-bg)',
    fgVar: 'var(--cat-personal-fg)',
  },
  {
    id: 'focus',
    name: 'Focus',
    accentHex: '#15803d',
    bgVar: 'var(--cat-focus-bg)',
    fgVar: 'var(--cat-focus-fg)',
  },
  {
    id: 'deadline',
    name: 'Deadlines',
    accentHex: '#c2410c',
    bgVar: 'var(--cat-deadline-bg)',
    fgVar: 'var(--cat-deadline-fg)',
  },
] as const;

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  colorSeed: 'deep-teal',
  weekStartsOn: 1,
  use24Hour: false,
  defaultView: 'month',
  hiddenCategories: [],
};

export function getCategoryById(id: CalendarCategoryId): CalendarCategory {
  return CALENDAR_CATEGORIES.find((cat) => cat.id === id) ?? CALENDAR_CATEGORIES[0];
}
