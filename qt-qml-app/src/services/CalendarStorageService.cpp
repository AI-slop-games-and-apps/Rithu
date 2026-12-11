#include "CalendarStorageService.h"

#include <QDate>
#include <QDateTime>
#include <QDir>
#include <QFile>
#include <QJsonArray>
#include <QJsonDocument>
#include <QJsonObject>
#include <QStandardPaths>

QString CalendarStorageService::storageDirectory() const {
    const QString base = QStandardPaths::writableLocation(QStandardPaths::AppDataLocation);
    QDir dir(base);
    if (!dir.exists()) {
        dir.mkpath(QStringLiteral("."));
    }
    return dir.absolutePath();
}

QList<CalendarEvent> CalendarStorageService::buildSeedEvents() const {
    const QDate today = QDate::currentDate();
    const QString nowIso = QDateTime::currentDateTimeUtc().toString(Qt::ISODate);

    CalendarEvent e1;
    e1.id = QStringLiteral("seed-1");
    e1.title = QStringLiteral("Design System Sync");
    e1.date = today.toString(Qt::ISODate);
    e1.startTime = QStringLiteral("09:30");
    e1.endTime = QStringLiteral("10:30");
    e1.category = QStringLiteral("work");
    e1.recurrence = QStringLiteral("weekly");
    e1.location = QStringLiteral("Studio Room B");
    e1.notes = QStringLiteral("Review Material 3 light and dark tonal tokens across Web and Qt QML.");
    e1.starred = true;
    e1.updatedAt = nowIso;

    CalendarEvent e2;
    e2.id = QStringLiteral("seed-2");
    e2.title = QStringLiteral("Deep Focus: Release Packaging");
    e2.date = today.toString(Qt::ISODate);
    e2.startTime = QStringLiteral("13:00");
    e2.endTime = QStringLiteral("15:00");
    e2.category = QStringLiteral("focus");
    e2.location = QStringLiteral("Desk");
    e2.notes = QStringLiteral("Verify Debian t64 library dependencies and Android 16 KB alignment.");
    e2.updatedAt = nowIso;

    CalendarEvent e3;
    e3.id = QStringLiteral("seed-3");
    e3.title = QStringLiteral("Evening Trail Run");
    e3.date = today.addDays(1).toString(Qt::ISODate);
    e3.startTime = QStringLiteral("17:30");
    e3.endTime = QStringLiteral("18:30");
    e3.category = QStringLiteral("personal");
    e3.recurrence = QStringLiteral("weekly");
    e3.location = QStringLiteral("Cedar Ridge Loop");
    e3.notes = QStringLiteral("Easy 6 km pace with recovery stretches.");
    e3.updatedAt = nowIso;

    CalendarEvent e4;
    e4.id = QStringLiteral("seed-4");
    e4.title = QStringLiteral("Sprint Milestone Freeze");
    e4.date = today.addDays(2).toString(Qt::ISODate);
    e4.allDay = true;
    e4.category = QStringLiteral("deadline");
    e4.notes = QStringLiteral("Tag v1.0.0 release candidate and inspect automated build artifacts.");
    e4.starred = true;
    e4.updatedAt = nowIso;

    return {e1, e2, e3, e4};
}

QList<CalendarEvent> CalendarStorageService::loadEvents() const {
    QFile file(storageDirectory() + QStringLiteral("/events.json"));
    if (!file.exists() || !file.open(QIODevice::ReadOnly)) {
        const auto seeded = buildSeedEvents();
        saveEvents(seeded);
        return seeded;
    }

    const QJsonDocument doc = QJsonDocument::fromJson(file.readAll());
    if (!doc.isArray()) {
        return buildSeedEvents();
    }

    QList<CalendarEvent> events;
    for (const auto &val : doc.array()) {
        const QJsonObject obj = val.toObject();
        CalendarEvent ev;
        ev.id = obj.value(QStringLiteral("id")).toString();
        ev.title = obj.value(QStringLiteral("title")).toString();
        ev.date = obj.value(QStringLiteral("date")).toString();
        ev.allDay = obj.value(QStringLiteral("allDay")).toBool(false);
        ev.startTime = obj.value(QStringLiteral("startTime")).toString(QStringLiteral("09:00"));
        ev.endTime = obj.value(QStringLiteral("endTime")).toString(QStringLiteral("10:00"));
        ev.category = obj.value(QStringLiteral("category")).toString(QStringLiteral("work"));
        ev.recurrence = obj.value(QStringLiteral("recurrence")).toString(QStringLiteral("none"));
        ev.recurrenceEndDate = obj.value(QStringLiteral("recurrenceEndDate")).toString();
        ev.location = obj.value(QStringLiteral("location")).toString();
        ev.notes = obj.value(QStringLiteral("notes")).toString();
        ev.starred = obj.value(QStringLiteral("starred")).toBool(false);
        ev.updatedAt = obj.value(QStringLiteral("updatedAt")).toString();
        if (!ev.id.isEmpty() && !ev.title.isEmpty()) {
            events.append(ev);
        }
    }
    return events;
}

