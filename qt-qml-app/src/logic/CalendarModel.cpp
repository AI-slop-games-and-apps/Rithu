#include "CalendarModel.h"
#include "CalendarMath.h"
#include "../services/IcsService.h"

#include <QDateTime>
#include <QGuiApplication>
#include <QLocale>
#include <QRegularExpression>
#include <QSet>
#include <QStandardPaths>
#include <QStyleHints>
#include <QUuid>

namespace {

QString resolveUrlPath(const QUrl &url) {
    if (url.isLocalFile()) {
        return url.toLocalFile();
    }
    return url.toString();
}

QString slugifyFilename(const QString &title) {
    QString slug = title.toLower();
    slug.replace(QRegularExpression(QStringLiteral("[^a-z0-9]+")), QStringLiteral("-"));
    slug.remove(QRegularExpression(QStringLiteral("^-+|-+$")));
    if (slug.isEmpty()) {
        slug = QStringLiteral("event");
    }
    return slug.left(48);
}

} // namespace

CalendarModel::CalendarModel(QObject *parent)
    : QObject(parent)
    , m_events(m_storage.loadEvents())
    , m_settings(m_storage.loadSettings())
    , m_selectedDate(QDate::currentDate())
    , m_anchorDate(QDate::currentDate())
    , m_miniMonthAnchor(QDate::currentDate()) {
    if (auto *guiApp = qobject_cast<QGuiApplication *>(QCoreApplication::instance())) {
        if (auto *hints = guiApp->styleHints()) {
            connect(hints, &QStyleHints::colorSchemeChanged, this, [this]() {
                if (m_settings.followSystemTheme) {
                    emit settingsChanged();
                }
            });
        }
    }
}

void CalendarModel::notifyAllCalendarViews() {
    emit calendarDataChanged();
    emit agendaChanged();
    emit miniMonthChanged();
}

QVariantMap CalendarModel::occurrenceToMap(const EventOccurrence &occ) const {
    QVariantMap map;
    map.insert(QStringLiteral("occurrenceKey"), occ.occurrenceKey);
    map.insert(QStringLiteral("id"), occ.event.id);
    map.insert(QStringLiteral("title"), occ.event.title);
    map.insert(QStringLiteral("date"), occ.date);
    map.insert(QStringLiteral("baseDate"), occ.event.date);
    map.insert(QStringLiteral("fullDateLabel"), CalendarMath::formatFullDate(occ.date));
    map.insert(QStringLiteral("allDay"), occ.event.allDay);
    map.insert(QStringLiteral("startTime"), occ.event.startTime);
    map.insert(QStringLiteral("endTime"), occ.event.endTime);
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
    map.insert(QStringLiteral("recurrenceEndDate"), occ.event.recurrenceEndDate);
    map.insert(QStringLiteral("location"), occ.event.location);
    map.insert(QStringLiteral("notes"), occ.event.notes);
    map.insert(QStringLiteral("starred"), occ.event.starred);
    map.insert(QStringLiteral("isRecurringInstance"), occ.isRecurringInstance);
    return map;
}

QVariantMap CalendarModel::positionedToMap(const PositionedEvent &pos) const {
    QVariantMap map = occurrenceToMap(pos.occurrence);
    map.insert(QStringLiteral("startMinutes"), pos.startMinutes);
    map.insert(QStringLiteral("endMinutes"), pos.endMinutes);
    map.insert(QStringLiteral("column"), pos.column);
    map.insert(QStringLiteral("totalColumns"), pos.totalColumns);
    return map;
}

void CalendarModel::setSelectedDate(const QString &isoDate) {
    const QDate parsed = QDate::fromString(isoDate, Qt::ISODate);
    if (!parsed.isValid()) return;
    const bool dateChanged = (parsed != m_selectedDate);
    const bool anchorDiff = (parsed != m_anchorDate);
    if (!dateChanged && !anchorDiff) return;

    m_selectedDate = parsed;
    m_anchorDate = parsed;
    m_miniMonthAnchor = parsed;
    emit selectedDateChanged();
    emit anchorChanged();
    emit weekTitleChanged();
    notifyAllCalendarViews();
}

QString CalendarModel::selectedDateFullLabel() const {
    return CalendarMath::formatFullDate(selectedDate());
}

QString CalendarModel::monthTitle() const {
    return QLocale::c().toString(m_anchorDate, QStringLiteral("MMMM yyyy"));
}

