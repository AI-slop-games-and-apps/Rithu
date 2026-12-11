#include <QtTest>
#include "CalendarMath.h"
#include "IcsService.h"

class TestCalendarLogic : public QObject {
    Q_OBJECT

private slots:
    void monthGridHas42Cells() {
        const auto cells = CalendarMath::monthGridDays(2026, 12, 1, QDate(2026, 12, 11));
        QCOMPARE(cells.size(), 42);
        QCOMPARE(cells.first().isoDate, QStringLiteral("2026-11-30"));
        QCOMPARE(cells[1].isoDate, QStringLiteral("2026-12-01"));

        const auto sunCells = CalendarMath::monthGridDays(2026, 12, 0, QDate(2026, 12, 11));
        QCOMPARE(sunCells.size(), 42);
        QCOMPARE(sunCells.first().isoDate, QStringLiteral("2026-11-29"));
    }

    void weekDatesRespectWeekStart() {
        const auto monWeek = CalendarMath::weekDates(QDate(2026, 12, 11), 1);
        QCOMPARE(monWeek.size(), 7);
        QCOMPARE(monWeek.first(), QDate(2026, 12, 7));
        QCOMPARE(monWeek.last(), QDate(2026, 12, 13));

        const auto sunWeek = CalendarMath::weekDates(QDate(2026, 12, 11), 0);
        QCOMPARE(sunWeek.size(), 7);
        QCOMPARE(sunWeek.first(), QDate(2026, 12, 6));
        QCOMPARE(sunWeek.last(), QDate(2026, 12, 12));
    }

    void weeklyRecurrenceExpandsAndRespectsHiddenCategories() {
        CalendarEvent ev;
        ev.id = QStringLiteral("t1");
        ev.title = QStringLiteral("Weekly Sync");
        ev.date = QStringLiteral("2026-12-01");
        ev.category = QStringLiteral("work");
        ev.recurrence = QStringLiteral("weekly");
        ev.recurrenceEndDate = QStringLiteral("2026-12-20");

        const auto occ = CalendarMath::expandOccurrences(
            {ev},
            QDate(2026, 12, 1),
            QDate(2026, 12, 31),
            {}
        );
        QCOMPARE(occ.size(), 3);
        QCOMPARE(occ[0].date, QStringLiteral("2026-12-01"));
        QCOMPARE(occ[1].date, QStringLiteral("2026-12-08"));
        QCOMPARE(occ[2].date, QStringLiteral("2026-12-15"));

        const auto hidden = CalendarMath::expandOccurrences(
            {ev},
            QDate(2026, 12, 1),
            QDate(2026, 12, 31),
            {QStringLiteral("work")}
        );
        QCOMPARE(hidden.size(), 0);
    }

    void overlappingTimedEventsShareColumns() {
        CalendarEvent e1;
        e1.id = QStringLiteral("a");
        e1.title = QStringLiteral("Design Sync");
        e1.date = QStringLiteral("2026-12-11");
        e1.startTime = QStringLiteral("09:00");
        e1.endTime = QStringLiteral("10:30");

        CalendarEvent e2;
        e2.id = QStringLiteral("b");
        e2.title = QStringLiteral("Pairing");
        e2.date = QStringLiteral("2026-12-11");
        e2.startTime = QStringLiteral("09:30");
        e2.endTime = QStringLiteral("11:00");

        CalendarEvent e3;
        e3.id = QStringLiteral("c");
        e3.title = QStringLiteral("Afternoon Review");
        e3.date = QStringLiteral("2026-12-11");
        e3.startTime = QStringLiteral("14:00");
        e3.endTime = QStringLiteral("15:00");

        const auto occ = CalendarMath::expandOccurrences(
            {e1, e2, e3},
            QDate(2026, 12, 11),
            QDate(2026, 12, 11),
            {}
        );
        const auto positioned = CalendarMath::layoutDayTimedEvents(occ);
        QCOMPARE(positioned.size(), 3);
        QCOMPARE(positioned[0].totalColumns, 2);
        QCOMPARE(positioned[1].totalColumns, 2);
        QVERIFY(positioned[0].column != positioned[1].column);
        QCOMPARE(positioned[2].totalColumns, 1);
        QCOMPARE(positioned[2].column, 0);
    }

