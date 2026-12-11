import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCalendar } from './hooks/useCalendar';
import { TopBar } from './components/TopBar';
import { Sidebar } from './components/Sidebar';
import { MonthGrid } from './components/MonthGrid';
import { WeekView } from './components/WeekView';
import { DayView } from './components/DayView';
import { AgendaView } from './components/AgendaView';
import { EventDetailDrawer } from './components/EventDetailDrawer';
import { EventModal } from './components/EventModal';
import { SettingsView } from './components/SettingsView';
import { MobileBottomBar } from './components/MobileBottomBar';
import { IcsService } from './services/icsService';
import type {
  CalendarCategoryId,
  CalendarView,
  EventDraft,
  EventOccurrence,
} from './utils/types';
import {
  addDays,
  addMonths,
  expandEventOccurrences,
  formatFullDate,
  formatMonthYear,
  getMonthGridDays,
  getWeekDates,
  parseIsoDate,
} from './utils/calendarMath';

function createBlankDraft(date: string, startTime = '09:00', endTime = '10:00'): EventDraft {
  return {
    title: '',
    date,
    allDay: false,
    startTime,
    endTime,
    category: 'work',
    recurrence: 'none',
    location: '',
    notes: '',
    starred: false,
  };
}

export default function App() {
  const {
    todayIso,
    events,
    settings,
    activeView,
    setActiveView,
    selectedDate,
    anchorDate,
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
  } = useCalendar();

  const [inSettings, setInSettings] = useState(false);
  const [selectedOccurrenceKey, setSelectedOccurrenceKey] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDraft, setModalDraft] = useState<EventDraft>(() => createBlankDraft(todayIso));
  const [agendaCategoryFilter, setAgendaCategoryFilter] = useState<CalendarCategoryId | 'all'>('all');

  // Compute visible date span for recurrence expansion.
  const visibleRange = useMemo(() => {
    const dt = parseIsoDate(anchorDate);
    if (activeView === 'month') {
      const cells = getMonthGridDays(
        dt.getFullYear(),
        dt.getMonth(),
        settings.weekStartsOn,
        todayIso,
      );
      return { start: cells[0].isoDate, end: cells[cells.length - 1].isoDate };
    }
    if (activeView === 'week') {
      const week = getWeekDates(anchorDate, settings.weekStartsOn);
      return { start: week[0], end: week[6] };
    }
    if (activeView === 'day') {
      return { start: selectedDate, end: selectedDate };
    }
    // Agenda displays 90 days forward from anchor minus 7 days context.
    return { start: addDays(anchorDate, -7), end: addMonths(anchorDate, 3) };
  }, [activeView, anchorDate, selectedDate, settings.weekStartsOn, todayIso]);

  const occurrences = useMemo(
    () =>
      expandEventOccurrences(
        events,
        visibleRange.start,
        visibleRange.end,
        settings.hiddenCategories,
      ),
    [events, visibleRange, settings.hiddenCategories],
  );

  // Separate range covering the sidebar's selected day and mini-month dots.
  const sidebarRangeOccurrences = useMemo(() => {
    const start = addMonths(selectedDate, -1);
    const end = addMonths(selectedDate, 2);
    return expandEventOccurrences(events, start, end, settings.hiddenCategories);
  }, [events, selectedDate, settings.hiddenCategories]);

  const selectedDayOccurrences = useMemo(
    () => sidebarRangeOccurrences.filter((occ) => occ.date === selectedDate),
    [sidebarRangeOccurrences, selectedDate],
  );

  const eventDatesSet = useMemo(
    () => new Set(sidebarRangeOccurrences.map((occ) => occ.date)),
    [sidebarRangeOccurrences],
  );

  const activeOccurrence: EventOccurrence | null = useMemo(() => {
    if (!selectedOccurrenceKey) return null;
    return (
      occurrences.find((occ) => occ.occurrenceKey === selectedOccurrenceKey) ??
      sidebarRangeOccurrences.find((occ) => occ.occurrenceKey === selectedOccurrenceKey) ??
      null
    );
  }, [selectedOccurrenceKey, occurrences, sidebarRangeOccurrences]);

  const periodHeading = useMemo(() => {
    if (activeView === 'day') return formatFullDate(selectedDate);
    if (activeView === 'week') {
      const dates = getWeekDates(anchorDate, settings.weekStartsOn);
      const startMonth = formatMonthYear(dates[0]);
      const endMonth = formatMonthYear(dates[6]);
      return startMonth === endMonth ? startMonth : `${startMonth} – ${endMonth}`;
    }
    return formatMonthYear(anchorDate);
  }, [activeView, anchorDate, selectedDate, settings.weekStartsOn]);

  const handleSelectView = (view: CalendarView) => {
    setInSettings(false);
    setActiveView(view);
  };

  const handleOpenCreateModal = (date = selectedDate, startTime = '09:00', endTime = '10:00') => {
    setModalDraft(createBlankDraft(date, startTime, endTime));
    setModalOpen(true);
  };

  const handleEditOccurrence = (occurrence: EventOccurrence) => {
    const { event } = occurrence;
    setModalDraft({
      id: event.id,
      title: event.title,
      date: event.date,
      allDay: event.allDay,
      startTime: event.startTime,
      endTime: event.endTime,
      category: event.category,
      recurrence: event.recurrence,
      recurrenceEndDate: event.recurrenceEndDate,
      location: event.location,
      notes: event.notes,
      starred: event.starred,
    });
    setModalOpen(true);
  };

  const handleSaveDraft = (draft: EventDraft) => {
    const saved = saveEvent(draft);
    setModalOpen(false);
    selectDate(saved.date);
    setSelectedOccurrenceKey(`${saved.id}::${saved.date}`);
  };

  const handleDeleteEvent = (eventId: string) => {
    deleteEvent(eventId);
    setSelectedOccurrenceKey(null);
  };

  const handleDuplicateOccurrence = (occurrence: EventOccurrence) => {
    const copy = duplicateEvent(occurrence.event);
    setSelectedOccurrenceKey(`${copy.id}::${copy.date}`);
  };

  const handleExportSingle = (occurrence: EventOccurrence) => {
    const slug = occurrence.event.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    IcsService.downloadEvents([occurrence.event], `${slug || 'event'}.ics`);
  };

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{
        backgroundColor: 'var(--md-surface)',
        color: 'var(--md-on-surface)',
      }}
    >
      <TopBar
        activeView={activeView}
        inSettings={inSettings}
        onSelectView={handleSelectView}
        onCreateEvent={() => handleOpenCreateModal(selectedDate)}
      />

      <div className="flex flex-1 pb-16 md:pb-0 lg:h-[calc(100vh-3.5rem)] lg:overflow-hidden">
        <Sidebar
          todayIso={todayIso}
          selectedDate={selectedDate}
          weekStartsOn={settings.weekStartsOn}
          use24Hour={settings.use24Hour}
          hiddenCategories={settings.hiddenCategories}
          selectedDayOccurrences={selectedDayOccurrences}
          eventDatesSet={eventDatesSet}
          inSettings={inSettings}
          onSelectDate={(iso) => {
            selectDate(iso);
            setInSettings(false);
          }}
          onToggleCategory={toggleCategoryVisibility}
          onSelectOccurrence={(occ) => {
            setInSettings(false);
            setSelectedOccurrenceKey(occ.occurrenceKey);
          }}
          onOpenSettings={() => {
            setSelectedOccurrenceKey(null);
            setInSettings(true);
            window.scrollTo({ top: 0 });
          }}
        />

        <main className="flex min-w-0 flex-1 flex-col p-4 md:p-6 lg:overflow-y-auto">
          {inSettings ? (
            <SettingsView
              settings={settings}
              events={events}
              onUpdateSettings={updateSettings}
              onImportEvents={importEvents}
              onBackToCalendar={() => setInSettings(false)}
            />
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-4">
              {/* Workspace Period Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goToToday}
                    className="h-9 rounded-xl border px-3.5 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                    style={{
                      backgroundColor: 'var(--md-surface-container-lowest)',
                      borderColor: 'var(--md-outline-variant)',
                      color: 'var(--md-on-surface)',
                    }}
                  >
                    Today
                  </button>

                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => navigatePeriod(-1)}
                      aria-label={`Previous ${activeView}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                      style={{ color: 'var(--md-on-surface-variant)' }}
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigatePeriod(1)}
                      aria-label={`Next ${activeView}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                      style={{ color: 'var(--md-on-surface-variant)' }}
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <h1
                    className="font-display text-lg font-bold tracking-tight md:text-xl"
                    style={{ color: 'var(--md-on-surface)' }}
                  >
                    {periodHeading}
                  </h1>
                </div>

                {/* Compact Week / Day toggle on mobile only when inside timeline views */}
                {(activeView === 'week' || activeView === 'day') && (
                  <div
                    role="group"
                    aria-label="Timeline view mode"
                    className="flex items-center gap-1 rounded-xl p-1 md:hidden"
                    style={{ backgroundColor: 'var(--md-surface-container)' }}
                  >
                    {(['week', 'day'] as CalendarView[]).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setActiveView(v)}
                        aria-pressed={activeView === v}
                        className="rounded-lg px-3 py-1 text-xs font-medium capitalize"
                        style={{
                          backgroundColor:
                            activeView === v
                              ? 'var(--md-secondary-container)'
                              : 'transparent',
                          color:
                            activeView === v
                              ? 'var(--md-on-secondary-container)'
                              : 'var(--md-on-surface-variant)',
                        }}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Calendar Content + Optional Side Detail Pane */}
              <div className="flex min-h-0 flex-1 gap-5">
                <div className="min-w-0 flex-1">
                  {activeView === 'month' && (
                    <MonthGrid
                      anchorDate={anchorDate}
                      selectedDate={selectedDate}
                      todayIso={todayIso}
                      weekStartsOn={settings.weekStartsOn}
                      use24Hour={settings.use24Hour}
                      occurrences={occurrences}
                      onSelectDate={selectDate}
                      onSelectOccurrence={(occ) => setSelectedOccurrenceKey(occ.occurrenceKey)}
                      onQuickCreateForDate={(iso) => handleOpenCreateModal(iso)}
                    />
                  )}

                  {activeView === 'week' && (
                    <WeekView
                      anchorDate={anchorDate}
                      selectedDate={selectedDate}
                      todayIso={todayIso}
                      weekStartsOn={settings.weekStartsOn}
                      use24Hour={settings.use24Hour}
                      occurrences={occurrences}
                      onSelectDate={selectDate}
                      onSelectOccurrence={(occ) => setSelectedOccurrenceKey(occ.occurrenceKey)}
                      onCreateAtSlot={(iso, start, end) => handleOpenCreateModal(iso, start, end)}
                    />
                  )}

                  {activeView === 'day' && (
                    <DayView
                      selectedDate={selectedDate}
                      use24Hour={settings.use24Hour}
                      occurrences={occurrences}
                      onSelectOccurrence={(occ) => setSelectedOccurrenceKey(occ.occurrenceKey)}
                      onCreateAtSlot={(iso, start, end) => handleOpenCreateModal(iso, start, end)}
                    />
                  )}

                  {activeView === 'agenda' && (
                    <AgendaView
                      occurrences={occurrences}
                      todayIso={todayIso}
                      use24Hour={settings.use24Hour}
                      searchQuery={searchQuery}
                      activeCategoryFilter={agendaCategoryFilter}
                      onSearchChange={setSearchQuery}
                      onCategoryFilterChange={setAgendaCategoryFilter}
                      onSelectOccurrence={(occ) => setSelectedOccurrenceKey(occ.occurrenceKey)}
                      onToggleStar={toggleStarEvent}
                      onCreateEvent={() => handleOpenCreateModal(selectedDate)}
                    />
                  )}
                </div>

                <EventDetailDrawer
                  occurrence={activeOccurrence}
                  use24Hour={settings.use24Hour}
                  onClose={() => setSelectedOccurrenceKey(null)}
                  onEdit={handleEditOccurrence}
                  onDelete={handleDeleteEvent}
                  onDuplicate={handleDuplicateOccurrence}
                  onToggleStar={toggleStarEvent}
                  onExportSingle={handleExportSingle}
                />
              </div>
            </div>
          )}
        </main>
      </div>

      <MobileBottomBar
        activeView={activeView}
        inSettings={inSettings}
        onSelectView={handleSelectView}
        onOpenSettings={() => {
          setSelectedOccurrenceKey(null);
          setInSettings(true);
        }}
      />

      <EventModal
        isOpen={modalOpen}
        initialDraft={modalDraft}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveDraft}
      />
    </div>
  );
}
