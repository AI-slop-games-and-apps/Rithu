#pragma once

#include "CalendarTypes.h"
#include <QList>
#include <QString>

class CalendarMath {
public:
    static QList<MonthCell> monthGridDays(int year, int month, int weekStartsOn, const QDate &today);
    static QList<QDate> weekDates(const QDate &anchorDate, int weekStartsOn);

    static int timeToMinutes(const QString &hhmm);

    static QList<EventOccurrence> expandOccurrences(
        const QList<CalendarEvent> &events,
        const QDate &rangeStart,
        const QDate &rangeEnd,
        const QStringList &hiddenCategories
    );

    static QList<PositionedEvent> layoutDayTimedEvents(const QList<EventOccurrence> &occurrences);

    static QList<EventOccurrence> filterOccurrencesByQuery(
        const QList<EventOccurrence> &occurrences,
        const QString &query
    );

    static QString validateDraft(
        const QString &title,
        const QString &isoDate,
        bool allDay,
        const QString &startTime,
        const QString &endTime,
        const QString &recurrence = QStringLiteral("none"),
        const QString &recurrenceEndDate = QString()
    );

    static QString formatTimeLabel(const QString &hhmm, bool use24Hour);
    static QString formatHourLabel(int hour, bool use24Hour);
    static QString formatFullDate(const QString &isoDate);
    static QString formatWeekRangeTitle(const QList<QDate> &dates);
};
