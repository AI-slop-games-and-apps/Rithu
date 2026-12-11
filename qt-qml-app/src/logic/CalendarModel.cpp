#include "CalendarModel.h"
#include "CalendarMath.h"
#include "../services/IcsService.h"

#include <QDateTime>
#include <QLocale>
#include <QStandardPaths>
#include <QUuid>
#include <QVariantMap>

CalendarModel::CalendarModel(QObject *parent)
    : QObject(parent)
    , m_events(m_storage.loadEvents())
    , m_settings(m_storage.loadSettings())
    , m_selectedDate(QDate::currentDate())
    , m_anchorDate(QDate::currentDate()) {}

void CalendarModel::setSelectedDate(const QString &isoDate) {
    const QDate parsed = QDate::fromString(isoDate, Qt::ISODate);
    if (!parsed.isValid() || parsed == m_selectedDate) return;
    m_selectedDate = parsed;
    m_anchorDate = parsed;
    emit selectedDateChanged();
    emit anchorChanged();
    emit calendarDataChanged();
}

QString CalendarModel::monthTitle() const {
    return QLocale::c().toString(m_anchorDate, QStringLiteral("MMMM yyyy"));
}

QVariantList CalendarModel::monthCells() const {
    const QDate today = QDate::currentDate();
    const auto cells = CalendarMath::monthGridDays(
        m_anchorDate.year(),
        m_anchorDate.month(),
        m_settings.weekStartsOn,
        today
    );

    const QDate rangeStart = QDate::fromString(cells.first().isoDate, Qt::ISODate);
    const QDate rangeEnd = QDate::fromString(cells.last().isoDate, Qt::ISODate);
    const auto occurrences = CalendarMath::expandOccurrences(
        m_events,
        rangeStart,
        rangeEnd,
        m_settings.hiddenCategories
    );

    QVariantList list;
    list.reserve(cells.size());

    for (const auto &cell : cells) {
        QVariantList dayEvents;
        for (const auto &occ : occurrences) {
            if (occ.date == cell.isoDate) {
                QVariantMap evMap;
                evMap.insert(QStringLiteral("id"), occ.event.id);
                evMap.insert(QStringLiteral("title"), occ.event.title);
                evMap.insert(QStringLiteral("category"), occ.event.category);
                evMap.insert(QStringLiteral("allDay"), occ.event.allDay);
                evMap.insert(QStringLiteral("starred"), occ.event.starred);
                dayEvents.append(evMap);
            }
        }
        QVariantMap map;
        map.insert(QStringLiteral("isoDate"), cell.isoDate);
        map.insert(QStringLiteral("dayNumber"), cell.dayNumber);
        map.insert(QStringLiteral("inCurrentMonth"), cell.inCurrentMonth);
        map.insert(QStringLiteral("isToday"), cell.isToday);
        map.insert(QStringLiteral("isSelected"), cell.isoDate == selectedDate());
        map.insert(QStringLiteral("events"), dayEvents);
        list.append(map);
    }

    return list;
}

QVariantList CalendarModel::agendaItems() const {
    const QDate start = m_selectedDate.addDays(-3);
    const QDate end = m_selectedDate.addMonths(2);
    const auto occurrences = CalendarMath::expandOccurrences(
        m_events,
        start,
        end,
        m_settings.hiddenCategories
    );

    QVariantList list;
    list.reserve(occurrences.size());

    for (const auto &occ : occurrences) {
        QVariantMap map;
        map.insert(QStringLiteral("id"), occ.event.id);
        map.insert(QStringLiteral("title"), occ.event.title);
        map.insert(QStringLiteral("date"), occ.date);
        map.insert(QStringLiteral("allDay"), occ.event.allDay);
        map.insert(
            QStringLiteral("timeLabel"),
            occ.event.allDay
                ? QStringLiteral("All day")
                : CalendarMath::formatTimeLabel(occ.event.startTime, m_settings.use24Hour)
                      + QStringLiteral(" – ")
                      + CalendarMath::formatTimeLabel(occ.event.endTime, m_settings.use24Hour)
        );
        map.insert(QStringLiteral("category"), occ.event.category);
        map.insert(QStringLiteral("recurrence"), occ.event.recurrence);
        map.insert(QStringLiteral("location"), occ.event.location);
        map.insert(QStringLiteral("notes"), occ.event.notes);
        map.insert(QStringLiteral("starred"), occ.event.starred);
        list.append(map);
    }

    return list;
}

