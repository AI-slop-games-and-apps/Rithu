#include "IcsService.h"

#include <QDate>
#include <QDateTime>
#include <QFile>

namespace {
QString escapeIcs(QString text) {
    text.replace(QStringLiteral("\\"), QStringLiteral("\\\\"));
    text.replace(QStringLiteral("\n"), QStringLiteral("\\n"));
    text.replace(QStringLiteral(";"), QStringLiteral("\\;"));
    text.replace(QStringLiteral(","), QStringLiteral("\\,"));
    return text;
}
} // namespace

QString IcsService::serializeEvents(const QList<CalendarEvent> &events) {
    QStringList lines;
    lines << QStringLiteral("BEGIN:VCALENDAR")
          << QStringLiteral("VERSION:2.0")
          << QStringLiteral("PRODID:-//Rithu//Cross-Platform Calendar 1.0//EN")
          << QStringLiteral("CALSCALE:GREGORIAN");

    const QString stamp = QDateTime::currentDateTimeUtc().toString(QStringLiteral("yyyyMMdd'T'HHmmss'Z'"));

    for (const auto &ev : events) {
        QString compactDate = ev.date;
        compactDate.remove(QLatin1Char('-'));
        lines << QStringLiteral("BEGIN:VEVENT");
        lines << QStringLiteral("UID:%1@rithu.local").arg(ev.id);
        lines << QStringLiteral("DTSTAMP:%1").arg(stamp);
        if (ev.allDay) {
            const QDate nextDay = QDate::fromString(ev.date, Qt::ISODate).addDays(1);
            lines << QStringLiteral("DTSTART;VALUE=DATE:%1").arg(compactDate);
            lines << QStringLiteral("DTEND;VALUE=DATE:%1").arg(nextDay.toString(QStringLiteral("yyyyMMdd")));
        } else {
            QString sTime = ev.startTime;
            QString eTime = ev.endTime;
            sTime.remove(QLatin1Char(':'));
            eTime.remove(QLatin1Char(':'));
            lines << QStringLiteral("DTSTART:%1T%200").arg(compactDate, sTime);
            lines << QStringLiteral("DTEND:%1T%200").arg(compactDate, eTime);
        }
        lines << QStringLiteral("SUMMARY:%1").arg(escapeIcs(ev.title));
        lines << QStringLiteral("CATEGORIES:%1").arg(ev.category.toUpper());
        if (!ev.location.trimmed().isEmpty()) {
            lines << QStringLiteral("LOCATION:%1").arg(escapeIcs(ev.location.trimmed()));
        }
        if (!ev.notes.trimmed().isEmpty()) {
            lines << QStringLiteral("DESCRIPTION:%1").arg(escapeIcs(ev.notes.trimmed()));
        }
        if (ev.recurrence != QStringLiteral("none")) {
            lines << QStringLiteral("RRULE:FREQ=%1").arg(ev.recurrence.toUpper());
        }
        lines << QStringLiteral("END:VEVENT");
    }

    lines << QStringLiteral("END:VCALENDAR");
    return lines.join(QStringLiteral("\r\n")) + QStringLiteral("\r\n");
}

bool IcsService::exportToFile(
    const QList<CalendarEvent> &events,
    const QString &filePath,
    QString *errorOut
) {
    QFile file(filePath);
    if (!file.open(QIODevice::WriteOnly | QIODevice::Truncate)) {
        if (errorOut) {
            *errorOut = QStringLiteral("Unable to write calendar file: ") + file.errorString();
        }
        return false;
    }
    file.write(serializeEvents(events).toUtf8());
    return true;
}
