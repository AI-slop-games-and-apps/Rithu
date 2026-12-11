#pragma once

#include "../logic/CalendarTypes.h"
#include <QList>
#include <QString>

class IcsService {
public:
    static QString serializeEvents(const QList<CalendarEvent> &events);
    static bool exportToFile(const QList<CalendarEvent> &events, const QString &filePath, QString *errorOut = nullptr);
};
