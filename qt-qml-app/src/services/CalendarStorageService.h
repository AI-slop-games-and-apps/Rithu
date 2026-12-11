#pragma once

#include "../logic/CalendarTypes.h"
#include <QList>

class CalendarStorageService {
public:
    QList<CalendarEvent> loadEvents() const;
    bool saveEvents(const QList<CalendarEvent> &events) const;

    AppSettings loadSettings() const;
    bool saveSettings(const AppSettings &settings) const;

private:
    QString storageDirectory() const;
    QList<CalendarEvent> buildSeedEvents() const;
};
