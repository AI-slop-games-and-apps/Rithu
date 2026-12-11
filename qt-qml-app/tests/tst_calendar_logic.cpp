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
    }

    void weeklyRecurrenceExpandsCorrectly() {
        CalendarEvent ev;
        ev.id = QStringLiteral("t1");
        ev.title = QStringLiteral("Weekly Sync");
        ev.date = QStringLiteral("2026-12-01");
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
    }

    void draftValidationRejectsEmptyTitleAndInvertedTime() {
        QVERIFY(!CalendarMath::validateDraft(QString(), QStringLiteral("2026-12-11"), false, QStringLiteral("09:00"), QStringLiteral("10:00")).isEmpty());
        QVERIFY(!CalendarMath::validateDraft(QStringLiteral("Sync"), QStringLiteral("2026-12-11"), false, QStringLiteral("14:00"), QStringLiteral("13:00")).isEmpty());
        QVERIFY(CalendarMath::validateDraft(QStringLiteral("Sync"), QStringLiteral("2026-12-11"), false, QStringLiteral("09:00"), QStringLiteral("10:00")).isEmpty());
    }

    void icsSerializationContainsCalendarEnvelope() {
        CalendarEvent ev;
        ev.id = QStringLiteral("ics-1");
        ev.title = QStringLiteral("Release Freeze");
        ev.date = QStringLiteral("2026-12-15");
        ev.allDay = true;
        const QString ics = IcsService::serializeEvents({ev});
        QVERIFY(ics.contains(QStringLiteral("BEGIN:VCALENDAR")));
        QVERIFY(ics.contains(QStringLiteral("SUMMARY:Release Freeze")));
        QVERIFY(ics.contains(QStringLiteral("END:VCALENDAR")));
    }
};

QTEST_MAIN(TestCalendarLogic)
#include "tst_calendar_logic.moc"
