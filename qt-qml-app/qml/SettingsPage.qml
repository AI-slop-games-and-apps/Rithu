import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import Rithu

Rectangle {
    id: root
    signal backRequested()
    property string activeTab: "appearance" // calendar, appearance, about
    property string exportStatus: ""

    radius: MaterialTheme.radiusDialog
    color: MaterialTheme.surfaceContainerLowest
    border.color: MaterialTheme.outlineVariant
    border.width: 1

    ColumnLayout {
        anchors.fill: parent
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
                    iconName: "back"
                    color: MaterialTheme.onSurfaceVariant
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

        // Appearance Tab (Follow System + 2x2 Material 3 Color Seeds + Dark Theme)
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

            Switch {
                text: qsTr("24-Hour Time Format")
                checked: calendarModel.use24Hour
                onToggled: calendarModel.use24Hour = checked
            }

            Switch {
                text: qsTr("Start Week on Monday")
                checked: calendarModel.weekStartsOn === 1
                onToggled: calendarModel.weekStartsOn = checked ? 1 : 0
            }

            Button {
                text: qsTr("Export Calendar (.ics)")
                onClicked: root.exportStatus = calendarModel.exportIcsToDocuments()
            }

            Label {
                visible: root.exportStatus.length > 0
                text: root.exportStatus
                font.pixelSize: 12
                color: MaterialTheme.primary
                wrapMode: Text.WordWrap
                Layout.fillWidth: true
            }
        }

        // About Tab
        ColumnLayout {
            visible: root.activeTab === "about"
            Layout.fillWidth: true
            spacing: 10

            Label {
                text: qsTr("Rithu Calendar 1.0.0")
                font.pixelSize: 16
                font.bold: true
                color: MaterialTheme.onSurface
            }

            Label {
                Layout.fillWidth: true
                wrapMode: Text.WordWrap
                color: MaterialTheme.onSurfaceVariant
                text: qsTr("Local-first Material 3 calendar shipping across Web (GitHub Pages), Debian Linux (.deb for amd64 & arm64), and Android (.apk for arm64-v8a & armeabi-v7a). Package ID: org.example.rithu. MIT License.")
            }
        }

        Item { Layout.fillHeight: true }
    }
}
