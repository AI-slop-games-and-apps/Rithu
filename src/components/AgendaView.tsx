import { useMemo } from 'react';
import { CalendarDays, Repeat, Search, Star, X } from 'lucide-react';
import {
  CALENDAR_CATEGORIES,
  getCategoryById,
  type CalendarCategoryId,
  type EventOccurrence,
} from '../utils/types';
import {
  filterOccurrencesByQuery,
  formatFullDate,
  formatTimeLabel,
} from '../utils/calendarMath';

interface AgendaViewProps {
  occurrences: readonly EventOccurrence[];
  todayIso: string;
  use24Hour: boolean;
  searchQuery: string;
  activeCategoryFilter: CalendarCategoryId | 'all';
  onSearchChange: (value: string) => void;
  onCategoryFilterChange: (value: CalendarCategoryId | 'all') => void;
  onSelectOccurrence: (occurrence: EventOccurrence) => void;
  onToggleStar: (eventId: string) => void;
  onCreateEvent: () => void;
}

export function AgendaView({
  occurrences,
  todayIso,
  use24Hour,
  searchQuery,
  activeCategoryFilter,
  onSearchChange,
  onCategoryFilterChange,
  onSelectOccurrence,
  onToggleStar,
  onCreateEvent,
}: AgendaViewProps) {
  const filtered = useMemo(() => {
    const byQuery = filterOccurrencesByQuery(occurrences, searchQuery);
    if (activeCategoryFilter === 'all') return byQuery;
    return byQuery.filter((occ) => occ.event.category === activeCategoryFilter);
  }, [occurrences, searchQuery, activeCategoryFilter]);

  const groupedDates = useMemo(() => {
    const groups: { date: string; items: EventOccurrence[] }[] = [];
    for (const occ of filtered) {
      const last = groups[groups.length - 1];
      if (last && last.date === occ.date) {
        last.items.push(occ);
      } else {
        groups.push({ date: occ.date, items: [occ] });
      }
    }
    return groups;
  }, [filtered]);

  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-2xl border"
      style={{
        backgroundColor: 'var(--md-surface-container-lowest)',
        borderColor: 'var(--md-outline-variant)',
      }}
    >
      {/* Search & Category Filter Bar */}
      <div
        className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between"
        style={{
          backgroundColor: 'var(--md-surface-container-low)',
          borderColor: 'var(--md-outline-variant)',
        }}
      >
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--md-on-surface-variant)' }}
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search events, locations, notes..."
            aria-label="Search agenda events"
            className="h-10 w-full rounded-xl border pr-9 pl-9 text-sm transition-colors"
            style={{
              backgroundColor: 'var(--md-surface-container-lowest)',
              borderColor: 'var(--md-outline-variant)',
              color: 'var(--md-on-surface)',
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter agenda by category"
          className="flex items-center gap-1 overflow-x-auto rounded-xl p-1"
          style={{ backgroundColor: 'var(--md-surface-container)' }}
        >
          <button
            type="button"
            onClick={() => onCategoryFilterChange('all')}
            aria-pressed={activeCategoryFilter === 'all'}
            className="shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium"
            style={{
              backgroundColor:
                activeCategoryFilter === 'all'
                  ? 'var(--md-secondary-container)'
                  : 'transparent',
              color:
                activeCategoryFilter === 'all'
                  ? 'var(--md-on-secondary-container)'
                  : 'var(--md-on-surface-variant)',
            }}
          >
            All
          </button>
          {CALENDAR_CATEGORIES.map((cat) => {
            const active = activeCategoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryFilterChange(cat.id)}
                aria-pressed={active}
                className="shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium"
                style={{
                  backgroundColor: active
                    ? 'var(--md-secondary-container)'
                    : 'transparent',
                  color: active
                    ? 'var(--md-on-secondary-container)'
                    : 'var(--md-on-surface-variant)',
                }}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grouped Agenda List */}
      <div className="flex-1 overflow-y-auto p-4 md:p-5">
        {groupedDates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <CalendarDays
              className="mb-3 h-10 w-10 opacity-45"
              style={{ color: 'var(--md-on-surface-variant)' }}
              aria-hidden="true"
            />
            <h3
              className="font-display text-base font-semibold"
              style={{ color: 'var(--md-on-surface)' }}
            >
              No matching events
            </h3>
            <p
              className="mt-1 max-w-xs text-sm"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              {searchQuery || activeCategoryFilter !== 'all'
                ? 'Try clearing your search or switching the category filter.'
                : 'Your upcoming schedule is open. Create your first event to get started.'}
            </p>
            <div className="mt-5 flex items-center gap-3">
              {(searchQuery || activeCategoryFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    onCategoryFilterChange('all');
                  }}
                  className="h-10 rounded-xl border px-4 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                  style={{
                    borderColor: 'var(--md-outline-variant)',
                    color: 'var(--md-on-surface)',
                  }}
                >
                  Clear Filters
                </button>
              )}
              <button
                type="button"
                onClick={onCreateEvent}
                className="h-10 rounded-xl px-4 text-sm font-medium transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--md-primary)',
                  color: 'var(--md-on-primary)',
                }}
              >
                New Event
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {groupedDates.map((group) => {
              const isToday = group.date === todayIso;
              return (
                <section key={group.date} aria-label={formatFullDate(group.date)}>
                  <div className="mb-2.5 flex items-baseline justify-between gap-2">
                    <h3
                      className="font-display text-sm font-semibold"
                      style={{
                        color: isToday ? 'var(--md-primary)' : 'var(--md-on-surface)',
                      }}
                    >
                      {formatFullDate(group.date)}
                      {isToday ? ' · Today' : ''}
                    </h3>
                    <span
                      className="font-mono-tabular shrink-0 text-xs"
                      style={{ color: 'var(--md-on-surface-variant)' }}
                    >
                      {group.items.length} {group.items.length === 1 ? 'event' : 'events'}
                    </span>
                  </div>

                  <div
                    className="divide-y overflow-hidden rounded-2xl border"
                    style={{
                      borderColor: 'var(--md-outline-variant)',
                      backgroundColor: 'var(--md-surface-container-lowest)',
                    }}
                  >
                    {group.items.map((occ) => {
                      const cat = getCategoryById(occ.event.category);
                      return (
                        <div
                          key={occ.occurrenceKey}
                          className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.03]"
                          style={{ borderColor: 'var(--md-outline-variant)' }}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectOccurrence(occ)}
                            className="min-w-0 flex-1 text-left"
                          >
                            {/* Title + inline icon-only secondary indicators (prevents mobile overflow) */}
                            <div className="flex items-center gap-2">
                              <span
                                aria-hidden="true"
                                className="h-2.5 w-2.5 shrink-0 rounded-sm"
                                style={{ backgroundColor: cat.accentHex }}
                              />
                              <span
                                className="truncate text-sm font-semibold"
                                style={{ color: 'var(--md-on-surface)' }}
                              >
                                {occ.event.title}
                              </span>
                              {occ.event.recurrence !== 'none' && (
                                <Repeat
                                  className="h-3.5 w-3.5 shrink-0"
                                  style={{ color: 'var(--md-on-surface-variant)' }}
                                  aria-label={`Repeats ${occ.event.recurrence}`}
                                />
                              )}
                            </div>

                            {/* Unboxed metadata row with typographic separators */}
                            <div
                              className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs"
                              style={{ color: 'var(--md-on-surface-variant)' }}
                            >
                              <span className="font-mono-tabular">
                                {occ.event.allDay
                                  ? 'All day'
                                  : `${formatTimeLabel(occ.event.startTime, use24Hour)} – ${formatTimeLabel(occ.event.endTime, use24Hour)}`}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{cat.name}</span>
                              {occ.event.location && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate">{occ.event.location}</span>
                                </>
                              )}
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleStar(occ.event.id)}
                            aria-label={
                              occ.event.starred
                                ? `Unstar ${occ.event.title}`
                                : `Star ${occ.event.title}`
                            }
                            aria-pressed={occ.event.starred}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                            style={{
                              color: occ.event.starred
                                ? 'var(--md-primary)'
                                : 'var(--md-outline)',
                            }}
                          >
                            <Star
                              className={`h-4 w-4 ${occ.event.starred ? 'fill-current' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