void CalendarModel::setDarkMode(bool enabled) {
    const QString next = enabled ? QStringLiteral("dark") : QStringLiteral("light");
    if (m_settings.theme == next && !m_settings.followSystemTheme) return;
    m_settings.followSystemTheme = false;
    m_settings.theme = next;
    m_storage.saveSettings(m_settings);
    emit settingsChanged();
}

void CalendarModel::setFollowSystemTheme(bool enabled) {
    if (m_settings.followSystemTheme == enabled) return;
    m_settings.followSystemTheme = enabled;
    if (enabled) {
        m_settings.theme = QStringLiteral("system");
    }
    m_storage.saveSettings(m_settings);
    emit settingsChanged();
}

void CalendarModel::setColorSeed(const QString &seed) {
    if (m_settings.colorSeed == seed) return;
    m_settings.colorSeed = seed;
    m_storage.saveSettings(m_settings);
    emit settingsChanged();
}

void CalendarModel::setWeekStartsOn(int day) {
    const int normalized = (day == 0) ? 0 : 1;
    if (m_settings.weekStartsOn == normalized) return;
    m_settings.weekStartsOn = normalized;
    m_storage.saveSettings(m_settings);
    emit settingsChanged();
    emit calendarDataChanged();
}

void CalendarModel::setUse24Hour(bool enabled) {
    if (m_settings.use24Hour == enabled) return;
    m_settings.use24Hour = enabled;
    m_storage.saveSettings(m_settings);
    emit settingsChanged();
    emit calendarDataChanged();
}

void CalendarModel::previousMonth() {
    m_anchorDate = m_anchorDate.addMonths(-1);
    emit anchorChanged();
    emit calendarDataChanged();
}

void CalendarModel::nextMonth() {
    m_anchorDate = m_anchorDate.addMonths(1);
    emit anchorChanged();
    emit calendarDataChanged();
}

void CalendarModel::goToToday() {
    m_selectedDate = QDate::currentDate();
    m_anchorDate = m_selectedDate;
    emit selectedDateChanged();
    emit anchorChanged();
    emit calendarDataChanged();
}

QString CalendarModel::saveEvent(
    const QString &id,
    const QString &title,
    const QString &isoDate,
    bool allDay,
    const QString &startTime,
    const QString &endTime,
    const QString &category,
    const QString &recurrence,
    const QString &location,
    const QString &notes
) {
    const QString error = CalendarMath::validateDraft(title, isoDate, allDay, startTime, endTime);
    if (!error.isEmpty()) {
        return error;
    }

    CalendarEvent ev;
    ev.id = id.isEmpty() ? QUuid::createUuid().toString(QUuid::WithoutBraces) : id;
    ev.title = title.trimmed();
    ev.date = isoDate;
    ev.allDay = allDay;
    ev.startTime = startTime;
    ev.endTime = endTime;
    ev.category = category;
    ev.recurrence = recurrence;
    ev.location = location.trimmed();
    ev.notes = notes.trimmed();
    ev.updatedAt = QDateTime::currentDateTimeUtc().toString(Qt::ISODate);

    bool replaced = false;
    for (auto &existing : m_events) {
        if (existing.id == ev.id) {
            ev.starred = existing.starred;
            existing = ev;
            replaced = true;
            break;
        }
    }
    if (!replaced) {
        m_events.append(ev);
    }

    m_storage.saveEvents(m_events);
    emit calendarDataChanged();
    return {};
}

void CalendarModel::deleteEvent(const QString &id) {
    for (int i = 0; i < m_events.size(); ++i) {
        if (m_events[i].id == id) {
            m_events.removeAt(i);
            m_storage.saveEvents(m_events);
            emit calendarDataChanged();
            return;
        }
    }
}

void CalendarModel::toggleStar(const QString &id) {
    for (auto &ev : m_events) {
        if (ev.id == id) {
            ev.starred = !ev.starred;
            m_storage.saveEvents(m_events);
            emit calendarDataChanged();
            return;
        }
    }
}

QString CalendarModel::exportIcsToDocuments() const {
    const QString dir = QStandardPaths::writableLocation(QStandardPaths::DocumentsLocation);
    const QString target = dir + QStringLiteral("/rithu-calendar.ics");
    QString err;
    if (!IcsService::exportToFile(m_events, target, &err)) {
        return err;
    }
    return QStringLiteral("Exported to ") + target;
}
