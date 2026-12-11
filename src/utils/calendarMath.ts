import type {
  CalendarCategoryId,
  CalendarEvent,
  EventDraft,
  EventOccurrence,
  EventValidationErrors,
  EventValidationResult,
  PositionedEvent,
  WeekStartDay,
} from './types';

export interface MonthCell {
  isoDate: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HHMM_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function isValidIsoDate(iso: string): boolean {
  if (!ISO_DATE_RE.test(iso)) return false;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0, 0);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function addDays(iso: string, delta: number): string {
  const dt = parseIsoDate(iso);
  dt.setDate(dt.getDate() + delta);
  return toIsoDate(dt);
}

export function addMonths(iso: string, delta: number): string {
  const dt = parseIsoDate(iso);
  const targetDay = dt.getDate();
  dt.setDate(1);
  dt.setMonth(dt.getMonth() + delta);
  const maxDay = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
  dt.setDate(Math.min(targetDay, maxDay));
  return toIsoDate(dt);
}

export function getWeekdayLabels(weekStartsOn: WeekStartDay, format: 'short' | 'narrow' = 'short'): string[] {
  const shortSun = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const narrowSun = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const base = format === 'short' ? shortSun : narrowSun;
  if (weekStartsOn === 1) {
    return [...base.slice(1), base[0]];
  }
  return base;
}

export function getMonthGridDays(
  year: number,
  monthIndex: number,
  weekStartsOn: WeekStartDay,
  todayIso: string,
): MonthCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1, 12, 0, 0, 0);
  const firstDayOfWeek = firstOfMonth.getDay();
  const leadingOffset = (firstDayOfWeek - weekStartsOn + 7) % 7;

  const gridStart = new Date(year, monthIndex, 1 - leadingOffset, 12, 0, 0, 0);
  const cells: MonthCell[] = [];

  for (let i = 0; i < 42; i++) {
    const current = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i,
      12,
      0,
      0,
      0,
    );
    const isoDate = toIsoDate(current);
    cells.push({
      isoDate,
      dayNumber: current.getDate(),
      inCurrentMonth: current.getMonth() === monthIndex,
      isToday: isoDate === todayIso,
    });
  }

  return cells;
}

