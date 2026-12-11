import { useMemo } from 'react';
import { Plus } from 'lucide-react';
import { getCategoryById, type EventOccurrence } from '../utils/types';
import {
  formatFullDate,
  formatHourLabel,
  formatTimeLabel,
  layoutDayTimedEvents,
  pad2,
} from '../utils/calendarMath';

interface DayViewProps {
  selectedDate: string;
  use24Hour: boolean;
  occurrences: readonly EventOccurrence[];
  onSelectOccurrence: (occurrence: EventOccurrence) => void;
  onCreateAtSlot: (isoDate: string, startTime: string, endTime: string) => void;
}

const START_HOUR = 6;
const END_HOUR = 22;
const HOUR_HEIGHT = 60;
const HOURS = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i);

export function DayView({
  selectedDate,
  use24Hour,
  occurrences,
  onSelectOccurrence,
  onCreateAtSlot,
}: DayViewProps) {
  const allDayEvents = useMemo(
    () => occurrences.filter((occ) => occ.event.allDay),
    [occurrences],
  );
  const positioned = useMemo(() => layoutDayTimedEvents(occurrences), [occurrences]);
  const totalHeight = HOURS.length * HOUR_HEIGHT;

  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-2xl border"
      style={{
        backgroundColor: 'var(--md-surface-container-lowest)',
        borderColor: 'var(--md-outline-variant)',
      }}
    >
      {/* Day Header */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4"
        style={{
          backgroundColor: 'var(--md-surface-container-low)',
          borderColor: 'var(--md-outline-variant)',
        }}
      >
        <div>
          <h2
            className="font-display text-lg font-semibold"
            style={{ color: 'var(--md-on-surface)' }}
          >
            {formatFullDate(selectedDate)}
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
            {occurrences.length === 0
              ? 'Open day — click any hour slot to schedule an event'
              : `${occurrences.length} scheduled ${occurrences.length === 1 ? 'event' : 'events'}`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onCreateAtSlot(selectedDate, '09:00', '10:00')}
          className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-medium transition-opacity hover:opacity-90"
          style={{
            backgroundColor: 'var(--md-secondary-container)',
            color: 'var(--md-on-secondary-container)',
          }}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add to Day</span>
        </button>
      </div>

      {/* All-Day Events */}
      {allDayEvents.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-2 border-b px-5 py-2.5"
          style={{
            backgroundColor: 'var(--md-surface)',
            borderColor: 'var(--md-outline-variant)',
          }}
        >
          <span
            className="text-xs font-medium"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            All day:
          </span>
          {allDayEvents.map((occ) => {
            const cat = getCategoryById(occ.event.category);
            return (
              <button
                key={occ.occurrenceKey}
                type="button"
                onClick={() => onSelectOccurrence(occ)}
                className="rounded-lg px-3 py-1 text-xs font-medium transition-opacity hover:opacity-85"
                style={{ backgroundColor: cat.bgVar, color: cat.fgVar }}
              >
                {occ.event.title}
              </button>
            );
          })}
        </div>
      )}

      {/* Hourly Timeline */}
      <div className="max-h-[640px] flex-1 overflow-y-auto">
        <div
          className="grid grid-cols-[72px_1fr]"
          style={{ height: `${totalHeight}px` }}
        >
          <div>
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="font-mono-tabular pr-3 pt-1 text-right text-xs"
                style={{
                  height: `${HOUR_HEIGHT}px`,
                  color: 'var(--md-on-surface-variant)',
                }}
              >
                {formatHourLabel(hour, use24Hour)}
              </div>
            ))}
          </div>

          <div
            className="relative border-l"
            style={{ borderColor: 'var(--md-outline-variant)' }}
          >
            {HOURS.map((hour) => (
              <button
                key={hour}
                type="button"
                aria-label={`Schedule on ${selectedDate} at ${formatHourLabel(hour, use24Hour)}`}
                onClick={() =>
                  onCreateAtSlot(
                    selectedDate,
                    `${pad2(hour)}:00`,
                    `${pad2(Math.min(23, hour + 1))}:00`,
                  )
                }
                className="block w-full border-b text-left transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.03]"
                style={{
                  height: `${HOUR_HEIGHT}px`,
                  borderColor: 'var(--md-outline-variant)',
                }}
              />
            ))}

            {positioned.map((pos) => {
              const cat = getCategoryById(pos.occurrence.event.category);
              const clampedStart = Math.max(START_HOUR * 60, pos.startMinutes);
              const clampedEnd = Math.min((END_HOUR + 1) * 60, pos.endMinutes);
              if (clampedEnd <= clampedStart) return null;

              const topPx = ((clampedStart - START_HOUR * 60) / 60) * HOUR_HEIGHT;
              const heightPx = Math.max(
                36,
                ((clampedEnd - clampedStart) / 60) * HOUR_HEIGHT - 4,
              );
              const widthPct = 100 / pos.totalColumns;
              const leftPct = pos.column * widthPct;

              return (
                <button
                  key={pos.occurrence.occurrenceKey}
                  type="button"
                  onClick={() => onSelectOccurrence(pos.occurrence)}
                  className="absolute overflow-hidden rounded-xl p-2.5 text-left transition-opacity hover:opacity-90"
                  style={{
                    top: `${topPx + 2}px`,
                    height: `${heightPx}px`,
                    left: `calc(${leftPct}% + 6px)`,
                    width: `calc(${widthPct}% - 12px)`,
                    backgroundColor: cat.bgVar,
                    color: cat.fgVar,
                  }}
                >
                  <div className="truncate text-sm font-semibold">
                    {pos.occurrence.event.title}
                  </div>
                  <div className="font-mono-tabular mt-0.5 flex items-center gap-2 text-xs opacity-90">
                    <span>
                      {formatTimeLabel(pos.occurrence.event.startTime, use24Hour)} –{' '}
                      {formatTimeLabel(pos.occurrence.event.endTime, use24Hour)}
                    </span>
                    {pos.occurrence.event.location && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="truncate font-sans">{pos.occurrence.event.location}</span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
