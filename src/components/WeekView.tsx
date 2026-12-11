import { useMemo } from 'react';
import {
  getCategoryById,
  type EventOccurrence,
  type WeekStartDay,
} from '../utils/types';
import {
  formatHourLabel,
  formatShortWeekdayDate,
  formatTimeLabel,
  getWeekDates,
  layoutDayTimedEvents,
  pad2,
} from '../utils/calendarMath';

interface WeekViewProps {
  anchorDate: string;
  selectedDate: string;
  todayIso: string;
  weekStartsOn: WeekStartDay;
  use24Hour: boolean;
  occurrences: readonly EventOccurrence[];
  onSelectDate: (isoDate: string) => void;
  onSelectOccurrence: (occurrence: EventOccurrence) => void;
  onCreateAtSlot: (isoDate: string, startTime: string, endTime: string) => void;
}

const START_HOUR = 6;
const END_HOUR = 22;
const HOUR_HEIGHT = 56;
const HOURS = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i);

export function WeekView({
  anchorDate,
  selectedDate,
  todayIso,
  weekStartsOn,
  use24Hour,
  occurrences,
  onSelectDate,
  onSelectOccurrence,
  onCreateAtSlot,
}: WeekViewProps) {
  const weekDates = useMemo(
    () => getWeekDates(anchorDate, weekStartsOn),
    [anchorDate, weekStartsOn],
  );

  const groupedByDate = useMemo(() => {
    const map = new Map<string, EventOccurrence[]>();
    for (const iso of weekDates) map.set(iso, []);
    for (const occ of occurrences) {
      const list = map.get(occ.date);
      if (list) list.push(occ);
    }
    return map;
  }, [weekDates, occurrences]);

  const totalHeight = (END_HOUR - START_HOUR + 1) * HOUR_HEIGHT;

  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-2xl border"
      style={{
        backgroundColor: 'var(--md-surface-container-lowest)',
        borderColor: 'var(--md-outline-variant)',
      }}
    >
      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          {/* Sticky Day Column Headers */}
          <div
            className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b"
            style={{
              backgroundColor: 'var(--md-surface-container-low)',
              borderColor: 'var(--md-outline-variant)',
            }}
          >
            <div className="p-2" />
            {weekDates.map((iso) => {
              const info = formatShortWeekdayDate(iso);
              const isToday = iso === todayIso;
              const isSelected = iso === selectedDate;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => onSelectDate(iso)}
                  className="flex flex-col items-center gap-1 border-l py-2.5 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ borderColor: 'var(--md-outline-variant)' }}
                >
                  <span
                    className="text-xs font-medium"
                    style={{
                      color: isToday ? 'var(--md-primary)' : 'var(--md-on-surface-variant)',
                    }}
                  >
                    {info.weekday}
                  </span>
                  <span
                    className="tabular-nums flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold"
                    style={{
                      backgroundColor: isToday
                        ? 'var(--md-primary)'
                        : isSelected
                          ? 'var(--md-secondary-container)'
                          : 'transparent',
                      color: isToday
                        ? 'var(--md-on-primary)'
                        : isSelected
                          ? 'var(--md-on-secondary-container)'
                          : 'var(--md-on-surface)',
                    }}
                  >
                    {info.day}
                  </span>
                </button>
              );
            })}
          </div>

          {/* All-Day Strip */}
          <div
            className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b"
            style={{
              backgroundColor: 'var(--md-surface)',
              borderColor: 'var(--md-outline-variant)',
            }}
          >
            <div
              className="flex items-center justify-end pr-2 text-[11px] font-medium"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              All day
            </div>
            {weekDates.map((iso) => {
              const allDayEvents = (groupedByDate.get(iso) ?? []).filter(
                (occ) => occ.event.allDay,
              );
              return (
                <div
                  key={`allday-${iso}`}
                  className="flex min-h-[34px] flex-col gap-1 border-l p-1"
                  style={{ borderColor: 'var(--md-outline-variant)' }}
                >
                  {allDayEvents.map((occ) => {
                    const cat = getCategoryById(occ.event.category);
                    return (
                      <button
                        key={occ.occurrenceKey}
                        type="button"
                        onClick={() => onSelectOccurrence(occ)}
                        className="truncate rounded-md px-2 py-1 text-left text-xs font-medium transition-opacity hover:opacity-85"
                        style={{ backgroundColor: cat.bgVar, color: cat.fgVar }}
                      >
                        {occ.event.title}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* Scrollable Hourly Grid */}
          <div className="max-h-[640px] overflow-y-auto">
            <div
              className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))]"
              style={{ height: `${totalHeight}px` }}
            >
              {/* Time Gutter */}
              <div className="relative">
                {HOURS.map((hour, idx) => (
                  <div
                    key={hour}
                    className="font-mono-tabular pr-2 text-right text-[11px]"
                    style={{
                      height: `${HOUR_HEIGHT}px`,
                      color: 'var(--md-on-surface-variant)',
                      paddingTop: idx === 0 ? '4px' : '0px',
                    }}
                  >
                    {formatHourLabel(hour, use24Hour)}
                  </div>
                ))}
              </div>

              {/* 7 Day Columns */}
              {weekDates.map((iso) => {
                const dayOccurrences = groupedByDate.get(iso) ?? [];
                const positioned = layoutDayTimedEvents(dayOccurrences);

                return (
                  <div
                    key={`col-${iso}`}
                    className="relative border-l"
                    style={{ borderColor: 'var(--md-outline-variant)' }}
                  >
                    {/* Clickable Hour Slots */}
                    {HOURS.map((hour) => (
                      <button
                        key={`${iso}-${hour}`}
                        type="button"
                        aria-label={`Create event on ${iso} at ${formatHourLabel(hour, use24Hour)}`}
                        onClick={() =>
                          onCreateAtSlot(
                            iso,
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

                    {/* Positioned Timed Events */}
                    {positioned.map((pos) => {
                      const cat = getCategoryById(pos.occurrence.event.category);
                      const clampedStart = Math.max(START_HOUR * 60, pos.startMinutes);
                      const clampedEnd = Math.min((END_HOUR + 1) * 60, pos.endMinutes);
                      if (clampedEnd <= clampedStart) return null;

                      const topPx = ((clampedStart - START_HOUR * 60) / 60) * HOUR_HEIGHT;
                      const heightPx = Math.max(
                        26,
                        ((clampedEnd - clampedStart) / 60) * HOUR_HEIGHT - 2,
                      );
                      const widthPct = 100 / pos.totalColumns;
                      const leftPct = pos.column * widthPct;

                      return (
                        <button
                          key={pos.occurrence.occurrenceKey}
                          type="button"
                          onClick={() => onSelectOccurrence(pos.occurrence)}
                          className="absolute overflow-hidden rounded-lg p-1.5 text-left transition-opacity hover:opacity-90"
                          style={{
                            top: `${topPx}px`,
                            height: `${heightPx}px`,
                            left: `calc(${leftPct}% + 2px)`,
                            width: `calc(${widthPct}% - 4px)`,
                            backgroundColor: cat.bgVar,
                            color: cat.fgVar,
                          }}
                        >
                          <div className="truncate text-xs font-semibold leading-snug">
                            {pos.occurrence.event.title}
                          </div>
                          {heightPx >= 42 && (
                            <div className="font-mono-tabular truncate text-[11px] opacity-85">
                              {formatTimeLabel(pos.occurrence.event.startTime, use24Hour)} –{' '}
                              {formatTimeLabel(pos.occurrence.event.endTime, use24Hour)}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
