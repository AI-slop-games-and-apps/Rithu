import type { CalendarCategoryId, CalendarEvent, RecurrenceFrequency } from './types';
import { addDays, isValidIsoDate, pad2 } from './calendarMath';

export type IcsParseErrorCode = 'EMPTY_FILE' | 'INVALID_HEADER' | 'NO_EVENTS';

export type IcsParseResult =
  | { ok: true; events: CalendarEvent[]; skippedCount: number }
  | { ok: false; errorCode: IcsParseErrorCode; message: string };

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function unescapeIcsText(value: string): string {
  return value
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\');
}

function formatIcsDateCompact(isoDate: string): string {
  return isoDate.replace(/-/g, '');
}

function formatIcsDateTime(isoDate: string, hhmm: string): string {
  const [h, m] = hhmm.split(':');
  return `${formatIcsDateCompact(isoDate)}T${h}${m}00`;
}

function formatUtcStamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

export function exportEventsToIcs(events: readonly CalendarEvent[], now = new Date()): string {
  const stamp = formatUtcStamp(now);
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rithu//Cross-Platform Calendar 1.0//EN',
    'CALSCALE:GREGORIAN',
  ];

  for (const event of events) {
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${event.id}@rithu.local`);
    lines.push(`DTSTAMP:${stamp}`);
    if (event.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${formatIcsDateCompact(event.date)}`);
      lines.push(`DTEND;VALUE=DATE:${formatIcsDateCompact(addDays(event.date, 1))}`);
    } else {
      lines.push(`DTSTART:${formatIcsDateTime(event.date, event.startTime)}`);
      lines.push(`DTEND:${formatIcsDateTime(event.date, event.endTime)}`);
    }
    lines.push(`SUMMARY:${escapeIcsText(event.title)}`);
    lines.push(`CATEGORIES:${event.category.toUpperCase()}`);
    if (event.location.trim()) {
      lines.push(`LOCATION:${escapeIcsText(event.location.trim())}`);
    }
    if (event.notes.trim()) {
      lines.push(`DESCRIPTION:${escapeIcsText(event.notes.trim())}`);
    }
    if (event.recurrence !== 'none') {
      const freq = event.recurrence.toUpperCase();
      const untilPart =
        event.recurrenceEndDate && isValidIsoDate(event.recurrenceEndDate)
          ? `;UNTIL=${formatIcsDateCompact(event.recurrenceEndDate)}T235959Z`
          : '';
      lines.push(`RRULE:FREQ=${freq}${untilPart}`);
    }
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return `${lines.join('\r\n')}\r\n`;
}

function unfoldIcsLines(rawText: string): string[] {
  const rawLines = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const unfolded: string[] = [];

  for (const line of rawLines) {
    if ((line.startsWith(' ') || line.startsWith('\t')) && unfolded.length > 0) {
      unfolded[unfolded.length - 1] += line.slice(1);
    } else if (line.trim().length > 0) {
      unfolded.push(line);
    }
  }

  return unfolded;
}

function parseIcsDateValue(raw: string): { date: string; time?: string } | null {
  const cleaned = raw.trim();
  const dateOnly = /^(\d{4})(\d{2})(\d{2})$/.exec(cleaned);
  if (dateOnly) {
    const iso = `${dateOnly[1]}-${dateOnly[2]}-${dateOnly[3]}`;
    return isValidIsoDate(iso) ? { date: iso } : null;
  }

  const dateTime = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})\d{2}Z?$/.exec(cleaned);
  if (dateTime) {
    const iso = `${dateTime[1]}-${dateTime[2]}-${dateTime[3]}`;
    if (!isValidIsoDate(iso)) return null;
    return { date: iso, time: `${dateTime[4]}:${dateTime[5]}` };
  }

  return null;
}

function mapCategory(rawCategory?: string): CalendarCategoryId {
  const lower = (rawCategory ?? '').trim().toLowerCase();
  if (lower === 'personal') return 'personal';
  if (lower === 'focus') return 'focus';
  if (lower === 'deadline' || lower === 'deadlines') return 'deadline';
  return 'work';
}

