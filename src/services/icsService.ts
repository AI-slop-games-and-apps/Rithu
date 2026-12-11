import type { CalendarEvent } from '../utils/types';
import { exportEventsToIcs, parseIcsContent, type IcsParseResult } from '../utils/icsParser';

export const IcsService = {
  downloadEvents(events: readonly CalendarEvent[], filename = 'rithu-calendar.ics'): void {
    const icsText = exportEventsToIcs(events);
    const blob = new Blob([icsText], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  async importFromFile(file: File): Promise<IcsParseResult> {
    try {
      const text = await file.text();
      return parseIcsContent(text);
    } catch {
      return {
        ok: false,
        errorCode: 'INVALID_HEADER',
        message: 'Could not read the selected file from disk.',
      };
    }
  },
};