export function getWeekDates(anchorIso: string, weekStartsOn: WeekStartDay): string[] {
  const anchor = parseIsoDate(anchorIso);
  const dayOfWeek = anchor.getDay();
  const offset = (dayOfWeek - weekStartsOn + 7) % 7;
  const start = addDays(anchorIso, -offset);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function timeToMinutes(hhmm: string): number {
  const match = HHMM_RE.exec(hhmm);
  if (!match) return 0;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function formatTimeLabel(hhmm: string, use24Hour: boolean): string {
  const match = HHMM_RE.exec(hhmm);
  if (!match) return hhmm;
  const hours = Number(match[1]);
  const minutes = match[2];
  if (use24Hour) {
    return `${pad2(hours)}:${minutes}`;
  }
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${minutes} ${suffix}`;
}

export function formatHourLabel(hour: number, use24Hour: boolean): string {
  if (use24Hour) {
    return `${pad2(hour)}:00`;
  }
  if (hour === 0) return '12 AM';
  if (hour === 12) return '12 PM';
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
}

export function formatMonthYear(iso: string): string {
  const dt = parseIsoDate(iso);
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(dt);
}

export function formatFullDate(iso: string): string {
  const dt = parseIsoDate(iso);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(dt);
}

export function formatShortWeekdayDate(iso: string): { weekday: string; day: number; monthShort: string } {
  const dt = parseIsoDate(iso);
  return {
    weekday: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(dt),
    day: dt.getDate(),
    monthShort: new Intl.DateTimeFormat('en-US', { month: 'short' }).format(dt),
  };
}

export function expandEventOccurrences(
  events: readonly CalendarEvent[],
  rangeStartIso: string,
  rangeEndIso: string,
  hiddenCategories: readonly CalendarCategoryId[] = [],
): EventOccurrence[] {
  const hiddenSet = new Set(hiddenCategories);
  const results: EventOccurrence[] = [];

  for (const event of events) {
    if (hiddenSet.has(event.category)) continue;
    if (!isValidIsoDate(event.date)) continue;

    if (event.recurrence === 'none') {
      if (event.date >= rangeStartIso && event.date <= rangeEndIso) {
        results.push({
          occurrenceKey: `${event.id}::${event.date}`,
          event,
          date: event.date,
          isRecurringInstance: false,
        });
      }
      continue;
    }

    const hardEnd =
      event.recurrenceEndDate && isValidIsoDate(event.recurrenceEndDate) && event.recurrenceEndDate < rangeEndIso
        ? event.recurrenceEndDate
        : rangeEndIso;

    if (event.date > hardEnd) continue;

    // Step forward from the event anchor date while bounding total iterations.
    let cursor = event.date;
    let stepIndex = 0;
    const maxSteps = 500;

    while (cursor <= hardEnd && stepIndex < maxSteps) {
      if (cursor >= rangeStartIso) {
        results.push({
          occurrenceKey: `${event.id}::${cursor}`,
          event,
          date: cursor,
          isRecurringInstance: stepIndex > 0,
        });
      }

      stepIndex += 1;
      if (event.recurrence === 'daily') {
        cursor = addDays(event.date, stepIndex);
      } else if (event.recurrence === 'weekly') {
        cursor = addDays(event.date, stepIndex * 7);
      } else if (event.recurrence === 'monthly') {
        cursor = addMonths(event.date, stepIndex);
      } else {
        break;
      }
    }
  }

  return results.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.event.allDay !== b.event.allDay) return a.event.allDay ? -1 : 1;
    if (a.event.startTime !== b.event.startTime) {
      return a.event.startTime.localeCompare(b.event.startTime);
    }
    return a.event.title.localeCompare(b.event.title);
  });
}

export function layoutDayTimedEvents(occurrences: readonly EventOccurrence[]): PositionedEvent[] {
  const timed = occurrences
    .filter((occ) => !occ.event.allDay)
    .map((occurrence) => {
      const startMinutes = timeToMinutes(occurrence.event.startTime);
      const rawEnd = timeToMinutes(occurrence.event.endTime);
      const endMinutes = Math.max(startMinutes + 30, rawEnd);
      return { occurrence, startMinutes, endMinutes };
    })
    .sort((a, b) => a.startMinutes - b.startMinutes || b.endMinutes - a.endMinutes);

  if (timed.length === 0) return [];

  // Partition into overlap clusters so each cluster calculates its own column count.
  const clusters: (typeof timed)[] = [];
  let currentCluster: typeof timed = [];
  let clusterEnd = -1;

  for (const item of timed) {
    if (currentCluster.length === 0 || item.startMinutes < clusterEnd) {
      currentCluster.push(item);
      clusterEnd = Math.max(clusterEnd, item.endMinutes);
    } else {
      clusters.push(currentCluster);
      currentCluster = [item];
      clusterEnd = item.endMinutes;
    }
  }
  if (currentCluster.length > 0) {
    clusters.push(currentCluster);
  }

  const positioned: PositionedEvent[] = [];

  for (const cluster of clusters) {
    const columnEnds: number[] = [];
    const assigned: { item: (typeof timed)[number]; column: number }[] = [];

    for (const item of cluster) {
      let col = columnEnds.findIndex((end) => end <= item.startMinutes);
      if (col === -1) {
        col = columnEnds.length;
        columnEnds.push(item.endMinutes);
      } else {
        columnEnds[col] = item.endMinutes;
      }
      assigned.push({ item, column: col });
    }

    const totalColumns = Math.max(1, columnEnds.length);
    for (const entry of assigned) {
      positioned.push({
        occurrence: entry.item.occurrence,
        startMinutes: entry.item.startMinutes,
        endMinutes: entry.item.endMinutes,
        column: entry.column,
        totalColumns,
      });
    }
  }

  return positioned;
}

export function validateEventDraft(draft: EventDraft): EventValidationResult {
  const errors: EventValidationErrors = {};

  if (!draft.title.trim()) {
    errors.title = 'Enter a title for this event.';
  } else if (draft.title.trim().length > 120) {
    errors.title = 'Title must be 120 characters or fewer.';
  }

  if (!isValidIsoDate(draft.date)) {
    errors.date = 'Choose a valid date (YYYY-MM-DD).';
  }

  if (!draft.allDay) {
    if (!HHMM_RE.test(draft.startTime) || !HHMM_RE.test(draft.endTime)) {
      errors.time = 'Provide valid start and end times.';
    } else if (timeToMinutes(draft.endTime) <= timeToMinutes(draft.startTime)) {
      errors.time = 'End time must be after start time.';
    }
  }

  if (draft.recurrence !== 'none' && draft.recurrenceEndDate) {
    if (!isValidIsoDate(draft.recurrenceEndDate)) {
      errors.recurrenceEndDate = 'Repeat end date must be valid.';
    } else if (isValidIsoDate(draft.date) && draft.recurrenceEndDate < draft.date) {
      errors.recurrenceEndDate = 'Repeat end date cannot be before the event date.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function filterOccurrencesByQuery(
  occurrences: readonly EventOccurrence[],
  query: string,
): EventOccurrence[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [...occurrences];

  return occurrences.filter(({ event }) => {
    return (
      event.title.toLowerCase().includes(normalized) ||
      event.location.toLowerCase().includes(normalized) ||
      event.notes.toLowerCase().includes(normalized) ||
      event.category.toLowerCase().includes(normalized)
    );
  });
}
