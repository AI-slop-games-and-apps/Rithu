import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import {
  CALENDAR_CATEGORIES,
  type CalendarCategoryId,
  type EventOccurrence,
  type WeekStartDay,
} from '../utils/types';
import {
  addMonths,
  formatMonthYear,
  formatTimeLabel,
  getMonthGridDays,
  getWeekdayLabels,
  parseIsoDate,
} from '../utils/calendarMath';

interface SidebarProps {
  todayIso: string;
  selectedDate: string;
  weekStartsOn: WeekStartDay;
  use24Hour: boolean;
  hiddenCategories: readonly CalendarCategoryId[];
  selectedDayOccurrences: readonly EventOccurrence[];
  eventDatesSet: ReadonlySet<string>;
  inSettings: boolean;
  onSelectDate: (isoDate: string) => void;
  onToggleCategory: (categoryId: CalendarCategoryId) => void;
  onSelectOccurrence: (occurrence: EventOccurrence) => void;
  onOpenSettings: () => void;
}

export function Sidebar({
  todayIso,
  selectedDate,
  weekStartsOn,
  use24Hour,
  hiddenCategories,
  selectedDayOccurrences,
  eventDatesSet,
  inSettings,
  onSelectDate,
  onToggleCategory,
  onSelectOccurrence,
  onOpenSettings,
}: SidebarProps) {
  const [miniMonthAnchor, setMiniMonthAnchor] = useState<string>(selectedDate);

  const miniCells = useMemo(() => {
    const dt = parseIsoDate(miniMonthAnchor);
    return getMonthGridDays(dt.getFullYear(), dt.getMonth(), weekStartsOn, todayIso);
  }, [miniMonthAnchor, weekStartsOn, todayIso]);

  const weekdays = useMemo(
    () => getWeekdayLabels(weekStartsOn, 'narrow'),
    [weekStartsOn],
  );

  return (
    <aside
      aria-label="Calendar navigation and filters"
      className="hidden w-[272px] shrink-0 flex-col border-r lg:flex"
      style={{
        backgroundColor: 'var(--md-surface-container-low)',
        borderColor: 'var(--md-outline-variant)',
      }}
    >
      <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-5">
        {/* Mini Month Calendar */}
        <section aria-label="Mini month calendar">
          <div className="mb-3 flex items-center justify-between">
            <h2
              className="font-display text-sm font-semibold"
              style={{ color: 'var(--md-on-surface)' }}
            >
              {formatMonthYear(miniMonthAnchor)}
            </h2>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                aria-label="Previous mini calendar month"
                onClick={() => setMiniMonthAnchor((prev) => addMonths(prev, -1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next mini calendar month"
                onClick={() => setMiniMonthAnchor((prev) => addMonths(prev, 1))}
                className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {weekdays.map((label, idx) => (
              <span
                key={`${label}-${idx}`}
                className="py-1 text-xs font-medium"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                {label}
              </span>
            ))}

            {miniCells.map((cell) => {
              const isSelected = cell.isoDate === selectedDate;
              const hasEvents = eventDatesSet.has(cell.isoDate);
              return (
                <button
                  key={cell.isoDate}
                  type="button"
                  onClick={() => {
                    onSelectDate(cell.isoDate);
                    setMiniMonthAnchor(cell.isoDate);
                  }}
                  aria-label={`Select ${cell.isoDate}`}
                  aria-pressed={isSelected}
                  className="tabular-nums relative mx-auto flex h-8 w-8 flex-col items-center justify-center rounded-full text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--md-primary)'
                      : cell.isToday
                        ? 'var(--md-primary-container)'
                        : 'transparent',
                    color: isSelected
                      ? 'var(--md-on-primary)'
                      : cell.isToday
                        ? 'var(--md-on-primary-container)'
                        : cell.inCurrentMonth
                          ? 'var(--md-on-surface)'
                          : 'var(--md-outline)',
                  }}
                >
                  <span>{cell.dayNumber}</span>
                  {hasEvents && !isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 h-1 w-1 rounded-full"
                      style={{ backgroundColor: 'var(--md-primary)' }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <hr style={{ borderColor: 'var(--md-outline-variant)' }} />

        {/* Calendar Categories */}
        <section aria-label="Calendars">
          <h2
            className="font-display mb-3 text-xs font-semibold tracking-wide"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            Calendars
          </h2>
          <ul className="space-y-1.5">
            {CALENDAR_CATEGORIES.map((category) => {
              const isVisible = !hiddenCategories.includes(category.id);
              return (
                <li key={category.id}>
                  <label
                    className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                    style={{ color: 'var(--md-on-surface)' }}
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={isVisible}
                        onChange={() => onToggleCategory(category.id)}
                        className="h-4 w-4 rounded"
                        style={{ accentColor: 'var(--md-primary)' }}
                      />
                      <span className="font-medium">{category.name}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-sm"
                      style={{ backgroundColor: category.accentHex }}
                    />
                  </label>
                </li>
              );
            })}
          </ul>
        </section>

        <hr style={{ borderColor: 'var(--md-outline-variant)' }} />

        {/* Selected Day Schedule */}
        <section aria-label="Selected day schedule" className="flex-1">
          <div className="mb-2.5 flex items-baseline justify-between">
            <h2
              className="font-display text-xs font-semibold tracking-wide"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Day Schedule
            </h2>
            <span
              className="font-mono-tabular text-xs"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              {selectedDate}
            </span>
          </div>

          {selectedDayOccurrences.length === 0 ? (
            <p className="text-xs leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
              No events scheduled for this day.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {selectedDayOccurrences.map((occ) => (
                <li key={occ.occurrenceKey}>
                  <button
                    type="button"
                    onClick={() => onSelectOccurrence(occ)}
                    className="w-full rounded-xl border px-3 py-2 text-left transition-opacity hover:opacity-85"
                    style={{
                      backgroundColor: 'var(--md-surface-container-lowest)',
                      borderColor: 'var(--md-outline-variant)',
                    }}
                  >
                    <div
                      className="truncate text-sm font-medium"
                      style={{ color: 'var(--md-on-surface)' }}
                    >
                      {occ.event.title}
                    </div>
                    <div
                      className="font-mono-tabular mt-0.5 text-xs"
                      style={{ color: 'var(--md-on-surface-variant)' }}
                    >
                      {occ.event.allDay
                        ? 'All day'
                        : `${formatTimeLabel(occ.event.startTime, use24Hour)} – ${formatTimeLabel(occ.event.endTime, use24Hour)}`}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Footer Settings Action */}
      <div
        className="border-t p-3"
        style={{ borderColor: 'var(--md-outline-variant)' }}
      >
        <button
          type="button"
          onClick={onOpenSettings}
          aria-current={inSettings ? 'page' : undefined}
          className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium transition-colors"
          style={{
            backgroundColor: inSettings ? 'var(--md-secondary-container)' : 'transparent',
            color: inSettings ? 'var(--md-on-secondary-container)' : 'var(--md-on-surface-variant)',
          }}
        >
          <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
}
