#pragma once

#include "../logic/CalendarTypes.h"
#include <QList>
#include <QString>

struct IcsParseResult {
    bool ok = false;
    QString errorCode; // EMPTY_FILE, INVALID_HEADER, NO_EVENTS, IO_ERROR
    QString message;
    QList<CalendarEvent> events;
    int skippedCount = 0;
};

class IcsService {
public:
    static QString serializeEvents(const QList<CalendarEvent> &events);
    static IcsParseResult parseIcsContent(const QString &rawText);
    static bool exportToFile(const QList<CalendarEvent> &events, const QString &filePath, QString *errorOut = nullptr);
    static IcsParseResult importFromFile(const QString &filePath);
};