bool CalendarStorageService::saveEvents(const QList<CalendarEvent> &events) const {
    QJsonArray arr;
    for (const auto &ev : events) {
        QJsonObject obj;
        obj.insert(QStringLiteral("id"), ev.id);
        obj.insert(QStringLiteral("title"), ev.title);
        obj.insert(QStringLiteral("date"), ev.date);
        obj.insert(QStringLiteral("allDay"), ev.allDay);
        obj.insert(QStringLiteral("startTime"), ev.startTime);
        obj.insert(QStringLiteral("endTime"), ev.endTime);
        obj.insert(QStringLiteral("category"), ev.category);
        obj.insert(QStringLiteral("recurrence"), ev.recurrence);
        obj.insert(QStringLiteral("recurrenceEndDate"), ev.recurrenceEndDate);
        obj.insert(QStringLiteral("location"), ev.location);
        obj.insert(QStringLiteral("notes"), ev.notes);
        obj.insert(QStringLiteral("starred"), ev.starred);
        obj.insert(QStringLiteral("updatedAt"), ev.updatedAt);
        arr.append(obj);
    }

    QFile file(storageDirectory() + QStringLiteral("/events.json"));
    if (!file.open(QIODevice::WriteOnly | QIODevice::Truncate)) {
        return false;
    }
    file.write(QJsonDocument(arr).toJson(QJsonDocument::Indented));
    return true;
}

AppSettings CalendarStorageService::loadSettings() const {
    AppSettings settings;
    QFile file(storageDirectory() + QStringLiteral("/settings.json"));
    if (!file.open(QIODevice::ReadOnly)) {
        return settings;
    }
    const QJsonObject obj = QJsonDocument::fromJson(file.readAll()).object();
    settings.theme = obj.value(QStringLiteral("theme")).toString(QStringLiteral("light"));
    settings.colorSeed = obj.value(QStringLiteral("colorSeed")).toString(QStringLiteral("deep-teal"));
    settings.followSystemTheme = obj.value(QStringLiteral("followSystemTheme")).toBool(false);
    settings.weekStartsOn = obj.value(QStringLiteral("weekStartsOn")).toInt(1);
    settings.use24Hour = obj.value(QStringLiteral("use24Hour")).toBool(false);
    const QString view = obj.value(QStringLiteral("defaultView")).toString(QStringLiteral("month"));
    if (view == QStringLiteral("month") || view == QStringLiteral("week") ||
        view == QStringLiteral("day") || view == QStringLiteral("agenda")) {
        settings.defaultView = view;
    }
    for (const auto &v : obj.value(QStringLiteral("hiddenCategories")).toArray()) {
        settings.hiddenCategories.append(v.toString());
    }
    return settings;
}

bool CalendarStorageService::saveSettings(const AppSettings &settings) const {
    QJsonObject obj;
    obj.insert(QStringLiteral("theme"), settings.theme);
    obj.insert(QStringLiteral("colorSeed"), settings.colorSeed);
    obj.insert(QStringLiteral("followSystemTheme"), settings.followSystemTheme);
    obj.insert(QStringLiteral("weekStartsOn"), settings.weekStartsOn);
    obj.insert(QStringLiteral("use24Hour"), settings.use24Hour);
    obj.insert(QStringLiteral("defaultView"), settings.defaultView);
    QJsonArray hidden;
    for (const auto &c : settings.hiddenCategories) {
        hidden.append(c);
    }
    obj.insert(QStringLiteral("hiddenCategories"), hidden);

    QFile file(storageDirectory() + QStringLiteral("/settings.json"));
    if (!file.open(QIODevice::WriteOnly | QIODevice::Truncate)) {
        return false;
    }
    file.write(QJsonDocument(obj).toJson(QJsonDocument::Indented));
    return true;
}
