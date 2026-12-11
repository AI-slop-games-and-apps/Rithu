#pragma once

#include "CalendarTypes.h"
#include "../services/CalendarStorageService.h"
#include <QObject>
#include <QUrl>
#include <QVariantList>
#include <QVariantMap>

class CalendarModel : public QObject {
    Q_OBJECT
    Q_PROPERTY(QString selectedDate READ selectedDate WRITE setSelectedDate NOTIFY selectedDateChanged)
    Q_PROPERTY(QString selectedDateFullLabel READ selectedDateFullLabel NOTIFY selectedDateChanged)
    Q_PROPERTY(QString monthTitle READ monthTitle NOTIFY anchorChanged)
    Q_PROPERTY(QString weekTitle READ weekTitle NOTIFY weekTitleChanged)
    Q_PROPERTY(QString miniMonthTitle READ miniMonthTitle NOTIFY miniMonthChanged)
    Q_PROPERTY(QVariantList monthCells READ monthCells NOTIFY calendarDataChanged)
    Q_PROPERTY(QVariantList miniMonthCells READ miniMonthCells NOTIFY miniMonthChanged)
    Q_PROPERTY(QVariantList weekDays READ weekDays NOTIFY calendarDataChanged)
    Q_PROPERTY(QVariantList dayAllDayEvents READ dayAllDayEvents NOTIFY calendarDataChanged)
    Q_PROPERTY(QVariantList dayTimedEvents READ dayTimedEvents NOTIFY calendarDataChanged)
    Q_PROPERTY(QVariantList selectedDayEvents READ selectedDayEvents NOTIFY calendarDataChanged)
    Q_PROPERTY(QVariantList timelineHours READ timelineHours NOTIFY settingsChanged)
    Q_PROPERTY(QVariantList agendaGroups READ agendaGroups NOTIFY agendaChanged)
    Q_PROPERTY(QString searchQuery READ searchQuery WRITE setSearchQuery NOTIFY agendaChanged)
    Q_PROPERTY(QString agendaCategoryFilter READ agendaCategoryFilter WRITE setAgendaCategoryFilter NOTIFY agendaChanged)
    Q_PROPERTY(QStringList hiddenCategories READ hiddenCategories NOTIFY settingsChanged)
    Q_PROPERTY(bool darkMode READ darkMode WRITE setDarkMode NOTIFY settingsChanged)
    Q_PROPERTY(bool effectiveDarkMode READ effectiveDarkMode NOTIFY settingsChanged)
    Q_PROPERTY(bool followSystemTheme READ followSystemTheme WRITE setFollowSystemTheme NOTIFY settingsChanged)
    Q_PROPERTY(QString colorSeed READ colorSeed WRITE setColorSeed NOTIFY settingsChanged)
    Q_PROPERTY(int weekStartsOn READ weekStartsOn WRITE setWeekStartsOn NOTIFY settingsChanged)
    Q_PROPERTY(bool use24Hour READ use24Hour WRITE setUse24Hour NOTIFY settingsChanged)
    Q_PROPERTY(QString defaultView READ defaultView WRITE setDefaultView NOTIFY settingsChanged)
    Q_PROPERTY(int eventCount READ eventCount NOTIFY calendarDataChanged)

public:
    explicit CalendarModel(QObject *parent = nullptr);

    QString selectedDate() const { return m_selectedDate.toString(Qt::ISODate); }
    void setSelectedDate(const QString &isoDate);
    QString selectedDateFullLabel() const;

    QString monthTitle() const;
    QString weekTitle() const;
    QString miniMonthTitle() const;

    QVariantList monthCells() const;
    QVariantList miniMonthCells() const;
    QVariantList weekDays() const;
    QVariantList dayAllDayEvents() const;
    QVariantList dayTimedEvents() const;
    QVariantList selectedDayEvents() const;
    QVariantList timelineHours() const;
    QVariantList agendaGroups() const;

    QString searchQuery() const { return m_searchQuery; }
    void setSearchQuery(const QString &query);

    QString agendaCategoryFilter() const { return m_agendaCategoryFilter; }
    void setAgendaCategoryFilter(const QString &category);

    QStringList hiddenCategories() const { return m_settings.hiddenCategories; }

    bool darkMode() const { return m_settings.theme == QStringLiteral("dark"); }
    void setDarkMode(bool enabled);

    bool effectiveDarkMode() const;

    bool followSystemTheme() const { return m_settings.followSystemTheme; }
    void setFollowSystemTheme(bool enabled);

    QString colorSeed() const { return m_settings.colorSeed; }
    void setColorSeed(const QString &seed);

    int weekStartsOn() const { return m_settings.weekStartsOn; }
    void setWeekStartsOn(int day);

    bool use24Hour() const { return m_settings.use24Hour; }
    void setUse24Hour(bool enabled);

    QString defaultView() const { return m_settings.defaultView; }
    void setDefaultView(const QString &view);

    int eventCount() const { return m_events.size(); }

    Q_INVOKABLE void previousMonth();
    Q_INVOKABLE void nextMonth();
    Q_INVOKABLE void previousWeek();
    Q_INVOKABLE void nextWeek();
    Q_INVOKABLE void previousDay();
    Q_INVOKABLE void nextDay();
    Q_INVOKABLE void previousMiniMonth();
    Q_INVOKABLE void nextMiniMonth();
    Q_INVOKABLE void goToToday();

    Q_INVOKABLE bool isCategoryVisible(const QString &categoryId) const;
    Q_INVOKABLE void toggleCategoryVisibility(const QString &categoryId);

    Q_INVOKABLE QVariantMap getEventById(const QString &id, const QString &occurrenceDate = QString()) const;
    Q_INVOKABLE QString saveEvent(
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
    );
    Q_INVOKABLE void deleteEvent(const QString &id);
    Q_INVOKABLE QVariantMap duplicateEvent(const QString &id);
    Q_INVOKABLE void toggleStar(const QString &id);

    Q_INVOKABLE QVariantMap exportIcsToDocuments() const;
    Q_INVOKABLE QVariantMap exportIcsToUrl(const QUrl &fileUrl) const;
    Q_INVOKABLE QVariantMap exportSingleEventIcs(const QString &id) const;
    Q_INVOKABLE QVariantMap importIcsFromUrl(const QUrl &fileUrl);

    Q_INVOKABLE QString formatTimeLabel(const QString &hhmm) const;

signals:
    void selectedDateChanged();
    void anchorChanged();
    void weekTitleChanged();
    void miniMonthChanged();
    void calendarDataChanged();
    void agendaChanged();
    void settingsChanged();

private:
    QVariantMap occurrenceToMap(const EventOccurrence &occ) const;
    QVariantMap positionedToMap(const PositionedEvent &pos) const;
    void notifyAllCalendarViews();

    CalendarStorageService m_storage;
    QList<CalendarEvent> m_events;
    AppSettings m_settings;
    QDate m_selectedDate;
    QDate m_anchorDate;
    QDate m_miniMonthAnchor;
    QString m_searchQuery;
    QString m_agendaCategoryFilter = QStringLiteral("all");
};
