#pragma once

#include "CalendarTypes.h"
#include <QList>
#include <QString>

class CalendarMath {
public:
    static QList<MonthCell> monthGridDays(int year, int month, int weekStartsOn, const QDate &today);
    static QList<EventOccurrence> expandOccurrences(
        const QList<CalendarEvent> &events,
        const QDate &rangeStart,
        const QDate &rangeEnd,
        const QStringList &hiddenCategories
    );
    static QString validateDraft(
        const QString &title,
        const QString &isoDate,
        bool allDay,
        const QString &startTime,
        const QString &endTime
    );
    static QString formatTimeLabel(const QString &hhmm, bool use24Hour);
};
