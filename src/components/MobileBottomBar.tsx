import { CalendarDays, CalendarRange, ListTodo, Settings } from 'lucide-react';
import type { CalendarView } from '../utils/types';

interface MobileBottomBarProps {
  activeView: CalendarView;
  inSettings: boolean;
  onSelectView: (view: CalendarView) => void;
  onOpenSettings: () => void;
}

export function MobileBottomBar({
  activeView,
  inSettings,
  onSelectView,
  onOpenSettings,
}: MobileBottomBarProps) {
  const items = [
    {
      id: 'month',
      label: 'Month',
      active: !inSettings && activeView === 'month',
      icon: CalendarDays,
      onClick: () => onSelectView('month'),
    },
    {
      id: 'week',
      label: 'Week',
      active: !inSettings && (activeView === 'week' || activeView === 'day'),
      icon: CalendarRange,
      onClick: () => onSelectView('week'),
    },
    {
      id: 'agenda',
      label: 'Agenda',
      active: !inSettings && activeView === 'agenda',
      icon: ListTodo,
      onClick: () => onSelectView('agenda'),
    },
    {
      id: 'settings',
      label: 'Settings',
      active: inSettings,
      icon: Settings,
      onClick: onOpenSettings,
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed right-0 bottom-0 left-0 z-30 flex h-16 items-center justify-around border-t md:hidden"
      style={{
        backgroundColor: 'var(--md-surface-container-low)',
        borderColor: 'var(--md-outline-variant)',
      }}
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            aria-current={item.active ? 'page' : undefined}
            className="flex min-w-[64px] flex-col items-center justify-center gap-0.5 py-1.5"
          >
            <span
              className="flex h-7 w-14 items-center justify-center rounded-full transition-colors"
              style={{
                backgroundColor: item.active ? 'var(--md-secondary-container)' : 'transparent',
                color: item.active
                  ? 'var(--md-on-secondary-container)'
                  : 'var(--md-on-surface-variant)',
              }}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span
              className="text-[11px] font-medium"
              style={{
                color: item.active ? 'var(--md-on-surface)' : 'var(--md-on-surface-variant)',
              }}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
