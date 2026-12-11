#pragma once

#include "CalendarTypes.h"
#include "../services/CalendarStorageService.h"
#include <QObject>
#include <QVariantList>

class CalendarModel : public QObject {
    Q_OBJECT
    Q_PROPERTY(QString selectedDate READ selectedDate WRITE setSelectedDate NOTIFY selectedDateChanged)
    Q_PROPERTY(QString monthTitle READ monthTitle NOTIFY anchorChanged)
    Q_PROPERTY(QVariantList monthCells READ monthCells NOTIFY calendarDataChanged)
    Q_PROPERTY(QVariantList agendaItems READ agendaItems NOTIFY calendarDataChanged)
    Q_PROPERTY(bool darkMode READ darkMode WRITE setDarkMode NOTIFY settingsChanged)
    Q_PROPERTY(bool followSystemTheme READ followSystemTheme WRITE setFollowSystemTheme NOTIFY settingsChanged)
    Q_PROPERTY(QString colorSeed READ colorSeed WRITE setColorSeed NOTIFY settingsChanged)
    Q_PROPERTY(int weekStartsOn READ weekStartsOn WRITE setWeekStartsOn NOTIFY settingsChanged)
    Q_PROPERTY(bool use24Hour READ use24Hour WRITE setUse24Hour NOTIFY settingsChanged)

public:
    explicit CalendarModel(QObject *parent = nullptr);

    QString selectedDate() const { return m_selectedDate.toString(Qt::ISODate); }
    void setSelectedDate(const QString &isoDate);

    QString monthTitle() const;
    QVariantList monthCells() const;
    QVariantList agendaItems() const;

    bool darkMode() const { return m_settings.theme == QStringLiteral("dark"); }
    void setDarkMode(bool enabled);

    bool followSystemTheme() const { return m_settings.followSystemTheme; }
    void setFollowSystemTheme(bool enabled);

    QString colorSeed() const { return m_settings.colorSeed; }
    void setColorSeed(const QString &seed);

    int weekStartsOn() const { return m_settings.weekStartsOn; }
    void setWeekStartsOn(int day);

    bool use24Hour() const { return m_settings.use24Hour; }
    void setUse24Hour(bool enabled);

    Q_INVOKABLE void previousMonth();
    Q_INVOKABLE void nextMonth();
    Q_INVOKABLE void goToToday();
    Q_INVOKABLE QString saveEvent(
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
    );
    Q_INVOKABLE void deleteEvent(const QString &id);
    Q_INVOKABLE void toggleStar(const QString &id);
    Q_INVOKABLE QString exportIcsToDocuments() const;

signals:
    void selectedDateChanged();
    void anchorChanged();
    void calendarDataChanged();
    void settingsChanged();

private:
    CalendarStorageService m_storage;
    QList<CalendarEvent> m_events;
    AppSettings m_settings;
    QDate m_selectedDate;
    QDate m_anchorDate;
};
