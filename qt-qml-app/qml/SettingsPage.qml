import QtQuick
import QtQuick.Controls
import QtQuick.Dialogs
import QtQuick.Layouts
import Rithu

Rectangle {
    id: root
    signal backRequested()
    property string activeTab: "appearance" // calendar, appearance, about
    property string transferMessage: ""
    property bool transferIsError: false

    readonly property var defaultViewIds: ["month", "week", "day", "agenda"]
    readonly property var defaultViewLabels: [qsTr("Month"), qsTr("Week"), qsTr("Day"), qsTr("Agenda")]

    radius: MaterialTheme.radiusDialog
    color: MaterialTheme.surfaceContainerLowest
    border.color: MaterialTheme.outlineVariant
    border.width: 1
    clip: true

    FileDialog {
        id: importIcsDialog
        title: qsTr("Import iCalendar (.ics)")
        fileMode: FileDialog.OpenFile
        nameFilters: [qsTr("iCalendar files (*.ics)"), qsTr("All files (*)")]
        onAccepted: {
            var res = calendarModel.importIcsFromUrl(selectedFile)
            root.transferIsError = !res.ok
            root.transferMessage = res.message || ""
        }
    }

    FileDialog {
        id: exportIcsDialog
        title: qsTr("Export iCalendar (.ics)")
        fileMode: FileDialog.SaveFile
        defaultSuffix: "ics"
        nameFilters: [qsTr("iCalendar files (*.ics)")]
        onAccepted: {
            var res = calendarModel.exportIcsToUrl(selectedFile)
            root.transferIsError = !res.ok
            root.transferMessage = res.message || ""
        }
    }

    Flickable {
        anchors.fill: parent
        contentWidth: width
        contentHeight: settingsCol.implicitHeight + 48
        clip: true
        boundsBehavior: Flickable.StopAtBounds
        ScrollBar.vertical: ScrollBar { policy: ScrollBar.AsNeeded }

        ColumnLayout {
            id: settingsCol
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.top: parent.top
            anchors.margins: 24
            spacing: 18

            // Header
            RowLayout {
                Layout.fillWidth: true
                spacing: 12

                ColumnLayout {
                    Layout.fillWidth: true
                    spacing: 2

                    Label {
                        text: qsTr("Calendar Settings")
                        font.pixelSize: 22
                        font.bold: true
                        color: MaterialTheme.onSurface
                    }

                    Label {
                        text: qsTr("Customize calendar preferences, theme, storage, and source details")
                        font.pixelSize: 13
                        color: MaterialTheme.onSurfaceVariant
                        wrapMode: Text.WordWrap
                        Layout.fillWidth: true
                    }
                }

                ToolButton {
                    onClicked: root.backRequested()
                    contentItem: VectorIcon {
                        iconName: "close"
                        color: MaterialTheme.onSurfaceVariant
                        implicitWidth: 18
                        implicitHeight: 18
                    }
                }
            }

            // 3-Tab Segmented Switcher
            Rectangle {
                Layout.fillWidth: true
                implicitHeight: 44
                radius: 22
                color: MaterialTheme.surfaceContainerLowest
                border.color: MaterialTheme.outlineVariant
                border.width: 1

                RowLayout {
                    anchors.fill: parent
                    anchors.margins: 3
                    spacing: 4

                    Repeater {
                        model: [
                            { id: "calendar", label: qsTr("Calendar") },
                            { id: "appearance", label: qsTr("Appearance") },
                            { id: "about", label: qsTr("About") }
                        ]
                        delegate: Rectangle {
                            required property var modelData
                            readonly property bool active: root.activeTab === modelData.id
                            Layout.fillWidth: true
                            Layout.fillHeight: true
                            radius: 19
                            color: active ? MaterialTheme.secondaryContainer : "transparent"

                            Label {
                                anchors.centerIn: parent
                                text: modelData.label
                                font.pixelSize: 13
                                font.weight: active ? Font.DemiBold : Font.Medium
                                color: active ? MaterialTheme.onSecondaryContainer : MaterialTheme.onSurfaceVariant
                            }

                            MouseArea {
                                anchors.fill: parent
                                cursorShape: Qt.PointingHandCursor
                                onClicked: root.activeTab = modelData.id
                            }
                        }
                    }
                }
            }

            // Appearance Tab
            ColumnLayout {
                visible: root.activeTab === "appearance"
                Layout.fillWidth: true
                spacing: 14

                Rectangle {
                    Layout.fillWidth: true
                    implicitHeight: sysRow.implicitHeight + 24
                    radius: MaterialTheme.radiusCard
                    color: MaterialTheme.surfaceContainerLow

                    RowLayout {
                        id: sysRow
                        anchors.fill: parent
                        anchors.margins: 12
                        spacing: 12

                        ColumnLayout {
                            Layout.fillWidth: true
                            spacing: 2
                            Label {
                                text: qsTr("Follow System Theme & Accent")
                                font.pixelSize: 14
                                font.weight: Font.DemiBold
                                color: MaterialTheme.onSurface
                            }
                            Label {
                                Layout.fillWidth: true
                                wrapMode: Text.WordWrap
                                font.pixelSize: 12
                                color: MaterialTheme.onSurfaceVariant
                                text: qsTr("Uses Debian (xdg-desktop-portal) or Android (Material You) theme & accent palette")
                            }
                        }

                        Switch {
                            checked: calendarModel.followSystemTheme
                            onToggled: calendarModel.followSystemTheme = checked
                        }
                    }
                }

                Label {
                    text: qsTr("Material 3 Color Seed")
                    font.pixelSize: 14
                    font.weight: Font.DemiBold
                    color: MaterialTheme.onSurface
                }

                GridLayout {
                    Layout.fillWidth: true
                    columns: 2
                    rowSpacing: 10
                    columnSpacing: 10

                    Repeater {
                        model: [
                            { id: "deep-teal", label: qsTr("Deep Teal"), swatch: "#006874" },
                            { id: "slate-indigo", label: qsTr("Slate Indigo"), swatch: "#4355b9" },
                            { id: "pine-sage", label: qsTr("Pine Sage"), swatch: "#2d6a4f" },
                            { id: "nordic-cobalt", label: qsTr("Nordic Cobalt"), swatch: "#1d5fa7" }
                        ]
                        delegate: Rectangle {
                            required property var modelData
                            readonly property bool selected: calendarModel.colorSeed === modelData.id
                            Layout.fillWidth: true
                            implicitHeight: 46
                            radius: MaterialTheme.radiusChip
                            color: selected ? MaterialTheme.secondaryContainer : MaterialTheme.surfaceContainerLow

                            RowLayout {
                                anchors.fill: parent
                                anchors.leftMargin: 14
                                anchors.rightMargin: 14
                                spacing: 10

                                Rectangle {
                                    width: 16
                                    height: 16
                                    radius: 8
                                    color: modelData.swatch
                                }

                                Label {
                                    Layout.fillWidth: true
                                    text: modelData.label
                                    font.pixelSize: 13
                                    font.weight: selected ? Font.DemiBold : Font.Medium
                                    color: selected ? MaterialTheme.onSecondaryContainer : MaterialTheme.onSurface
                                    elide: Text.ElideRight
                                }
                            }

                            MouseArea {
                                anchors.fill: parent
                                cursorShape: Qt.PointingHandCursor
                                onClicked: calendarModel.colorSeed = modelData.id
                            }
                        }
                    }
                }

                Rectangle {
                    Layout.fillWidth: true
                    implicitHeight: darkRow.implicitHeight + 24
                    radius: MaterialTheme.radiusCard
                    color: MaterialTheme.surfaceContainerLow

                    RowLayout {
                        id: darkRow
                        anchors.fill: parent
                        anchors.margins: 12
                        spacing: 12

                        ColumnLayout {
                            Layout.fillWidth: true
                            spacing: 2
                            Label {
                                text: qsTr("Dark Theme")
                                font.pixelSize: 14
                                font.weight: Font.DemiBold
                                color: MaterialTheme.onSurface
                            }
                            Label {
                                Layout.fillWidth: true
                                wrapMode: Text.WordWrap
                                font.pixelSize: 12
                                color: MaterialTheme.onSurfaceVariant
                                text: qsTr("Updates MaterialTheme.qml default appearance")
                            }
                        }

                        Switch {
                            checked: calendarModel.darkMode
                            onToggled: calendarModel.darkMode = checked
                        }
                    }
                }
            }

            // Calendar Preferences Tab
            ColumnLayout {
                visible: root.activeTab === "calendar"
                Layout.fillWidth: true
                spacing: 14

                Rectangle {
                    Layout.fillWidth: true
                    implicitHeight: prefsCol.implicitHeight + 28
                    radius: MaterialTheme.radiusCard
                    color: MaterialTheme.surfaceContainerLow

                    ColumnLayout {
                        id: prefsCol
                        anchors.fill: parent
                        anchors.margins: 14
                        spacing: 12

                        Label {
                            text: qsTr("Calendar Preferences")
                            font.pixelSize: 14
                            font.weight: Font.DemiBold
                            color: MaterialTheme.onSurface
                        }

                        RowLayout {
                            Layout.fillWidth: true
                            Label {
                                Layout.fillWidth: true
                                text: qsTr("Week Starts On")
                                font.pixelSize: 13
                                color: MaterialTheme.onSurface
                            }
                            ComboBox {
                                implicitWidth: 160
                                model: [qsTr("Monday"), qsTr("Sunday")]
                                currentIndex: calendarModel.weekStartsOn === 1 ? 0 : 1
                                onActivated: (idx) => calendarModel.weekStartsOn = (idx === 0 ? 1 : 0)
                            }
                        }

                        RowLayout {
                            Layout.fillWidth: true
                            Label {
                                Layout.fillWidth: true
                                text: qsTr("Time Format")
                                font.pixelSize: 13
                                color: MaterialTheme.onSurface
                            }
                            ComboBox {
                                implicitWidth: 160
                                model: [qsTr("12-hour (AM/PM)"), qsTr("24-hour (14:00)")]
                                currentIndex: calendarModel.use24Hour ? 1 : 0
                                onActivated: (idx) => calendarModel.use24Hour = (idx === 1)
                            }
                        }

                        RowLayout {
                            Layout.fillWidth: true
                            Label {
                                Layout.fillWidth: true
                                text: qsTr("Default View")
                                font.pixelSize: 13
                                color: MaterialTheme.onSurface
                            }
                            ComboBox {
                                implicitWidth: 160
                                model: root.defaultViewLabels
                                currentIndex: Math.max(0, root.defaultViewIds.indexOf(calendarModel.defaultView))
                                onActivated: (idx) => calendarModel.defaultView = root.defaultViewIds[idx]
                            }
                        }
                    }
                }

                Rectangle {
                    Layout.fillWidth: true
                    implicitHeight: backupCol.implicitHeight + 28
                    radius: MaterialTheme.radiusCard
                    color: MaterialTheme.surfaceContainerLow

                    ColumnLayout {
                        id: backupCol
                        anchors.fill: parent
                        anchors.margins: 14
                        spacing: 10

                        Label {
                            text: qsTr("Local Calendar Backup (.ics)")
                            font.pixelSize: 14
                            font.weight: Font.DemiBold
                            color: MaterialTheme.onSurface
                        }

                        Label {
                            Layout.fillWidth: true
                            wrapMode: Text.WordWrap
                            font.pixelSize: 12
                            color: MaterialTheme.onSurfaceVariant
                            text: qsTr("Import or export RFC 5545 iCalendar files directly on your device.")
                        }

                        Flow {
                            Layout.fillWidth: true
                            spacing: 10

                            Rectangle {
                                height: 38
                                width: exportRow.implicitWidth + 24
                                radius: MaterialTheme.radiusChip
                                color: MaterialTheme.secondaryContainer

                                RowLayout {
                                    id: exportRow
                                    anchors.centerIn: parent
                                    spacing: 6
                                    VectorIcon {
                                        iconName: "download"
                                        color: MaterialTheme.onSecondaryContainer
                                        implicitWidth: 15
                                        implicitHeight: 15
                                    }
                                    Label {
                                        text: qsTr("Export All (.ics)")
                                        font.pixelSize: 13
                                        font.weight: Font.Medium
                                        color: MaterialTheme.onSecondaryContainer
                                    }
                                }

                                MouseArea {
                                    anchors.fill: parent
                                    cursorShape: Qt.PointingHandCursor
                                    onClicked: exportIcsDialog.open()
                                }
                            }

                            Rectangle {
                                height: 38
                                width: importRow.implicitWidth + 24
                                radius: MaterialTheme.radiusChip
                                color: MaterialTheme.surfaceContainerLowest
                                border.color: MaterialTheme.outlineVariant
                                border.width: 1

                                RowLayout {
                                    id: importRow
                                    anchors.centerIn: parent
                                    spacing: 6
                                    VectorIcon {
                                        iconName: "upload"
                                        color: MaterialTheme.onSurface
                                        implicitWidth: 15
                                        implicitHeight: 15
                                    }
                                    Label {
                                        text: qsTr("Import .ics")
                                        font.pixelSize: 13
                                        font.weight: Font.Medium
                                        color: MaterialTheme.onSurface
                                    }
                                }

                                MouseArea {
                                    anchors.fill: parent
                                    cursorShape: Qt.PointingHandCursor
                                    onClicked: importIcsDialog.open()
                                }
                            }
                        }

                        Rectangle {
                            visible: root.transferMessage.length > 0
                            Layout.fillWidth: true
                            implicitHeight: statusMsg.implicitHeight + 16
                            radius: MaterialTheme.radiusChip
                            color: root.transferIsError ? MaterialTheme.errorContainer : MaterialTheme.primaryContainer

                            Label {
                                id: statusMsg
                                anchors.fill: parent
                                anchors.margins: 8
                                text: root.transferMessage
                                font.pixelSize: 12
                                font.weight: Font.Medium
                                color: root.transferIsError ? MaterialTheme.onErrorContainer : MaterialTheme.onPrimaryContainer
                                wrapMode: Text.WordWrap
                            }
                        }
                    }
                }
            }

            // About Tab
            ColumnLayout {
                visible: root.activeTab === "about"
                Layout.fillWidth: true
                spacing: 12

                Rectangle {
                    Layout.fillWidth: true
                    implicitHeight: brandCol.implicitHeight + 24
                    radius: MaterialTheme.radiusCard
                    color: MaterialTheme.surfaceContainerLow

                    ColumnLayout {
                        id: brandCol
                        anchors.fill: parent
                        anchors.margins: 12
                        spacing: 3

                        Label {
                            text: qsTr("Rithu Calendar")
                            font.pixelSize: 17
                            font.bold: true
                            color: MaterialTheme.onSurface
                        }

                        Label {
                            text: qsTr("Version 1.0.0 · Local-first Material 3 calendar")
                            font.pixelSize: 12
                            color: MaterialTheme.onSurfaceVariant
                        }
                    }
                }

                Rectangle {
                    Layout.fillWidth: true
                    implicitHeight: targetsCol.implicitHeight + 24
                    radius: MaterialTheme.radiusCard
                    color: MaterialTheme.surfaceContainerLow

                    ColumnLayout {
                        id: targetsCol
                        anchors.fill: parent
                        anchors.margins: 12
                        spacing: 6

                        Label {
                            text: qsTr("Cross-Platform Targets")
                            font.pixelSize: 13
                            font.weight: Font.DemiBold
                            color: MaterialTheme.onSurface
                        }

                        Label {
                            Layout.fillWidth: true
                            wrapMode: Text.WordWrap
                            font.pixelSize: 12
                            color: MaterialTheme.onSurfaceVariant
                            text: qsTr("Web (GitHub Pages): React, TypeScript, Vite, and Tailwind CSS with shared Material 3 color seeds.")
                        }

                        Label {
                            Layout.fillWidth: true
                            wrapMode: Text.WordWrap
                            font.pixelSize: 12
                            color: MaterialTheme.onSurfaceVariant
                            text: qsTr("Debian Linux (.deb): Qt 6 QML and C++20 packaged for amd64 and arm64 with Debian t64 compatibility.")
                        }

                        Label {
                            Layout.fillWidth: true
                            wrapMode: Text.WordWrap
                            font.pixelSize: 12
                            color: MaterialTheme.onSurfaceVariant
                            text: qsTr("Android (.apk): Native Qt 6 QML and C++20 compiled for arm64-v8a and armeabi-v7a with 16 KB page alignment.")
                        }
                    }
                }

                Rectangle {
                    Layout.fillWidth: true
                    implicitHeight: privacyCol.implicitHeight + 24
                    radius: MaterialTheme.radiusCard
                    color: MaterialTheme.surfaceContainerLow

                    ColumnLayout {
                        id: privacyCol
                        anchors.fill: parent
                        anchors.margins: 12
                        spacing: 4

                        Label {
                            text: qsTr("Privacy & License")
                            font.pixelSize: 13
                            font.weight: Font.DemiBold
                            color: MaterialTheme.onSurface
                        }

                        Label {
                            Layout.fillWidth: true
                            wrapMode: Text.WordWrap
                            font.pixelSize: 12
                            color: MaterialTheme.onSurfaceVariant
                            text: qsTr("All events stay on your device with zero cloud upload. Released under the MIT License (org.example.rithu).")
                        }
                    }
                }

                Button {
                    text: qsTr("Back to Calendar")
                    highlighted: true
                    onClicked: root.backRequested()
                }
            }
        }
    }
}
