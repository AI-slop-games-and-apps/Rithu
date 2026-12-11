#include "CalendarMath.h"

#include <QLocale>
#include <QPair>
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

QList<QDate> CalendarMath::weekDates(const QDate &anchorDate, int weekStartsOn) {
    const int dow = anchorDate.dayOfWeek() % 7; // 0=Sun..6=Sat
    const int offset = (dow - weekStartsOn + 7) % 7;
    const QDate start = anchorDate.addDays(-offset);

    QList<QDate> dates;
    dates.reserve(7);
    for (int i = 0; i < 7; ++i) {
        dates.append(start.addDays(i));
    }
    return dates;
}

int CalendarMath::timeToMinutes(const QString &hhmm) {
    const QTime t = QTime::fromString(hhmm, QStringLiteral("HH:mm"));
    if (!t.isValid()) return 0;
    return t.hour() * 60 + t.minute();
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

QList<PositionedEvent> CalendarMath::layoutDayTimedEvents(const QList<EventOccurrence> &occurrences) {
    struct TimedItem {
        EventOccurrence occurrence;
        int startMinutes = 0;
        int endMinutes = 0;
    };

    QList<TimedItem> timed;
    for (const auto &occ : occurrences) {
        if (occ.event.allDay) continue;
        const int startMins = timeToMinutes(occ.event.startTime);
        const int rawEnd = timeToMinutes(occ.event.endTime);
        const int endMins = std::max(startMins + 30, rawEnd);
        timed.append({occ, startMins, endMins});
    }

    if (timed.isEmpty()) return {};

    std::sort(timed.begin(), timed.end(), [](const TimedItem &a, const TimedItem &b) {
        if (a.startMinutes != b.startMinutes) return a.startMinutes < b.startMinutes;
        return a.endMinutes > b.endMinutes;
    });

    // Partition into overlap clusters so each cluster calculates its own column count.
    QList<QList<TimedItem>> clusters;
    QList<TimedItem> currentCluster;
    int clusterEnd = -1;

    for (const auto &item : timed) {
        if (currentCluster.isEmpty() || item.startMinutes < clusterEnd) {
            currentCluster.append(item);
            clusterEnd = std::max(clusterEnd, item.endMinutes);
        } else {
            clusters.append(currentCluster);
            currentCluster = {item};
            clusterEnd = item.endMinutes;
        }
    }
    if (!currentCluster.isEmpty()) {
        clusters.append(currentCluster);
    }

    QList<PositionedEvent> positioned;
    for (const auto &cluster : clusters) {
        QList<int> columnEnds;
        QList<QPair<TimedItem, int>> assigned;

        for (const auto &item : cluster) {
            int col = -1;
            for (int c = 0; c < columnEnds.size(); ++c) {
                if (columnEnds[c] <= item.startMinutes) {
                    col = c;
                    break;
                }
            }
            if (col == -1) {
                col = columnEnds.size();
                columnEnds.append(item.endMinutes);
            } else {
                columnEnds[col] = item.endMinutes;
            }
            assigned.append({item, col});
        }

        const int totalColumns = std::max(1, static_cast<int>(columnEnds.size()));
        for (const auto &entry : assigned) {
            PositionedEvent pe;
            pe.occurrence = entry.first.occurrence;
            pe.startMinutes = entry.first.startMinutes;
            pe.endMinutes = entry.first.endMinutes;
            pe.column = entry.second;
            pe.totalColumns = totalColumns;
            positioned.append(pe);
        }
    }

    return positioned;
}

QList<EventOccurrence> CalendarMath::filterOccurrencesByQuery(
    const QList<EventOccurrence> &occurrences,
    const QString &query
) {
    const QString normalized = query.trimmed().toLower();
    if (normalized.isEmpty()) {
        return occurrences;
    }

    QList<EventOccurrence> filtered;
    for (const auto &occ : occurrences) {
        if (occ.event.title.toLower().contains(normalized) ||
            occ.event.location.toLower().contains(normalized) ||
            occ.event.notes.toLower().contains(normalized) ||
            occ.event.category.toLower().contains(normalized)) {
            filtered.append(occ);
        }
    }
    return filtered;
}

QString CalendarMath::validateDraft(
    const QString &title,
    const QString &isoDate,
    bool allDay,
    const QString &startTime,
    const QString &endTime,
    const QString &recurrence,
    const QString &recurrenceEndDate
) {
    const QString trimmedTitle = title.trimmed();
    if (trimmedTitle.isEmpty()) {
        return QStringLiteral("Enter a title for this event.");
    }
    if (trimmedTitle.size() > 120) {
        return QStringLiteral("Title must be 120 characters or fewer.");
    }
    const QDate parsedDate = QDate::fromString(isoDate, Qt::ISODate);
    if (!parsedDate.isValid()) {
        return QStringLiteral("Choose a valid date (YYYY-MM-DD).");
    }
    if (!allDay) {
        const QTime s = QTime::fromString(startTime, QStringLiteral("HH:mm"));
        const QTime e = QTime::fromString(endTime, QStringLiteral("HH:mm"));
        if (!s.isValid() || !e.isValid()) {
            return QStringLiteral("Provide valid start and end times (HH:MM).");
        }
        if (e <= s) {
            return QStringLiteral("End time must be after start time.");
        }
    }
    const QString trimmedRecEnd = recurrenceEndDate.trimmed();
    if (recurrence != QStringLiteral("none") && !trimmedRecEnd.isEmpty()) {
        const QDate parsedRecEnd = QDate::fromString(trimmedRecEnd, Qt::ISODate);
        if (!parsedRecEnd.isValid()) {
            return QStringLiteral("Repeat end date must be valid (YYYY-MM-DD).");
        }
        if (parsedRecEnd < parsedDate) {
            return QStringLiteral("Repeat end date cannot be before the event date.");
        }
    }
    return {};
}

QString CalendarMath::formatTimeLabel(const QString &hhmm, bool use24Hour) {
    const QTime t = QTime::fromString(hhmm, QStringLiteral("HH:mm"));
    if (!t.isValid()) return hhmm;
    return use24Hour ? t.toString(QStringLiteral("HH:mm"))
                     : QLocale::c().toString(t, QStringLiteral("h:mm AP"));
}

QString CalendarMath::formatHourLabel(int hour, bool use24Hour) {
    if (use24Hour) {
        return QStringLiteral("%1:00").arg(hour, 2, 10, QLatin1Char('0'));
    }
    if (hour == 0) return QStringLiteral("12 AM");
    if (hour == 12) return QStringLiteral("12 PM");
    return hour < 12 ? QStringLiteral("%1 AM").arg(hour) : QStringLiteral("%1 PM").arg(hour - 12);
}

QString CalendarMath::formatFullDate(const QString &isoDate) {
    const QDate d = QDate::fromString(isoDate, Qt::ISODate);
    if (!d.isValid()) return isoDate;
    return QLocale::c().toString(d, QStringLiteral("dddd, MMMM d, yyyy"));
}

QString CalendarMath::formatWeekRangeTitle(const QList<QDate> &dates) {
    if (dates.isEmpty()) return {};
    const QDate first = dates.first();
    const QDate last = dates.last();
    if (first.month() == last.month() && first.year() == last.year()) {
        return QLocale::c().toString(first, QStringLiteral("MMM d"))
            + QStringLiteral(" – ")
            + QString::number(last.day())
            + QStringLiteral(", ")
            + QString::number(last.year());
    }
    if (first.year() == last.year()) {
        return QLocale::c().toString(first, QStringLiteral("MMM d"))
            + QStringLiteral(" – ")
            + QLocale::c().toString(last, QStringLiteral("MMM d, yyyy"));
    }
    return QLocale::c().toString(first, QStringLiteral("MMM d, yyyy"))
        + QStringLiteral(" – ")
        + QLocale::c().toString(last, QStringLiteral("MMM d, yyyy"));
}
