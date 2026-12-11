import test from 'node:test';
import assert from 'node:assert/strict';
import { exportEventsToIcs, parseIcsContent } from './icsParser';
import type { CalendarEvent } from './types';

test('exportEventsToIcs and parseIcsContent round-trip timed, all-day, and recurring events', () => {
  const original: CalendarEvent[] = [
    {
      id: 'rt-1',
      title: 'Design Review, Q4',
      date: '2026-12-11',
      allDay: false,
      startTime: '10:00',
      endTime: '11:30',
      category: 'work',
      recurrence: 'weekly',
      recurrenceEndDate: '2027-01-31',
      location: 'Studio 2; Floor 3',
      notes: 'Line one\nLine two',
      starred: false,
      updatedAt: '2026-12-11T00:00:00Z',
    },
    {
      id: 'rt-2',
      title: 'Release Freeze',
      date: '2026-12-15',
      allDay: true,
      startTime: '09:00',
      endTime: '17:00',
      category: 'deadline',
      recurrence: 'none',
      location: '',
      notes: '',
      starred: false,
      updatedAt: '2026-12-11T00:00:00Z',
    },
  ];

  const ics = exportEventsToIcs(original, new Date('2026-12-11T12:00:00Z'));
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('RRULE:FREQ=WEEKLY;UNTIL=20270131T235959Z'));
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20261215'));

  const parsed = parseIcsContent(ics);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  assert.equal(parsed.events.length, 2);
  assert.equal(parsed.events[0].title, 'Design Review, Q4');
  assert.equal(parsed.events[0].location, 'Studio 2; Floor 3');
  assert.equal(parsed.events[0].notes, 'Line one\nLine two');
  assert.equal(parsed.events[0].recurrence, 'weekly');
  assert.equal(parsed.events[0].recurrenceEndDate, '2027-01-31');

  assert.equal(parsed.events[1].allDay, true);
  assert.equal(parsed.events[1].category, 'deadline');
});

test('parseIcsContent classifies empty, invalid header, and empty calendar errors without silent fallback', () => {
  const emptyRes = parseIcsContent('   ');
  assert.equal(emptyRes.ok, false);
  if (!emptyRes.ok) assert.equal(emptyRes.errorCode, 'EMPTY_FILE');

  const badRes = parseIcsContent('not an ics file');
  assert.equal(badRes.ok, false);
  if (!badRes.ok) assert.equal(badRes.errorCode, 'INVALID_HEADER');

  const noEventsRes = parseIcsContent('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nEND:VCALENDAR\r\n');
  assert.equal(noEventsRes.ok, false);
  if (!noEventsRes.ok) assert.equal(noEventsRes.errorCode, 'NO_EVENTS');
});
