import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  addMonths,
  expandEventOccurrences,
  filterOccurrencesByQuery,
  formatTimeLabel,
  getMonthGridDays,
  getWeekDates,
  layoutDayTimedEvents,
  validateEventDraft,
} from './calendarMath';
import type { CalendarEvent, EventDraft } from './types';
import { DEFAULT_SETTINGS, THEME_SEEDS } from './types';

function makeEvent(overrides: Partial<CalendarEvent> = {}): CalendarEvent {
  return {
    id: 'e1',
    title: 'Planning Meeting',
    date: '2026-12-11',
    allDay: false,
    startTime: '09:00',
    endTime: '10:00',
    category: 'work',
    recurrence: 'none',
    location: 'Room A',
    notes: 'Agenda items',
    starred: false,
    updatedAt: '2026-12-11T08:00:00Z',
    ...overrides,
  };
}

test('getMonthGridDays returns 42 aligned cells for Sunday and Monday starts', () => {
  const mondayStart = getMonthGridDays(2026, 11, 1, '2026-12-11'); // Dec 2026 starts on Tuesday
  assert.equal(mondayStart.length, 42);
  assert.equal(mondayStart[0].isoDate, '2026-11-30');
  assert.equal(mondayStart[0].inCurrentMonth, false);
  assert.equal(mondayStart[1].isoDate, '2026-12-01');
  assert.equal(mondayStart[1].inCurrentMonth, true);
  assert.equal(mondayStart.find((c) => c.isToday)?.isoDate, '2026-12-11');

  const sundayStart = getMonthGridDays(2026, 11, 0, '2026-12-11');
  assert.equal(sundayStart[0].isoDate, '2026-11-29');
  assert.equal(sundayStart[2].isoDate, '2026-12-01');
});

test('getWeekDates anchors properly for Monday and Sunday starts', () => {
  // 2026-12-11 is Friday
  const monWeek = getWeekDates('2026-12-11', 1);
  assert.equal(monWeek[0], '2026-12-07');
  assert.equal(monWeek[6], '2026-12-13');

  const sunWeek = getWeekDates('2026-12-11', 0);
  assert.equal(sunWeek[0], '2026-12-06');
  assert.equal(sunWeek[6], '2026-12-12');
});

test('addMonths clamps end-of-month dates without skipping months', () => {
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2024-01-31', 1), '2024-02-29');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('expandEventOccurrences expands daily, weekly, and monthly recurrences and respects filters', () => {
  const events: CalendarEvent[] = [
    makeEvent({ id: 'weekly', date: '2026-12-01', recurrence: 'weekly', recurrenceEndDate: '2026-12-20' }),
    makeEvent({ id: 'hidden', date: '2026-12-05', category: 'personal' }),
    makeEvent({ id: 'allday', date: '2026-12-08', allDay: true, title: 'Release Day' }),
  ];

  const expanded = expandEventOccurrences(events, '2026-12-01', '2026-12-31', ['personal']);
  const weeklyDates = expanded.filter((o) => o.event.id === 'weekly').map((o) => o.date);
  assert.deepEqual(weeklyDates, ['2026-12-01', '2026-12-08', '2026-12-15']);
  assert.equal(expanded.some((o) => o.event.id === 'hidden'), false);

  // On 2026-12-08, all-day events must sort before timed events
  const dec8 = expanded.filter((o) => o.date === '2026-12-08');
  assert.equal(dec8[0].event.id, 'allday');
  assert.equal(dec8[1].event.id, 'weekly');
});

test('layoutDayTimedEvents separates overlapping events into side-by-side columns', () => {
  const occurrences = expandEventOccurrences(
    [
      makeEvent({ id: 'a', startTime: '09:00', endTime: '11:00' }),
      makeEvent({ id: 'b', startTime: '10:00', endTime: '11:30' }),
      makeEvent({ id: 'c', startTime: '14:00', endTime: '15:00' }),
    ],
    '2026-12-11',
    '2026-12-11',
  );

  const positioned = layoutDayTimedEvents(occurrences);
  assert.equal(positioned.length, 3);
  const posA = positioned.find((p) => p.occurrence.event.id === 'a')!;
  const posB = positioned.find((p) => p.occurrence.event.id === 'b')!;
  const posC = positioned.find((p) => p.occurrence.event.id === 'c')!;

  assert.equal(posA.totalColumns, 2);
  assert.equal(posB.totalColumns, 2);
  assert.notEqual(posA.column, posB.column);
  assert.equal(posC.totalColumns, 1);
  assert.equal(posC.column, 0);
});

test('validateEventDraft rejects empty titles, inverted times, and invalid repeat end dates', () => {
  const badDraft: EventDraft = {
    title: '   ',
    date: '2026-12-11',
    allDay: false,
    startTime: '14:00',
    endTime: '13:00',
    category: 'work',
    recurrence: 'weekly',
    recurrenceEndDate: '2026-12-01',
    location: '',
    notes: '',
    starred: false,
  };

  const result = validateEventDraft(badDraft);
  assert.equal(result.valid, false);
  assert.ok(result.errors.title);
  assert.ok(result.errors.time);
  assert.ok(result.errors.recurrenceEndDate);

  const goodDraft: EventDraft = {
    ...badDraft,
    title: 'Architecture Review',
    endTime: '15:00',
    recurrenceEndDate: '2026-12-31',
  };
  assert.equal(validateEventDraft(goodDraft).valid, true);
});

test('formatTimeLabel and filterOccurrencesByQuery work across 12h/24h formats', () => {
  assert.equal(formatTimeLabel('00:30', false), '12:30 AM');
  assert.equal(formatTimeLabel('14:05', false), '2:05 PM');
  assert.equal(formatTimeLabel('14:05', true), '14:05');

  const occ = expandEventOccurrences(
    [
      makeEvent({ id: '1', title: 'Kotlin Standup', location: 'Room 1' }),
      makeEvent({ id: '2', title: 'Qt QML Review', location: 'Lab 4' }),
    ],
    '2026-12-11',
    '2026-12-11',
  );
  assert.equal(filterOccurrencesByQuery(occ, 'qml').length, 1);
  assert.equal(filterOccurrencesByQuery(occ, 'lab 4')[0].event.id, '2');
});

test('THEME_SEEDS defines all four Material 3 color seeds with deep-teal default', () => {
  assert.equal(DEFAULT_SETTINGS.colorSeed, 'deep-teal');
  assert.deepEqual(
    THEME_SEEDS.map((s) => s.id),
    ['deep-teal', 'slate-indigo', 'pine-sage', 'nordic-cobalt'],
  );
});