QString CalendarModel::weekTitle() const {
    const auto dates = CalendarMath::weekDates(m_anchorDate, m_settings.weekStartsOn);
    return CalendarMath::formatWeekRangeTitle(dates);
}

QString CalendarModel::miniMonthTitle() const {
    return QLocale::c().toString(m_miniMonthAnchor, QStringLiteral("MMMM yyyy"));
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
                dayEvents.append(occurrenceToMap(occ));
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

QVariantList CalendarModel::miniMonthCells() const {
    const QDate today = QDate::currentDate();
    const auto cells = CalendarMath::monthGridDays(
        m_miniMonthAnchor.year(),
        m_miniMonthAnchor.month(),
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

    QSet<QString> datesWithEvents;
    for (const auto &occ : occurrences) {
        datesWithEvents.insert(occ.date);
    }

    QVariantList list;
    list.reserve(cells.size());

    for (const auto &cell : cells) {
        QVariantMap map;
        map.insert(QStringLiteral("isoDate"), cell.isoDate);
        map.insert(QStringLiteral("dayNumber"), cell.dayNumber);
        map.insert(QStringLiteral("inCurrentMonth"), cell.inCurrentMonth);
        map.insert(QStringLiteral("isToday"), cell.isToday);
        map.insert(QStringLiteral("isSelected"), cell.isoDate == selectedDate());
        map.insert(QStringLiteral("hasEvents"), datesWithEvents.contains(cell.isoDate));
        list.append(map);
    }

    return list;
}

QVariantList CalendarModel::weekDays() const {
    const QDate today = QDate::currentDate();
    const auto dates = CalendarMath::weekDates(m_anchorDate, m_settings.weekStartsOn);
    const auto occurrences = CalendarMath::expandOccurrences(
        m_events,
        dates.first(),
        dates.last(),
        m_settings.hiddenCategories
    );

    QVariantList result;
    result.reserve(dates.size());

    for (const QDate &d : dates) {
        const QString iso = d.toString(Qt::ISODate);
        QList<EventOccurrence> dayOccs;
        QVariantList allDayList;
        for (const auto &occ : occurrences) {
            if (occ.date == iso) {
                dayOccs.append(occ);
                if (occ.event.allDay) {
                    allDayList.append(occurrenceToMap(occ));
                }
            }
        }

        const auto positioned = CalendarMath::layoutDayTimedEvents(dayOccs);
        QVariantList timedList;
        timedList.reserve(positioned.size());
        for (const auto &pos : positioned) {
            timedList.append(positionedToMap(pos));
        }

        QVariantMap dayMap;
        dayMap.insert(QStringLiteral("isoDate"), iso);
        dayMap.insert(QStringLiteral("weekdayShort"), QLocale::c().toString(d, QStringLiteral("ddd")));
        dayMap.insert(QStringLiteral("dayNumber"), d.day());
        dayMap.insert(QStringLiteral("isToday"), d == today);
        dayMap.insert(QStringLiteral("isSelected"), iso == selectedDate());
        dayMap.insert(QStringLiteral("allDayEvents"), allDayList);
        dayMap.insert(QStringLiteral("timedEvents"), timedList);
        result.append(dayMap);
    }

    return result;
}

QVariantList CalendarModel::dayAllDayEvents() const {
    const auto occurrences = CalendarMath::expandOccurrences(
        m_events,
        m_selectedDate,
        m_selectedDate,
        m_settings.hiddenCategories
    );
    QVariantList list;
    for (const auto &occ : occurrences) {
        if (occ.event.allDay) {
            list.append(occurrenceToMap(occ));
        }
    }
    return list;
}

QVariantList CalendarModel::dayTimedEvents() const {
    const auto occurrences = CalendarMath::expandOccurrences(
        m_events,
        m_selectedDate,
        m_selectedDate,
        m_settings.hiddenCategories
    );
    const auto positioned = CalendarMath::layoutDayTimedEvents(occurrences);
    QVariantList list;
    list.reserve(positioned.size());
    for (const auto &pos : positioned) {
        list.append(positionedToMap(pos));
    }
    return list;
}

QVariantList CalendarModel::selectedDayEvents() const {
    const auto occurrences = CalendarMath::expandOccurrences(
        m_events,
        m_selectedDate,
        m_selectedDate,
        m_settings.hiddenCategories
    );
    QVariantList list;
    list.reserve(occurrences.size());
    for (const auto &occ : occurrences) {
        list.append(occurrenceToMap(occ));
    }
    return list;
}

QVariantList CalendarModel::timelineHours() const {
    QVariantList list;
    list.reserve(17);
    for (int hour = 6; hour <= 22; ++hour) {
        QVariantMap map;
        map.insert(QStringLiteral("hour"), hour);
        map.insert(QStringLiteral("label"), CalendarMath::formatHourLabel(hour, m_settings.use24Hour));
        map.insert(QStringLiteral("startTime"), QStringLiteral("%1:00").arg(hour, 2, 10, QLatin1Char('0')));
        map.insert(QStringLiteral("endTime"), QStringLiteral("%1:00").arg(qMin(23, hour + 1), 2, 10, QLatin1Char('0')));
        list.append(map);
    }
    return list;
}

QVariantList CalendarModel::agendaGroups() const {
    const QDate today = QDate::currentDate();
    const QString todayIso = today.toString(Qt::ISODate);
    const QDate start = m_selectedDate.addDays(-3);
    const QDate end = m_selectedDate.addMonths(2);

    auto occurrences = CalendarMath::expandOccurrences(
        m_events,
        start,
        end,
        m_settings.hiddenCategories
    );
    occurrences = CalendarMath::filterOccurrencesByQuery(occurrences, m_searchQuery);

    if (m_agendaCategoryFilter != QStringLiteral("all")) {
        QList<EventOccurrence> catFiltered;
        for (const auto &occ : occurrences) {
            if (occ.event.category == m_agendaCategoryFilter) {
                catFiltered.append(occ);
            }
        }
        occurrences = catFiltered;
    }

    QVariantList groups;
    QString currentGroupDate;
    QVariantList currentItems;

    auto flushGroup = [&]() {
        if (currentGroupDate.isEmpty()) return;
        QVariantMap group;
        group.insert(QStringLiteral("date"), currentGroupDate);
        group.insert(QStringLiteral("fullDateLabel"), CalendarMath::formatFullDate(currentGroupDate));
        group.insert(QStringLiteral("isToday"), currentGroupDate == todayIso);
        group.insert(QStringLiteral("count"), currentItems.size());
        group.insert(QStringLiteral("items"), currentItems);
        groups.append(group);
    };

    for (const auto &occ : occurrences) {
        if (occ.date != currentGroupDate) {
            flushGroup();
            currentGroupDate = occ.date;
            currentItems.clear();
        }
        currentItems.append(occurrenceToMap(occ));
    }
    flushGroup();

    return groups;
}

void CalendarModel::setSearchQuery(const QString &query) {
    if (m_searchQuery == query) return;
    m_searchQuery = query;
    emit agendaChanged();
}

void CalendarModel::setAgendaCategoryFilter(const QString &category) {
    if (m_agendaCategoryFilter == category) return;
    m_agendaCategoryFilter = category;
    emit agendaChanged();
}

bool CalendarModel::effectiveDarkMode() const {
    if (m_settings.followSystemTheme) {
        if (auto *guiApp = qobject_cast<QGuiApplication *>(QCoreApplication::instance())) {
            if (auto *hints = guiApp->styleHints()) {
                return hints->colorScheme() == Qt::ColorScheme::Dark;
            }
        }
        return false;
    }
    return m_settings.theme == QStringLiteral("dark");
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
    } else {
        m_settings.theme = effectiveDarkMode() ? QStringLiteral("dark") : QStringLiteral("light");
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
    emit weekTitleChanged();
    notifyAllCalendarViews();
}

void CalendarModel::setUse24Hour(bool enabled) {
    if (m_settings.use24Hour == enabled) return;
    m_settings.use24Hour = enabled;
    m_storage.saveSettings(m_settings);
    emit settingsChanged();
    notifyAllCalendarViews();
}

void CalendarModel::setDefaultView(const QString &view) {
    if (view != QStringLiteral("month") && view != QStringLiteral("week") &&
        view != QStringLiteral("day") && view != QStringLiteral("agenda")) {
        return;
    }
    if (m_settings.defaultView == view) return;
    m_settings.defaultView = view;
    m_storage.saveSettings(m_settings);
    emit settingsChanged();
}

void CalendarModel::previousMonth() {
    m_anchorDate = m_anchorDate.addMonths(-1);
    emit anchorChanged();
    emit weekTitleChanged();
    notifyAllCalendarViews();
}

void CalendarModel::nextMonth() {
    m_anchorDate = m_anchorDate.addMonths(1);
    emit anchorChanged();
    emit weekTitleChanged();
    notifyAllCalendarViews();
}

void CalendarModel::previousWeek() {
    m_anchorDate = m_anchorDate.addDays(-7);
    emit anchorChanged();
    emit weekTitleChanged();
    notifyAllCalendarViews();
}

void CalendarModel::nextWeek() {
    m_anchorDate = m_anchorDate.addDays(7);
    emit anchorChanged();
    emit weekTitleChanged();
    notifyAllCalendarViews();
}

void CalendarModel::previousDay() {
    m_selectedDate = m_selectedDate.addDays(-1);
    m_anchorDate = m_selectedDate;
    m_miniMonthAnchor = m_selectedDate;
    emit selectedDateChanged();
    emit anchorChanged();
    emit weekTitleChanged();
    notifyAllCalendarViews();
}

void CalendarModel::nextDay() {
    m_selectedDate = m_selectedDate.addDays(1);
    m_anchorDate = m_selectedDate;
    m_miniMonthAnchor = m_selectedDate;
    emit selectedDateChanged();
    emit anchorChanged();
    emit weekTitleChanged();
    notifyAllCalendarViews();
}

void CalendarModel::previousMiniMonth() {
    m_miniMonthAnchor = m_miniMonthAnchor.addMonths(-1);
    emit miniMonthChanged();
}

void CalendarModel::nextMiniMonth() {
    m_miniMonthAnchor = m_miniMonthAnchor.addMonths(1);
    emit miniMonthChanged();
}

void CalendarModel::goToToday() {
    m_selectedDate = QDate::currentDate();
    m_anchorDate = m_selectedDate;
    m_miniMonthAnchor = m_selectedDate;
    emit selectedDateChanged();
    emit anchorChanged();
    emit weekTitleChanged();
    notifyAllCalendarViews();
}

bool CalendarModel::isCategoryVisible(const QString &categoryId) const {
    return !m_settings.hiddenCategories.contains(categoryId);
}

void CalendarModel::toggleCategoryVisibility(const QString &categoryId) {
    if (m_settings.hiddenCategories.contains(categoryId)) {
        m_settings.hiddenCategories.removeAll(categoryId);
    } else {
        m_settings.hiddenCategories.append(categoryId);
    }
    m_storage.saveSettings(m_settings);
    emit settingsChanged();
    notifyAllCalendarViews();
}

QVariantMap CalendarModel::getEventById(const QString &id, const QString &occurrenceDate) const {
    for (const auto &ev : m_events) {
        if (ev.id == id) {
            EventOccurrence occ;
            occ.event = ev;
            occ.date = occurrenceDate.isEmpty() ? ev.date : occurrenceDate;
            occ.occurrenceKey = ev.id + QStringLiteral("::") + occ.date;
            occ.isRecurringInstance = (occ.date != ev.date);
            return occurrenceToMap(occ);
        }
    }
    return {};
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
    const QString &recurrenceEndDate,
    const QString &location,
    const QString &notes
) {
    const QString error = CalendarMath::validateDraft(
        title, isoDate, allDay, startTime, endTime, recurrence, recurrenceEndDate
    );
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
    ev.recurrenceEndDate = (recurrence == QStringLiteral("none")) ? QString() : recurrenceEndDate.trimmed();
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
    notifyAllCalendarViews();
    return {};
}

void CalendarModel::deleteEvent(const QString &id) {
    for (int i = 0; i < m_events.size(); ++i) {
        if (m_events[i].id == id) {
            m_events.removeAt(i);
            m_storage.saveEvents(m_events);
            notifyAllCalendarViews();
            return;
        }
    }
}

QVariantMap CalendarModel::duplicateEvent(const QString &id) {
    for (const auto &existing : m_events) {
        if (existing.id == id) {
            CalendarEvent copy = existing;
            copy.id = QUuid::createUuid().toString(QUuid::WithoutBraces);
            copy.title = existing.title + QStringLiteral(" (Copy)");
            copy.updatedAt = QDateTime::currentDateTimeUtc().toString(Qt::ISODate);
            m_events.append(copy);
            m_storage.saveEvents(m_events);
            notifyAllCalendarViews();

            EventOccurrence occ;
            occ.event = copy;
            occ.date = copy.date;
            occ.occurrenceKey = copy.id + QStringLiteral("::") + copy.date;
            return occurrenceToMap(occ);
        }
    }
    return {};
}

void CalendarModel::toggleStar(const QString &id) {
    for (auto &ev : m_events) {
        if (ev.id == id) {
            ev.starred = !ev.starred;
            ev.updatedAt = QDateTime::currentDateTimeUtc().toString(Qt::ISODate);
            m_storage.saveEvents(m_events);
            notifyAllCalendarViews();
            return;
        }
    }
}

QVariantMap CalendarModel::exportIcsToDocuments() const {
    const QString dir = QStandardPaths::writableLocation(QStandardPaths::DocumentsLocation);
    const QString target = dir + QStringLiteral("/rithu-calendar.ics");
    QString err;
    QVariantMap res;
    if (!IcsService::exportToFile(m_events, target, &err)) {
        res.insert(QStringLiteral("ok"), false);
        res.insert(QStringLiteral("message"), err);
        return res;
    }
    res.insert(QStringLiteral("ok"), true);
    res.insert(
        QStringLiteral("message"),
        QStringLiteral("Exported %1 %2 to %3")
            .arg(m_events.size())
            .arg(m_events.size() == 1 ? QStringLiteral("event") : QStringLiteral("events"))
            .arg(target)
    );
    return res;
}

QVariantMap CalendarModel::exportIcsToUrl(const QUrl &fileUrl) const {
    const QString target = resolveUrlPath(fileUrl);
    QString err;
    QVariantMap res;
    if (target.isEmpty() || !IcsService::exportToFile(m_events, target, &err)) {
        res.insert(QStringLiteral("ok"), false);
        res.insert(QStringLiteral("message"), err.isEmpty() ? QStringLiteral("Invalid export destination.") : err);
        return res;
    }
    res.insert(QStringLiteral("ok"), true);
    res.insert(
        QStringLiteral("message"),
        QStringLiteral("Exported %1 %2 to %3")
            .arg(m_events.size())
            .arg(m_events.size() == 1 ? QStringLiteral("event") : QStringLiteral("events"))
            .arg(target)
    );
    return res;
}

QVariantMap CalendarModel::exportSingleEventIcs(const QString &id) const {
    QVariantMap res;
    for (const auto &ev : m_events) {
        if (ev.id == id) {
            const QString dir = QStandardPaths::writableLocation(QStandardPaths::DocumentsLocation);
            const QString target = dir + QLatin1Char('/') + slugifyFilename(ev.title) + QStringLiteral(".ics");
            QString err;
            if (!IcsService::exportToFile({ev}, target, &err)) {
                res.insert(QStringLiteral("ok"), false);
                res.insert(QStringLiteral("message"), err);
                return res;
            }
            res.insert(QStringLiteral("ok"), true);
            res.insert(QStringLiteral("message"), QStringLiteral("Exported to ") + target);
            return res;
        }
    }
    res.insert(QStringLiteral("ok"), false);
    res.insert(QStringLiteral("message"), QStringLiteral("Event not found."));
    return res;
}

QVariantMap CalendarModel::importIcsFromUrl(const QUrl &fileUrl) {
    const QString path = resolveUrlPath(fileUrl);
    QVariantMap res;
    if (path.isEmpty()) {
        res.insert(QStringLiteral("ok"), false);
        res.insert(QStringLiteral("message"), QStringLiteral("No file selected."));
        return res;
    }

    const IcsParseResult parsed = IcsService::importFromFile(path);
    if (!parsed.ok) {
        res.insert(QStringLiteral("ok"), false);
        res.insert(QStringLiteral("errorCode"), parsed.errorCode);
        res.insert(QStringLiteral("message"), parsed.message);
        return res;
    }

    QSet<QString> existingIds;
    for (const auto &ev : m_events) {
        existingIds.insert(ev.id);
    }

    int addedCount = 0;
    for (const auto &incoming : parsed.events) {
        if (!existingIds.contains(incoming.id)) {
            m_events.append(incoming);
            existingIds.insert(incoming.id);
            addedCount += 1;
        }
    }

    if (addedCount > 0) {
        m_storage.saveEvents(m_events);
        notifyAllCalendarViews();
    }

    res.insert(QStringLiteral("ok"), true);
    res.insert(QStringLiteral("addedCount"), addedCount);
    res.insert(
        QStringLiteral("message"),
        addedCount > 0
            ? QStringLiteral("Imported %1 new %2.")
                  .arg(addedCount)
                  .arg(addedCount == 1 ? QStringLiteral("event") : QStringLiteral("events"))
            : QStringLiteral("All %1 events in this file are already on your calendar.")
                  .arg(parsed.events.size())
    );
    return res;
}

QString CalendarModel::formatTimeLabel(const QString &hhmm) const {
    return CalendarMath::formatTimeLabel(hhmm, m_settings.use24Hour);
}