function parseRrule(rawRrule?: string): { recurrence: RecurrenceFrequency; endDate?: string } {
  if (!rawRrule) return { recurrence: 'none' };
  const parts = rawRrule.split(';');
  let recurrence: RecurrenceFrequency = 'none';
  let endDate: string | undefined;

  for (const part of parts) {
    const [k, v] = part.split('=');
    const key = k?.trim().toUpperCase();
    const val = v?.trim().toUpperCase();
    if (key === 'FREQ') {
      if (val === 'DAILY') recurrence = 'daily';
      else if (val === 'WEEKLY') recurrence = 'weekly';
      else if (val === 'MONTHLY') recurrence = 'monthly';
    } else if (key === 'UNTIL' && val) {
      const parsed = parseIcsDateValue(val);
      if (parsed) endDate = parsed.date;
    }
  }

  return { recurrence, endDate };
}

export function parseIcsContent(rawText: string): IcsParseResult {
  if (!rawText || !rawText.trim()) {
    return {
      ok: false,
      errorCode: 'EMPTY_FILE',
      message: 'The selected calendar file is empty.',
    };
  }

  const lines = unfoldIcsLines(rawText);
  if (!lines.some((line) => line.toUpperCase() === 'BEGIN:VCALENDAR')) {
    return {
      ok: false,
      errorCode: 'INVALID_HEADER',
      message: 'Unsupported file format. Select a standard iCalendar (.ics) file.',
    };
  }

  const events: CalendarEvent[] = [];
  let skippedCount = 0;
  let inEvent = false;
  let current: Record<string, { params: string; value: string }> = {};

  for (const line of lines) {
    const upper = line.toUpperCase();
    if (upper === 'BEGIN:VEVENT') {
      inEvent = true;
      current = {};
      continue;
    }

    if (upper === 'END:VEVENT') {
      inEvent = false;
      const summary = current.SUMMARY?.value ? unescapeIcsText(current.SUMMARY.value).trim() : '';
      const dtStartRaw = current.DTSTART;
      const parsedStart = dtStartRaw ? parseIcsDateValue(dtStartRaw.value) : null;

      if (!summary || !parsedStart) {
        skippedCount += 1;
        continue;
      }

      const isDateOnly =
        !parsedStart.time || (dtStartRaw?.params.toUpperCase().includes('VALUE=DATE') ?? false);
      const parsedEnd = current.DTEND ? parseIcsDateValue(current.DTEND.value) : null;
      const startTime = isDateOnly ? '09:00' : parsedStart.time ?? '09:00';
      let endTime = isDateOnly ? '10:00' : parsedEnd?.time ?? '10:00';
      if (!isDateOnly && endTime <= startTime) {
        const [h, m] = startTime.split(':').map(Number);
        const nextHour = Math.min(23, h + 1);
        endTime = `${pad2(nextHour)}:${pad2(m)}`;
      }

      const rrule = parseRrule(current.RRULE?.value);
      const rawUid = current.UID?.value?.split('@')[0]?.trim();
      const id = rawUid && rawUid.length > 0 ? rawUid : `ics-${Date.now()}-${events.length + 1}`;

      events.push({
        id,
        title: summary,
        date: parsedStart.date,
        allDay: isDateOnly,
        startTime,
        endTime,
        category: mapCategory(current.CATEGORIES?.value),
        recurrence: rrule.recurrence,
        recurrenceEndDate: rrule.endDate,
        location: current.LOCATION?.value ? unescapeIcsText(current.LOCATION.value) : '',
        notes: current.DESCRIPTION?.value ? unescapeIcsText(current.DESCRIPTION.value) : '',
        starred: false,
        updatedAt: new Date().toISOString(),
      });
      continue;
    }

    if (!inEvent) continue;
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const left = line.slice(0, colonIdx);
    const value = line.slice(colonIdx + 1);
    const semiIdx = left.indexOf(';');
    const propName = (semiIdx === -1 ? left : left.slice(0, semiIdx)).toUpperCase();
    const params = semiIdx === -1 ? '' : left.slice(semiIdx + 1);
    current[propName] = { params, value };
  }

  if (events.length === 0) {
    return {
      ok: false,
      errorCode: 'NO_EVENTS',
      message: 'No valid calendar events were found in this .ics file.',
    };
  }

  return { ok: true, events, skippedCount };
}
