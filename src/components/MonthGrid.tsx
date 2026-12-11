import { useMemo } from 'react';
import { Star } from 'lucide-react';
import {
  getCategoryById,
  type EventOccurrence,
  type WeekStartDay,
} from '../utils/types';
import {
  formatTimeLabel,
  getMonthGridDays,
  getWeekdayLabels,
  parseIsoDate,
} from '../utils/calendarMath';

interface MonthGridProps {
  anchorDate: string;
  selectedDate: string;
  todayIso: string;
  weekStartsOn: WeekStartDay;
  use24Hour: boolean;
  occurrences: readonly EventOccurrence[];
  onSelectDate: (isoDate: string) => void;
  onSelectOccurrence: (occurrence: EventOccurrence) => void;
  onQuickCreateForDate: (isoDate: string) => void;
}

export function MonthGrid({
  anchorDate,
  selectedDate,
  todayIso,
  weekStartsOn,
  use24Hour,
  occurrences,
  onSelectDate,
  onSelectOccurrence,
  onQuickCreateForDate,
}: MonthGridProps) {
  const cells = useMemo(() => {
    const dt = parseIsoDate(anchorDate);
    return getMonthGridDays(dt.getFullYear(), dt.getMonth(), weekStartsOn, todayIso);
  }, [anchorDate, weekStartsOn, todayIso]);

  const weekdays = useMemo(
    () => getWeekdayLabels(weekStartsOn, 'short'),
    [weekStartsOn],
  );

  const byDate = useMemo(() => {
    const map = new Map<string, EventOccurrence[]>();
    for (const occ of occurrences) {
      const list = map.get(occ.date) ?? [];
      list.push(occ);
      map.set(occ.date, list);
    }
    return map;
  }, [occurrences]);

  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-2xl border"
      style={{
        backgroundColor: 'var(--md-surface-container-lowest)',
        borderColor: 'var(--md-outline-variant)',
      }}
    >
      {/* Weekday Header Row */}
      <div
        className="grid grid-cols-7 border-b"
        style={{
          backgroundColor: 'var(--md-surface-container-low)',
          borderColor: 'var(--md-outline-variant)',
        }}
      >
        {weekdays.map((day) => (
          <div
            key={day}
            className="px-2 py-2.5 text-center text-xs font-semibold md:px-3 md:text-left"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            {day}
          </div>
        ))}
      </div>

      {/* 6x7 Month Cells */}
      <div className="grid flex-1 grid-cols-7 grid-rows-6">
        {cells.map((cell, index) => {
          const dayEvents = byDate.get(cell.isoDate) ?? [];
          const isSelected = cell.isoDate === selectedDate;
          const visibleEvents = dayEvents.slice(0, 3);
          const overflowCount = dayEvents.length - visibleEvents.length;

          return (
            <div
              key={cell.isoDate}
              className="flex min-h-[82px] flex-col border-r border-b p-1.5 transition-colors md:min-h-[112px] md:p-2"
              style={{
                borderColor: 'var(--md-outline-variant)',
                borderRightWidth: (index + 1) % 7 === 0 ? 0 : 1,
                borderBottomWidth: index >= 35 ? 0 : 1,
                backgroundColor: isSelected
                  ? 'var(--md-surface-container-low)'
                  : cell.inCurrentMonth
                    ? 'var(--md-surface-container-lowest)'
                    : 'var(--md-surface)',
              }}
            >
              <div className="mb-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onSelectDate(cell.isoDate)}
                  onDoubleClick={() => onQuickCreateForDate(cell.isoDate)}
                  aria-label={`Select ${cell.isoDate}`}
                  aria-pressed={isSelected}
                  className="tabular-nums flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: cell.isToday
                      ? 'var(--md-primary)'
                      : isSelected
                        ? 'var(--md-secondary-container)'
                        : 'transparent',
                    color: cell.isToday
                      ? 'var(--md-on-primary)'
                      : isSelected
                        ? 'var(--md-on-secondary-container)'
                        : cell.inCurrentMonth
                          ? 'var(--md-on-surface)'
                          : 'var(--md-outline)',
                  }}
                >
                  {cell.dayNumber}
                </button>
              </div>

              {/* Event strips on desktop / compact indicators on narrow screens */}
              <div className="flex flex-1 flex-col gap-1 overflow-hidden">
                {visibleEvents.map((occ) => {
                  const category = getCategoryById(occ.event.category);
                  return (
                    <button
                      key={occ.occurrenceKey}
                      type="button"
                      onClick={() => onSelectOccurrence(occ)}
                      className="flex w-full items-center gap-1 rounded-md px-1.5 py-0.5 text-left text-[11px] leading-tight font-medium transition-opacity hover:opacity-85 md:text-xs"
                      style={{
                        backgroundColor: category.bgVar,
                        color: category.fgVar,
                      }}
                    >
                      {!occ.event.allDay && (
                        <span className="font-mono-tabular hidden shrink-0 text-[10px] opacity-80 xl:inline">
                          {formatTimeLabel(occ.event.startTime, use24Hour)}
                        </span>
                      )}
                      <span className="min-w-0 flex-1 truncate">{occ.event.title}</span>
                      {occ.event.starred && (
                        <Star
                          className="h-3 w-3 shrink-0 fill-current"
                          aria-label="Starred"
                        />
                      )}
                    </button>
                  );
                })}

                {overflowCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onSelectDate(cell.isoDate)}
                    className="px-1 text-left text-[11px] font-medium hover:underline"
                    style={{ color: 'var(--md-primary)' }}
                  >
                    +{overflowCount} more
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
