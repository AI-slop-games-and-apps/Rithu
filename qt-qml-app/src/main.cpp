#include <QGuiApplication>
#include <QQmlApplicationEngine>
#include <QQmlContext>
#include <QQuickStyle>

#include "logic/CalendarModel.h"

int main(int argc, char *argv[]) {
    QQuickStyle::setStyle(QStringLiteral("Material"));

    QGuiApplication app(argc, argv);
    app.setOrganizationName(QStringLiteral("Rithu"));
    app.setOrganizationDomain(QStringLiteral("org.example.rithu"));
    app.setApplicationName(QStringLiteral("Rithu"));
    app.setApplicationVersion(QStringLiteral("1.0.0"));

    CalendarModel calendarModel;

    QQmlApplicationEngine engine;
    engine.rootContext()->setContextProperty(QStringLiteral("calendarModel"), &calendarModel);

    QObject::connect(
        &engine,
        &QQmlApplicationEngine::objectCreationFailed,
        &app,
        []() { QCoreApplication::exit(-1); },
        Qt::QueuedConnection
    );

    engine.loadFromModule(QStringLiteral("Rithu"), QStringLiteral("Main"));
    return app.exec();
}
