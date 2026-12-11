#include "CalendarMath.h"

#include <QTime>
#include <algorithm>

QList<MonthCell> CalendarMath::monthGridDays(
    int year,
    int month,
    int weekStartsOn,
    const QDate &today
) {
    QList<MonthCell> cells;
    cells.reserve(42);

    const QDate firstOfMonth(year, month, 1);
    // QDate::dayOfWeek(): 1=Mon..7=Sun -> normalize to 0=Sun..6=Sat
    const int firstDow = firstOfMonth.dayOfWeek() % 7;
    const int leadingOffset = (firstDow - weekStartsOn + 7) % 7;
    const QDate gridStart = firstOfMonth.addDays(-leadingOffset);

    for (int i = 0; i < 42; ++i) {
        const QDate current = gridStart.addDays(i);
        MonthCell cell;
        cell.isoDate = current.toString(Qt::ISODate);
        cell.dayNumber = current.day();
        cell.inCurrentMonth = (current.month() == month);
        cell.isToday = (current == today);
        cells.append(cell);
    }

    return cells;
}

QList<EventOccurrence> CalendarMath::expandOccurrences(
    const QList<CalendarEvent> &events,
    const QDate &rangeStart,
    const QDate &rangeEnd,
    const QStringList &hiddenCategories
) {
    QList<EventOccurrence> results;

    for (const auto &ev : events) {
        if (hiddenCategories.contains(ev.category)) {
            continue;
        }
        const QDate startDate = QDate::fromString(ev.date, Qt::ISODate);
        if (!startDate.isValid()) {
            continue;
        }

        if (ev.recurrence == QStringLiteral("none")) {
            if (startDate >= rangeStart && startDate <= rangeEnd) {
                EventOccurrence occ;
                occ.occurrenceKey = ev.id + QStringLiteral("::") + ev.date;
                occ.event = ev;
                occ.date = ev.date;
                occ.isRecurringInstance = false;
                results.append(occ);
            }
            continue;
        }

        QDate hardEnd = rangeEnd;
        if (!ev.recurrenceEndDate.isEmpty()) {
            const QDate customEnd = QDate::fromString(ev.recurrenceEndDate, Qt::ISODate);
            if (customEnd.isValid() && customEnd < hardEnd) {
                hardEnd = customEnd;
            }
        }

        if (startDate > hardEnd) {
            continue;
        }

        QDate cursor = startDate;
        int step = 0;
        constexpr int kMaxSteps = 500;

        while (cursor <= hardEnd && step < kMaxSteps) {
            if (cursor >= rangeStart) {
                const QString iso = cursor.toString(Qt::ISODate);
                EventOccurrence occ;
                occ.occurrenceKey = ev.id + QStringLiteral("::") + iso;
                occ.event = ev;
                occ.date = iso;
                occ.isRecurringInstance = (step > 0);
                results.append(occ);
            }
            ++step;
            if (ev.recurrence == QStringLiteral("daily")) {
                cursor = startDate.addDays(step);
            } else if (ev.recurrence == QStringLiteral("weekly")) {
                cursor = startDate.addDays(step * 7);
            } else if (ev.recurrence == QStringLiteral("monthly")) {
                cursor = startDate.addMonths(step);
            } else {
                break;
            }
        }
    }

    std::sort(results.begin(), results.end(), [](const EventOccurrence &a, const EventOccurrence &b) {
        if (a.date != b.date) return a.date < b.date;
        if (a.event.allDay != b.event.allDay) return a.event.allDay;
        if (a.event.startTime != b.event.startTime) return a.event.startTime < b.event.startTime;
        return a.event.title < b.event.title;
    });

    return results;
}

QString CalendarMath::validateDraft(
    const QString &title,
    const QString &isoDate,
    bool allDay,
    const QString &startTime,
    const QString &endTime
) {
    if (title.trimmed().isEmpty()) {
        return QStringLiteral("Enter a title for this event.");
    }
    if (!QDate::fromString(isoDate, Qt::ISODate).isValid()) {
        return QStringLiteral("Choose a valid date (YYYY-MM-DD).");
    }
    if (!allDay) {
        const QTime s = QTime::fromString(startTime, QStringLiteral("HH:mm"));
        const QTime e = QTime::fromString(endTime, QStringLiteral("HH:mm"));
        if (!s.isValid() || !e.isValid()) {
            return QStringLiteral("Provide valid start and end times.");
        }
        if (e <= s) {
            return QStringLiteral("End time must be after start time.");
        }
    }
    return {};
}

QString CalendarMath::formatTimeLabel(const QString &hhmm, bool use24Hour) {
    const QTime t = QTime::fromString(hhmm, QStringLiteral("HH:mm"));
    if (!t.isValid()) return hhmm;
    return use24Hour ? t.toString(QStringLiteral("HH:mm"))
                     : t.toString(QStringLiteral("h:mm AP"));
}
