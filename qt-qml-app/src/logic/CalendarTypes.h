#pragma once

#include <QDate>
#include <QString>
#include <QStringList>

struct CalendarEvent {
    QString id;
    QString title;
    QString date;              // YYYY-MM-DD
    bool allDay = false;
    QString startTime = QStringLiteral("09:00");
    QString endTime = QStringLiteral("10:00");
    QString category = QStringLiteral("work");
    QString recurrence = QStringLiteral("none"); // none, daily, weekly, monthly
    QString recurrenceEndDate;
    QString location;
    QString notes;
    bool starred = false;
    QString updatedAt;
};

struct EventOccurrence {
    QString occurrenceKey;
    CalendarEvent event;
    QString date;
    bool isRecurringInstance = false;
};

struct PositionedEvent {
    EventOccurrence occurrence;
    int startMinutes = 0;
    int endMinutes = 0;
    int column = 0;
    int totalColumns = 1;
};

struct MonthCell {
    QString isoDate;
    int dayNumber = 1;
    bool inCurrentMonth = false;
    bool isToday = false;
};

struct AppSettings {
    QString theme = QStringLiteral("light");          // light, dark, system
    QString colorSeed = QStringLiteral("deep-teal");  // deep-teal, slate-indigo, pine-sage, nordic-cobalt
    bool followSystemTheme = false;
    int weekStartsOn = 1;                             // 0 = Sunday, 1 = Monday
    bool use24Hour = false;
    QString defaultView = QStringLiteral("month");    // month, week, day, agenda
    QStringList hiddenCategories;
};