    void searchFiltersAcrossFields() {
        CalendarEvent e1;
        e1.id = QStringLiteral("s1");
        e1.title = QStringLiteral("Trail Run");
        e1.date = QStringLiteral("2026-12-11");
        e1.location = QStringLiteral("Cedar Ridge");
        e1.category = QStringLiteral("personal");

        CalendarEvent e2;
        e2.id = QStringLiteral("s2");
        e2.title = QStringLiteral("Architecture Review");
        e2.date = QStringLiteral("2026-12-11");
        e2.notes = QStringLiteral("Check 16 KB Android alignment");
        e2.category = QStringLiteral("work");

        const auto occ = CalendarMath::expandOccurrences(
            {e1, e2},
            QDate(2026, 12, 11),
            QDate(2026, 12, 11),
            {}
        );
        QCOMPARE(CalendarMath::filterOccurrencesByQuery(occ, QStringLiteral("cedar")).size(), 1);
        QCOMPARE(CalendarMath::filterOccurrencesByQuery(occ, QStringLiteral("16 kb")).size(), 1);
        QCOMPARE(CalendarMath::filterOccurrencesByQuery(occ, QStringLiteral("nonexistent")).size(), 0);
    }

    void draftValidationChecksAllConstraints() {
        QVERIFY(!CalendarMath::validateDraft(QString(), QStringLiteral("2026-12-11"), false, QStringLiteral("09:00"), QStringLiteral("10:00")).isEmpty());
        QVERIFY(!CalendarMath::validateDraft(QString(121, QLatin1Char('A')), QStringLiteral("2026-12-11"), true, QStringLiteral("09:00"), QStringLiteral("10:00")).isEmpty());
        QVERIFY(!CalendarMath::validateDraft(QStringLiteral("Sync"), QStringLiteral("2026-12-11"), false, QStringLiteral("14:00"), QStringLiteral("13:00")).isEmpty());
        QVERIFY(!CalendarMath::validateDraft(QStringLiteral("Sync"), QStringLiteral("2026-12-11"), false, QStringLiteral("09:00"), QStringLiteral("10:00"), QStringLiteral("weekly"), QStringLiteral("2026-12-01")).isEmpty());
        QVERIFY(CalendarMath::validateDraft(QStringLiteral("Sync"), QStringLiteral("2026-12-11"), false, QStringLiteral("09:00"), QStringLiteral("10:00"), QStringLiteral("weekly"), QStringLiteral("2026-12-31")).isEmpty());
    }

    void icsRoundTripAndErrorClassification() {
        CalendarEvent ev;
        ev.id = QStringLiteral("ics-1");
        ev.title = QStringLiteral("Release Freeze, Q4");
        ev.date = QStringLiteral("2026-12-15");
        ev.allDay = false;
        ev.startTime = QStringLiteral("10:00");
        ev.endTime = QStringLiteral("11:30");
        ev.category = QStringLiteral("deadline");
        ev.recurrence = QStringLiteral("weekly");
        ev.recurrenceEndDate = QStringLiteral("2027-01-15");
        ev.location = QStringLiteral("Room A; Floor 2");
        ev.notes = QStringLiteral("Line 1\nLine 2");

        const QString ics = IcsService::serializeEvents({ev});
        QVERIFY(ics.contains(QStringLiteral("BEGIN:VCALENDAR")));
        QVERIFY(ics.contains(QStringLiteral("UNTIL=20270115T235959Z")));

        const IcsParseResult parsed = IcsService::parseIcsContent(ics);
        QVERIFY(parsed.ok);
        QCOMPARE(parsed.events.size(), 1);
        QCOMPARE(parsed.events.first().title, QStringLiteral("Release Freeze, Q4"));
        QCOMPARE(parsed.events.first().category, QStringLiteral("deadline"));
        QCOMPARE(parsed.events.first().recurrence, QStringLiteral("weekly"));
        QCOMPARE(parsed.events.first().recurrenceEndDate, QStringLiteral("2027-01-15"));
        QCOMPARE(parsed.events.first().location, QStringLiteral("Room A; Floor 2"));
        QCOMPARE(parsed.events.first().notes, QStringLiteral("Line 1\nLine 2"));

        QCOMPARE(IcsService::parseIcsContent(QString()).errorCode, QStringLiteral("EMPTY_FILE"));
        QCOMPARE(IcsService::parseIcsContent(QStringLiteral("NOT A CALENDAR")).errorCode, QStringLiteral("INVALID_HEADER"));
        QCOMPARE(IcsService::parseIcsContent(QStringLiteral("BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\n")).errorCode, QStringLiteral("NO_EVENTS"));
    }
};

QTEST_MAIN(TestCalendarLogic)
#include "tst_calendar_logic.moc"
