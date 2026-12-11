cmake_minimum_required(VERSION 3.21)
project(rithu VERSION 1.0.0 LANGUAGES C CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_AUTOMOC ON)
set(CMAKE_POSITION_INDEPENDENT_CODE ON)

find_package(Qt6 6.5 REQUIRED COMPONENTS
    Core
    Gui
    Quick
    QuickControls2
    Network
)

qt_standard_project_setup(REQUIRES 6.5)

qt_add_executable(rithu
    src/main.cpp
    src/logic/CalendarMath.h
    src/logic/CalendarMath.cpp
    src/logic/CalendarModel.h
    src/logic/CalendarModel.cpp
    src/services/CalendarStorageService.h
    src/services/CalendarStorageService.cpp
    src/services/IcsService.h
    src/services/IcsService.cpp
)

target_include_directories(rithu PRIVATE
    src/logic
    src/services
)

set_source_files_properties(qml/MaterialTheme.qml PROPERTIES
    QT_QML_SINGLETON_TYPE TRUE
)

qt_add_qml_module(rithu
    URI Rithu
    VERSION 1.0
    QML_FILES
        qml/Main.qml
        qml/MaterialTheme.qml
        qml/VectorIcon.qml
        qml/Sidebar.qml
        qml/MonthView.qml
        qml/WeekView.qml
        qml/DayView.qml
        qml/AgendaView.qml
        qml/EventDetailDrawer.qml
        qml/EventDialog.qml
        qml/SettingsPage.qml
    RESOURCES
        qtquickcontrols2.conf
)

target_link_libraries(rithu PRIVATE
    Qt6::Core
    Qt6::Gui
    Qt6::Quick
    Qt6::QuickControls2
    Qt6::Network
)

if(ANDROID)
    set_target_properties(rithu PROPERTIES
        QT_ANDROID_PACKAGE_SOURCE_DIR "${CMAKE_CURRENT_SOURCE_DIR}/android"
        QT_ANDROID_PACKAGE_NAME "org.example.rithu"
        QT_ANDROID_VERSION_NAME "${PROJECT_VERSION}"
        QT_ANDROID_VERSION_CODE 1
        QT_ANDROID_MIN_SDK_VERSION 26
        QT_ANDROID_TARGET_SDK_VERSION 35
    )
elseif(UNIX AND NOT APPLE)
    include(GNUInstallDirs)
    install(TARGETS rithu
        RUNTIME DESTINATION ${CMAKE_INSTALL_BINDIR}
    )
    install(FILES packaging/org.example.rithu.desktop
        DESTINATION ${CMAKE_INSTALL_DATADIR}/applications
    )
    install(FILES packaging/rithu.svg
        DESTINATION ${CMAKE_INSTALL_DATADIR}/icons/hicolor/scalable/apps
    )
endif()

if(NOT ANDROID)
    find_package(Qt6 REQUIRED COMPONENTS Test)
    enable_testing()
    qt_add_executable(tst_calendar_logic
        tests/tst_calendar_logic.cpp
        src/logic/CalendarMath.cpp
        src/services/IcsService.cpp
    )
    target_include_directories(tst_calendar_logic PRIVATE src/logic src/services)
    target_link_libraries(tst_calendar_logic PRIVATE Qt6::Core Qt6::Test)
    add_test(NAME tst_calendar_logic COMMAND tst_calendar_logic)
endif()
