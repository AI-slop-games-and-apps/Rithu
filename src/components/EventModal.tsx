import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  CALENDAR_CATEGORIES,
  type CalendarCategoryId,
  type EventDraft,
  type EventValidationErrors,
  type RecurrenceFrequency,
} from '../utils/types';
import { validateEventDraft } from '../utils/calendarMath';

interface EventModalProps {
  isOpen: boolean;
  initialDraft: EventDraft;
  onClose: () => void;
  onSave: (draft: EventDraft) => void;
}

export function EventModal({
  isOpen,
  initialDraft,
  onClose,
  onSave,
}: EventModalProps) {
  const [draft, setDraft] = useState<EventDraft>(initialDraft);
  const [errors, setErrors] = useState<EventValidationErrors>({});

  useEffect(() => {
    if (isOpen) {
      setDraft(initialDraft);
      setErrors({});
    }
  }, [isOpen, initialDraft]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isEditing = Boolean(draft.id);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateEventDraft(draft);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    onSave(draft);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-[28px] border shadow-xl"
        style={{
          backgroundColor: 'var(--md-surface-container-lowest)',
          borderColor: 'var(--md-outline-variant)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-6 py-4"
          style={{ borderColor: 'var(--md-outline-variant)' }}
        >
          <h2
            id="event-modal-title"
            className="font-display text-lg font-bold"
            style={{ color: 'var(--md-on-surface)' }}
          >
            {isEditing ? 'Edit Event' : 'New Event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close event dialog"
            className="flex h-9 w-9 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col overflow-y-auto">
          <div className="space-y-4 p-6">
            {/* Title */}
            <div>
              <label
                htmlFor="event-title"
                className="mb-1.5 block text-xs font-semibold"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Title
              </label>
              <input
                id="event-title"
                type="text"
                autoFocus
                value={draft.title}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, title: e.target.value }));
                  if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                }}
                placeholder="e.g. Architecture Review"
                aria-invalid={Boolean(errors.title)}
                className="h-11 w-full rounded-xl border px-3.5 text-sm"
                style={{
                  backgroundColor: 'var(--md-surface)',
                  borderColor: errors.title ? 'var(--md-error)' : 'var(--md-outline-variant)',
                  color: 'var(--md-on-surface)',
                }}
              />
              {errors.title && (
                <p role="alert" className="mt-1 text-xs font-medium" style={{ color: 'var(--md-error)' }}>
                  {errors.title}
                </p>
              )}
            </div>

            {/* Date & All-day Toggle */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="event-date"
                  className="mb-1.5 block text-xs font-semibold"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Date
                </label>
                <input
                  id="event-date"
                  type="date"
                  value={draft.date}
                  onChange={(e) => {
                    setDraft((prev) => ({ ...prev, date: e.target.value }));
                    if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                  }}
                  className="font-mono-tabular h-11 w-full rounded-xl border px-3.5 text-sm"
                  style={{
                    backgroundColor: 'var(--md-surface)',
                    borderColor: errors.date ? 'var(--md-error)' : 'var(--md-outline-variant)',
                    color: 'var(--md-on-surface)',
                  }}
                />
                {errors.date && (
                  <p role="alert" className="mt-1 text-xs font-medium" style={{ color: 'var(--md-error)' }}>
                    {errors.date}
                  </p>
                )}
              </div>

              <div className="flex items-end pb-1">
                <label
                  htmlFor="event-allday"
                  className="flex h-10 cursor-pointer items-center gap-2.5 text-sm font-medium"
                  style={{ color: 'var(--md-on-surface)' }}
                >
                  <input
                    id="event-allday"
                    type="checkbox"
                    checked={draft.allDay}
                    onChange={(e) => {
                      setDraft((prev) => ({ ...prev, allDay: e.target.checked }));
                      if (errors.time) setErrors((prev) => ({ ...prev, time: undefined }));
                    }}
                    className="h-4 w-4 rounded"
                    style={{ accentColor: 'var(--md-primary)' }}
                  />
                  <span>All-day event</span>
                </label>
              </div>
            </div>

            {/* Start / End Times */}
            {!draft.allDay && (
              <div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="event-start"
                      className="mb-1.5 block text-xs font-semibold"
                      style={{ color: 'var(--md-on-surface-variant)' }}
                    >
                      Start Time
                    </label>
                    <input
                      id="event-start"
                      type="time"
                      value={draft.startTime}
                      onChange={(e) => {
                        setDraft((prev) => ({ ...prev, startTime: e.target.value }));
                        if (errors.time) setErrors((prev) => ({ ...prev, time: undefined }));
                      }}
                      className="font-mono-tabular h-11 w-full rounded-xl border px-3.5 text-sm"
                      style={{
                        backgroundColor: 'var(--md-surface)',
                        borderColor: errors.time ? 'var(--md-error)' : 'var(--md-outline-variant)',
                        color: 'var(--md-on-surface)',
                      }}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="event-end"
                      className="mb-1.5 block text-xs font-semibold"
                      style={{ color: 'var(--md-on-surface-variant)' }}
                    >
                      End Time
                    </label>
                    <input
                      id="event-end"
                      type="time"
                      value={draft.endTime}
                      onChange={(e) => {
                        setDraft((prev) => ({ ...prev, endTime: e.target.value }));
                        if (errors.time) setErrors((prev) => ({ ...prev, time: undefined }));
                      }}
                      className="font-mono-tabular h-11 w-full rounded-xl border px-3.5 text-sm"
                      style={{
                        backgroundColor: 'var(--md-surface)',
                        borderColor: errors.time ? 'var(--md-error)' : 'var(--md-outline-variant)',
                        color: 'var(--md-on-surface)',
                      }}
                    />
                  </div>
                </div>
                {errors.time && (
                  <p role="alert" className="mt-1 text-xs font-medium" style={{ color: 'var(--md-error)' }}>
                    {errors.time}
                  </p>
                )}
              </div>
            )}

            {/* Category & Recurrence */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="event-category"
                  className="mb-1.5 block text-xs font-semibold"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Calendar
                </label>
                <select
                  id="event-category"
                  value={draft.category}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      category: e.target.value as CalendarCategoryId,
                    }))
                  }
                  className="h-11 w-full rounded-xl border px-3 text-sm"
                  style={{
                    backgroundColor: 'var(--md-surface)',
                    borderColor: 'var(--md-outline-variant)',
                    color: 'var(--md-on-surface)',
                  }}
                >
                  {CALENDAR_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="event-recurrence"
                  className="mb-1.5 block text-xs font-semibold"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Repeat
                </label>
                <select
                  id="event-recurrence"
                  value={draft.recurrence}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      recurrence: e.target.value as RecurrenceFrequency,
                    }))
                  }
                  className="h-11 w-full rounded-xl border px-3 text-sm"
                  style={{
                    backgroundColor: 'var(--md-surface)',
                    borderColor: 'var(--md-outline-variant)',
                    color: 'var(--md-on-surface)',
                  }}
                >
                  <option value="none">Does not repeat</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>

            {draft.recurrence !== 'none' && (
              <div>
                <label
                  htmlFor="event-repeat-until"
                  className="mb-1.5 block text-xs font-semibold"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Repeat Until (Optional)
                </label>
                <input
                  id="event-repeat-until"
                  type="date"
                  value={draft.recurrenceEndDate ?? ''}
                  onChange={(e) => {
                    setDraft((prev) => ({
                      ...prev,
                      recurrenceEndDate: e.target.value || undefined,
                    }));
                    if (errors.recurrenceEndDate) {
                      setErrors((prev) => ({ ...prev, recurrenceEndDate: undefined }));
                    }
                  }}
                  className="font-mono-tabular h-11 w-full rounded-xl border px-3.5 text-sm"
                  style={{
                    backgroundColor: 'var(--md-surface)',
                    borderColor: errors.recurrenceEndDate
                      ? 'var(--md-error)'
                      : 'var(--md-outline-variant)',
                    color: 'var(--md-on-surface)',
                  }}
                />
                {errors.recurrenceEndDate && (
                  <p role="alert" className="mt-1 text-xs font-medium" style={{ color: 'var(--md-error)' }}>
                    {errors.recurrenceEndDate}
                  </p>
                )}
              </div>
            )}

            {/* Location */}
            <div>
              <label
                htmlFor="event-location"
                className="mb-1.5 block text-xs font-semibold"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Location
              </label>
              <input
                id="event-location"
                type="text"
                value={draft.location}
                onChange={(e) => setDraft((prev) => ({ ...prev, location: e.target.value }))}
                placeholder="Room, address, or meeting link"
                className="h-11 w-full rounded-xl border px-3.5 text-sm"
                style={{
                  backgroundColor: 'var(--md-surface)',
                  borderColor: 'var(--md-outline-variant)',
                  color: 'var(--md-on-surface)',
                }}
              />
            </div>

            {/* Notes */}
            <div>
              <label
                htmlFor="event-notes"
                className="mb-1.5 block text-xs font-semibold"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Notes
              </label>
              <textarea
                id="event-notes"
                rows={3}
                value={draft.notes}
                onChange={(e) => setDraft((prev) => ({ ...prev, notes: e.target.value }))}
                placeholder="Agenda or additional details"
                className="w-full rounded-xl border p-3.5 text-sm"
                style={{
                  backgroundColor: 'var(--md-surface)',
                  borderColor: 'var(--md-outline-variant)',
                  color: 'var(--md-on-surface)',
                }}
              />
            </div>
          </div>

          {/* Footer Buttons */}
          <div
            className="flex items-center justify-end gap-3 border-t px-6 py-4"
            style={{ borderColor: 'var(--md-outline-variant)' }}
          >
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-xl px-4 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 rounded-xl px-5 text-sm font-medium transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--md-primary)',
                color: 'var(--md-on-primary)',
              }}
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
