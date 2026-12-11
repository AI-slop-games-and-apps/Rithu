import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  AppSettings,
  CalendarCategoryId,
  CalendarEvent,
  CalendarView,
  EventDraft,
} from '../utils/types';
import { CalendarStorageService } from '../services/calendarStorageService';
import { addDays, addMonths, toIsoDate } from '../utils/calendarMath';

export function useCalendar() {
  const todayIso = useMemo(() => toIsoDate(new Date()), []);
  const [events, setEvents] = useState<CalendarEvent[]>(() =>
    CalendarStorageService.loadEvents(todayIso),
  );
  const [settings, setSettings] = useState<AppSettings>(() =>
    CalendarStorageService.loadSettings(),
  );
  const [activeView, setActiveView] = useState<CalendarView>(() => settings.defaultView);
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);
  const [anchorDate, setAnchorDate] = useState<string>(todayIso);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Persist changes through CalendarStorageService.
  useEffect(() => {
    CalendarStorageService.saveEvents(events);
  }, [events]);

  useEffect(() => {
    CalendarStorageService.saveSettings(settings);
  }, [settings]);

  // Apply Material 3 Light/Dark mode class and color seed to <html> cleanly.
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const useDark =
        settings.theme === 'dark' || (settings.theme === 'system' && media.matches);
      root.classList.toggle('dark', useDark);
      root.dataset.seed = settings.colorSeed;
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [settings.theme, settings.colorSeed]);

  const navigatePeriod = useCallback(
    (direction: -1 | 1) => {
      setAnchorDate((prev) => {
        if (activeView === 'month') return addMonths(prev, direction);
        if (activeView === 'week') return addDays(prev, direction * 7);
        if (activeView === 'day') return addDays(prev, direction);
        return addMonths(prev, direction);
      });
      if (activeView === 'day') {
        setSelectedDate((prev) => addDays(prev, direction));
      }
    },
    [activeView],
  );

  const goToToday = useCallback(() => {
    setSelectedDate(todayIso);
    setAnchorDate(todayIso);
  }, [todayIso]);

  const selectDate = useCallback((isoDate: string) => {
    setSelectedDate(isoDate);
    setAnchorDate(isoDate);
  }, []);

  const saveEvent = useCallback((draft: EventDraft): CalendarEvent => {
    const nowIso = new Date().toISOString();
    const trimmedTitle = draft.title.trim();
    const cleanedDraft: EventDraft = {
      ...draft,
      title: trimmedTitle,
      location: draft.location.trim(),
      notes: draft.notes.trim(),
      recurrenceEndDate:
        draft.recurrence === 'none' || !draft.recurrenceEndDate?.trim()
          ? undefined
          : draft.recurrenceEndDate.trim(),
    };

    if (cleanedDraft.id) {
      const updated: CalendarEvent = {
        ...cleanedDraft,
        id: cleanedDraft.id,
        updatedAt: nowIso,
      };
      setEvents((prev) => prev.map((ev) => (ev.id === updated.id ? updated : ev)));
      return updated;
    }

    const created: CalendarEvent = {
      ...cleanedDraft,
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      updatedAt: nowIso,
    };
    setEvents((prev) => [...prev, created]);
    return created;
  }, []);

  const deleteEvent = useCallback((eventId: string) => {
    setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
  }, []);

  const toggleStarEvent = useCallback((eventId: string) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? { ...ev, starred: !ev.starred, updatedAt: new Date().toISOString() }
          : ev,
      ),
    );
  }, []);

  const duplicateEvent = useCallback((event: CalendarEvent): CalendarEvent => {
    const copy: CalendarEvent = {
      ...event,
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: `${event.title} (Copy)`,
      updatedAt: new Date().toISOString(),
    };
    setEvents((prev) => [...prev, copy]);
    return copy;
  }, []);

  const importEvents = useCallback((incoming: readonly CalendarEvent[]): number => {
    let added = 0;
    setEvents((prev) => {
      const existingIds = new Set(prev.map((e) => e.id));
      const uniqueNew = incoming.filter((e) => !existingIds.has(e.id));
      added = uniqueNew.length;
      return [...prev, ...uniqueNew];
    });
    return added;
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleCategoryVisibility = useCallback((categoryId: CalendarCategoryId) => {
    setSettings((prev) => {
      const hidden = prev.hiddenCategories.includes(categoryId)
        ? prev.hiddenCategories.filter((c) => c !== categoryId)
        : [...prev.hiddenCategories, categoryId];
      return { ...prev, hiddenCategories: hidden };
    });
  }, []);

  return {
    todayIso,
    events,
    settings,
    activeView,
    setActiveView,
    selectedDate,
    anchorDate,
    setAnchorDate,
    searchQuery,
    setSearchQuery,
    navigatePeriod,
    goToToday,
    selectDate,
    saveEvent,
    deleteEvent,
    toggleStarEvent,
    duplicateEvent,
    importEvents,
    updateSettings,
    toggleCategoryVisibility,
  };
}
