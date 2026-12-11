#include "IcsService.h"

#include <QDate>
#include <QDateTime>
#include <QFile>
#include <QMap>
#include <QRegularExpression>
#include <QTime>
#include <QUuid>

namespace {

QString escapeIcs(QString text) {
    text.replace(QStringLiteral("\\"), QStringLiteral("\\\\"));
    text.replace(QStringLiteral("\r\n"), QStringLiteral("\\n"));
    text.replace(QStringLiteral("\n"), QStringLiteral("\\n"));
    text.replace(QStringLiteral(";"), QStringLiteral("\\;"));
    text.replace(QStringLiteral(","), QStringLiteral("\\,"));
    return text;
}

QString unescapeIcs(QString text) {
    text.replace(QStringLiteral("\\n"), QStringLiteral("\n"), Qt::CaseInsensitive);
    text.replace(QStringLiteral("\\,"), QStringLiteral(","));
    text.replace(QStringLiteral("\\;"), QStringLiteral(";"));
    text.replace(QStringLiteral("\\\\"), QStringLiteral("\\"));
    return text;
}

QStringList unfoldIcsLines(QString rawText) {
    rawText.replace(QStringLiteral("\r\n"), QStringLiteral("\n"));
    rawText.replace(QLatin1Char('\r'), QLatin1Char('\n'));
    const QStringList rawLines = rawText.split(QLatin1Char('\n'));

    QStringList unfolded;
    for (const QString &line : rawLines) {
        if ((line.startsWith(QLatin1Char(' ')) || line.startsWith(QLatin1Char('\t'))) && !unfolded.isEmpty()) {
            unfolded.last().append(line.mid(1));
        } else if (!line.trimmed().isEmpty()) {
            unfolded.append(line);
        }
    }
    return unfolded;
}

struct ParsedIcsDate {
    bool valid = false;
    QString isoDate;
    QString hhmm; // empty if date-only
};

ParsedIcsDate parseIcsDateValue(const QString &raw) {
    const QString cleaned = raw.trimmed();

    static const QRegularExpression dateOnlyRe(QStringLiteral("^(\\d{4})(\\d{2})(\\d{2})$"));
    const QRegularExpressionMatch dateMatch = dateOnlyRe.match(cleaned);
    if (dateMatch.hasMatch()) {
        const QString iso = dateMatch.captured(1) + QLatin1Char('-') + dateMatch.captured(2) + QLatin1Char('-') + dateMatch.captured(3);
        if (QDate::fromString(iso, Qt::ISODate).isValid()) {
            return {true, iso, {}};
        }
        return {};
    }

    static const QRegularExpression dateTimeRe(QStringLiteral("^(\\d{4})(\\d{2})(\\d{2})T(\\d{2})(\\d{2})\\d{2}Z?$"));
    const QRegularExpressionMatch dtMatch = dateTimeRe.match(cleaned);
    if (dtMatch.hasMatch()) {
        const QString iso = dtMatch.captured(1) + QLatin1Char('-') + dtMatch.captured(2) + QLatin1Char('-') + dtMatch.captured(3);
        const QString hhmm = dtMatch.captured(4) + QLatin1Char(':') + dtMatch.captured(5);
        if (QDate::fromString(iso, Qt::ISODate).isValid() && QTime::fromString(hhmm, QStringLiteral("HH:mm")).isValid()) {
            return {true, iso, hhmm};
        }
        return {};
    }

    return {};
}

QString mapCategory(const QString &rawCategory) {
    const QString lower = rawCategory.trimmed().toLower();
    if (lower == QStringLiteral("personal")) return QStringLiteral("personal");
    if (lower == QStringLiteral("focus")) return QStringLiteral("focus");
    if (lower == QStringLiteral("deadline") || lower == QStringLiteral("deadlines")) return QStringLiteral("deadline");
    return QStringLiteral("work");
}

void parseRrule(const QString &rawRrule, QString &recurrenceOut, QString &endDateOut) {
    recurrenceOut = QStringLiteral("none");
    endDateOut.clear();
    if (rawRrule.trimmed().isEmpty()) return;

    const QStringList parts = rawRrule.split(QLatin1Char(';'), Qt::SkipEmptyParts);
    for (const QString &part : parts) {
        const int eq = part.indexOf(QLatin1Char('='));
        if (eq <= 0) continue;
        const QString key = part.left(eq).trimmed().toUpper();
        const QString val = part.mid(eq + 1).trimmed().toUpper();
        if (key == QStringLiteral("FREQ")) {
            if (val == QStringLiteral("DAILY")) recurrenceOut = QStringLiteral("daily");
            else if (val == QStringLiteral("WEEKLY")) recurrenceOut = QStringLiteral("weekly");
            else if (val == QStringLiteral("MONTHLY")) recurrenceOut = QStringLiteral("monthly");
        } else if (key == QStringLiteral("UNTIL") && !val.isEmpty()) {
            const ParsedIcsDate parsed = parseIcsDateValue(val);
            if (parsed.valid) {
                endDateOut = parsed.isoDate;
            }
        }
    }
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
            lines << (QStringLiteral("DTSTART:") + compactDate + QLatin1Char('T') + sTime + QStringLiteral("00"));
            lines << (QStringLiteral("DTEND:") + compactDate + QLatin1Char('T') + eTime + QStringLiteral("00"));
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
            QString rrule = QStringLiteral("RRULE:FREQ=%1").arg(ev.recurrence.toUpper());
            if (!ev.recurrenceEndDate.isEmpty() && QDate::fromString(ev.recurrenceEndDate, Qt::ISODate).isValid()) {
                QString compactEnd = ev.recurrenceEndDate;
                compactEnd.remove(QLatin1Char('-'));
                rrule += QStringLiteral(";UNTIL=%1T235959Z").arg(compactEnd);
            }
            lines << rrule;
        }
        lines << QStringLiteral("END:VEVENT");
    }

    lines << QStringLiteral("END:VCALENDAR");
    return lines.join(QStringLiteral("\r\n")) + QStringLiteral("\r\n");
}

