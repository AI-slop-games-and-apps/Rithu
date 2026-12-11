import { Plus } from 'lucide-react';
import type { CalendarView } from '../utils/types';

interface TopBarProps {
  activeView: CalendarView;
  inSettings: boolean;
  onSelectView: (view: CalendarView) => void;
  onCreateEvent: () => void;
}

const NAV_VIEWS: { id: CalendarView; label: string }[] = [
  { id: 'month', label: 'Month' },
  { id: 'week', label: 'Week' },
  { id: 'day', label: 'Day' },
  { id: 'agenda', label: 'Agenda' },
];

export function TopBar({
  activeView,
  inSettings,
  onSelectView,
  onCreateEvent,
}: TopBarProps) {
  return (
    <header
      className="sticky top-0 z-30 flex h-14 items-center justify-between gap-8 border-b px-4 md:px-6"
      style={{
        backgroundColor: 'var(--md-surface-container-lowest)',
        borderColor: 'var(--md-outline-variant)',
      }}
    >
      {/* Zone 1: Single-line brand wordmark */}
      <button
        type="button"
        onClick={() => onSelectView('month')}
        className="font-display flex shrink-0 items-center gap-2.5 whitespace-nowrap text-lg font-bold tracking-tight transition-opacity hover:opacity-80"
        style={{ color: 'var(--md-on-surface)' }}
      >
        <img
          src="./rithu-icon.svg"
          alt=""
          aria-hidden="true"
          className="h-7 w-7 shrink-0 rounded-lg"
        />
        <span>Rithu</span>
      </button>

      {/* Zone 2: Clean single-line text navigation links */}
      <nav
        aria-label="Calendar views"
        className="hidden items-center gap-7 md:flex"
      >
        {NAV_VIEWS.map((item) => {
          const isActive = !inSettings && activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className="relative shrink-0 whitespace-nowrap py-4 text-sm font-medium transition-colors"
              style={{
                color: isActive ? 'var(--md-primary)' : 'var(--md-on-surface-variant)',
              }}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full"
                  style={{ backgroundColor: 'var(--md-primary)' }}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Single primary action */}
      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={onCreateEvent}
          className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-medium transition-opacity hover:opacity-90 active:scale-[0.98]"
          style={{
            backgroundColor: 'var(--md-primary)',
            color: 'var(--md-on-primary)',
          }}
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>New Event</span>
        </button>
      </div>
    </header>
  );
}
