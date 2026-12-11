import {
  Copy,
  Download,
  Pencil,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { getCategoryById, type EventOccurrence } from '../utils/types';
import { formatFullDate, formatTimeLabel } from '../utils/calendarMath';

interface EventDetailDrawerProps {
  occurrence: EventOccurrence | null;
  use24Hour: boolean;
  onClose: () => void;
  onEdit: (occurrence: EventOccurrence) => void;
  onDelete: (eventId: string) => void;
  onDuplicate: (occurrence: EventOccurrence) => void;
  onToggleStar: (eventId: string) => void;
  onExportSingle: (occurrence: EventOccurrence) => void;
}

export function EventDetailDrawer({
  occurrence,
  use24Hour,
  onClose,
  onEdit,
  onDelete,
  onDuplicate,
  onToggleStar,
  onExportSingle,
}: EventDetailDrawerProps) {
  if (!occurrence) return null;

  const { event, date } = occurrence;
  const category = getCategoryById(event.category);
  const recurrenceLabel =
    event.recurrence === 'none'
      ? 'Does not repeat'
      : `Repeats ${event.recurrence}${event.recurrenceEndDate ? ` until ${event.recurrenceEndDate}` : ''}`;

  return (
    <div
      role="dialog"
      aria-label={`Event details: ${event.title}`}
      className="fixed inset-0 z-40 flex justify-end bg-black/30 lg:static lg:inset-auto lg:z-auto lg:w-[340px] lg:shrink-0 lg:bg-transparent"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l lg:max-w-none lg:rounded-2xl lg:border"
        style={{
          backgroundColor: 'var(--md-surface-container-lowest)',
          borderColor: 'var(--md-outline-variant)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 border-b p-5"
          style={{ borderColor: 'var(--md-outline-variant)' }}
        >
          <div className="min-w-0 flex-1">
            <div
              className="flex items-center gap-2 text-xs font-medium"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: category.accentHex }}
              />
              <span>{category.name}</span>
              <span aria-hidden="true">·</span>
              <span>{event.allDay ? 'All day' : 'Timed event'}</span>
            </div>
            <h2
              className="font-display mt-1.5 text-xl font-bold leading-snug"
              style={{ color: 'var(--md-on-surface)' }}
            >
              {event.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close event details"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Details Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <dl className="space-y-4 text-sm">
            <div>
              <dt
                className="text-xs font-medium"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Date & Time
              </dt>
              <dd className="mt-1 font-medium" style={{ color: 'var(--md-on-surface)' }}>
                {formatFullDate(date)}
              </dd>
              <dd
                className="font-mono-tabular mt-0.5 text-xs"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                {event.allDay
                  ? 'All day'
                  : `${formatTimeLabel(event.startTime, use24Hour)} – ${formatTimeLabel(event.endTime, use24Hour)}`}
              </dd>
            </div>

            <div>
              <dt
                className="text-xs font-medium"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Recurrence
              </dt>
              <dd className="mt-1" style={{ color: 'var(--md-on-surface)' }}>
                {recurrenceLabel}
              </dd>
            </div>

            {event.location && (
              <div>
                <dt
                  className="text-xs font-medium"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Location
                </dt>
                <dd className="mt-1" style={{ color: 'var(--md-on-surface)' }}>
                  {event.location}
                </dd>
              </div>
            )}

            {event.notes && (
              <div>
                <dt
                  className="text-xs font-medium"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Notes
                </dt>
                <dd
                  className="mt-1 whitespace-pre-wrap leading-relaxed"
                  style={{ color: 'var(--md-on-surface)' }}
                >
                  {event.notes}
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* Action Bar */}
        <div
          className="space-y-2 border-t p-4"
          style={{ borderColor: 'var(--md-outline-variant)' }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(occurrence)}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--md-primary)',
                color: 'var(--md-on-primary)',
              }}
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>Edit</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleStar(event.id)}
              aria-label={event.starred ? `Unstar ${event.title}` : `Star ${event.title}`}
              aria-pressed={event.starred}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{
                borderColor: 'var(--md-outline-variant)',
                color: event.starred ? 'var(--md-primary)' : 'var(--md-on-surface-variant)',
              }}
            >
              <Star
                className={`h-4 w-4 ${event.starred ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => onDuplicate(occurrence)}
              aria-label={`Duplicate ${event.title}`}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{
                borderColor: 'var(--md-outline-variant)',
                color: 'var(--md-on-surface-variant)',
              }}
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onExportSingle(occurrence)}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{
                borderColor: 'var(--md-outline-variant)',
                color: 'var(--md-on-surface)',
              }}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export .ics</span>
            </button>

            <button
              type="button"
              onClick={() => onDelete(event.id)}
              aria-label={`Delete ${event.title}`}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-xs font-medium transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--md-error-container)',
                color: 'var(--md-on-error-container)',
              }}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