IcsParseResult IcsService::parseIcsContent(const QString &rawText) {
    IcsParseResult result;
    if (rawText.trimmed().isEmpty()) {
        result.ok = false;
        result.errorCode = QStringLiteral("EMPTY_FILE");
        result.message = QStringLiteral("The selected calendar file is empty.");
        return result;
    }

    const QStringList lines = unfoldIcsLines(rawText);
    bool hasHeader = false;
    for (const QString &line : lines) {
        if (line.toUpper() == QStringLiteral("BEGIN:VCALENDAR")) {
            hasHeader = true;
            break;
        }
    }
    if (!hasHeader) {
        result.ok = false;
        result.errorCode = QStringLiteral("INVALID_HEADER");
        result.message = QStringLiteral("Unsupported file format. Select a standard iCalendar (.ics) file.");
        return result;
    }

    struct RawProp {
        QString params;
        QString value;
    };

    bool inEvent = false;
    QMap<QString, RawProp> current;
    const QString nowIso = QDateTime::currentDateTimeUtc().toString(Qt::ISODate);

    for (const QString &line : lines) {
        const QString upper = line.toUpper();
        if (upper == QStringLiteral("BEGIN:VEVENT")) {
            inEvent = true;
            current.clear();
            continue;
        }

        if (upper == QStringLiteral("END:VEVENT")) {
            inEvent = false;
            const QString summary = current.contains(QStringLiteral("SUMMARY"))
                ? unescapeIcs(current.value(QStringLiteral("SUMMARY")).value).trimmed()
                : QString();

            const bool hasStart = current.contains(QStringLiteral("DTSTART"));
            const RawProp dtStartProp = current.value(QStringLiteral("DTSTART"));
            const ParsedIcsDate parsedStart = hasStart ? parseIcsDateValue(dtStartProp.value) : ParsedIcsDate{};

            if (summary.isEmpty() || !parsedStart.valid) {
                result.skippedCount += 1;
                continue;
            }

            const bool isDateOnly = parsedStart.hhmm.isEmpty()
                || dtStartProp.params.toUpper().contains(QStringLiteral("VALUE=DATE"));

            const ParsedIcsDate parsedEnd = current.contains(QStringLiteral("DTEND"))
                ? parseIcsDateValue(current.value(QStringLiteral("DTEND")).value)
                : ParsedIcsDate{};

            const QString startTime = isDateOnly ? QStringLiteral("09:00") : parsedStart.hhmm;
            QString endTime = isDateOnly
                ? QStringLiteral("10:00")
                : (parsedEnd.valid && !parsedEnd.hhmm.isEmpty() ? parsedEnd.hhmm : QStringLiteral("10:00"));

            if (!isDateOnly && endTime <= startTime) {
                const QTime st = QTime::fromString(startTime, QStringLiteral("HH:mm"));
                if (st.isValid()) {
                    const int nextHour = qMin(23, st.hour() + 1);
                    endTime = QStringLiteral("%1:%2")
                        .arg(nextHour, 2, 10, QLatin1Char('0'))
                        .arg(st.minute(), 2, 10, QLatin1Char('0'));
                }
            }

            CalendarEvent ev;
            const QString rawUid = current.value(QStringLiteral("UID")).value.section(QLatin1Char('@'), 0, 0).trimmed();
            ev.id = !rawUid.isEmpty() ? rawUid : QUuid::createUuid().toString(QUuid::WithoutBraces);
            ev.title = summary;
            ev.date = parsedStart.isoDate;
            ev.allDay = isDateOnly;
            ev.startTime = startTime;
            ev.endTime = endTime;
            ev.category = mapCategory(current.value(QStringLiteral("CATEGORIES")).value);
            parseRrule(current.value(QStringLiteral("RRULE")).value, ev.recurrence, ev.recurrenceEndDate);
            ev.location = current.contains(QStringLiteral("LOCATION"))
                ? unescapeIcs(current.value(QStringLiteral("LOCATION")).value).trimmed()
                : QString();
            ev.notes = current.contains(QStringLiteral("DESCRIPTION"))
                ? unescapeIcs(current.value(QStringLiteral("DESCRIPTION")).value).trimmed()
                : QString();
            ev.starred = false;
            ev.updatedAt = nowIso;

            result.events.append(ev);
            continue;
        }

        if (!inEvent) continue;
        const int colonIdx = line.indexOf(QLatin1Char(':'));
        if (colonIdx <= 0) continue;

        const QString left = line.left(colonIdx);
        const QString value = line.mid(colonIdx + 1);
        const int semiIdx = left.indexOf(QLatin1Char(';'));
        const QString propName = (semiIdx == -1 ? left : left.left(semiIdx)).trimmed().toUpper();
        const QString params = semiIdx == -1 ? QString() : left.mid(semiIdx + 1);
        current.insert(propName, {params, value});
    }

    if (result.events.isEmpty()) {
        result.ok = false;
        result.errorCode = QStringLiteral("NO_EVENTS");
        result.message = QStringLiteral("No valid calendar events were found in this .ics file.");
        return result;
    }

    result.ok = true;
    return result;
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

IcsParseResult IcsService::importFromFile(const QString &filePath) {
    QFile file(filePath);
    if (!file.open(QIODevice::ReadOnly)) {
        IcsParseResult res;
        res.ok = false;
        res.errorCode = QStringLiteral("IO_ERROR");
        res.message = QStringLiteral("Unable to open calendar file: ") + file.errorString();
        return res;
    }
    const QString content = QString::fromUtf8(file.readAll());
    return parseIcsContent(content);
}
