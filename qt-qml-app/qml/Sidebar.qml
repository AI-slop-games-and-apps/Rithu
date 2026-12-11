import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import Rithu

Rectangle {
    id: root
    property bool inSettings: false
    signal selectOccurrence(var item)
    signal openSettings()

    implicitWidth: 268
    color: MaterialTheme.surfaceContainerLow

    // Right border
    Rectangle {
        anchors.top: parent.top
        anchors.bottom: parent.bottom
        anchors.right: parent.right
        width: 1
        color: MaterialTheme.outlineVariant
    }

    ColumnLayout {
        anchors.fill: parent
        spacing: 0

        Flickable {
            Layout.fillWidth: true
            Layout.fillHeight: true
            contentWidth: width
            contentHeight: sidebarCol.implicitHeight + 32
            clip: true
            boundsBehavior: Flickable.StopAtBounds
            ScrollBar.vertical: ScrollBar { policy: ScrollBar.AsNeeded }

            ColumnLayout {
                id: sidebarCol
                anchors.left: parent.left
                anchors.right: parent.right
                anchors.top: parent.top
                anchors.margins: 16
                spacing: 18

                // Mini Month Calendar
                ColumnLayout {
                    Layout.fillWidth: true
                    spacing: 8

                    RowLayout {
                        Layout.fillWidth: true

                        Label {
                            text: calendarModel.miniMonthTitle
                            font.pixelSize: 13
                            font.weight: Font.DemiBold
                            color: MaterialTheme.onSurface
                            Layout.fillWidth: true
                            elide: Text.ElideRight
                        }

                        ToolButton {
                            implicitWidth: 28
                            implicitHeight: 28
                            padding: 4
                            onClicked: calendarModel.previousMiniMonth()
                            contentItem: VectorIcon {
                                iconName: "chevron-left"
                                color: MaterialTheme.onSurfaceVariant
                                implicitWidth: 15
                                implicitHeight: 15
                            }
                        }

                        ToolButton {
                            implicitWidth: 28
                            implicitHeight: 28
                            padding: 4
                            onClicked: calendarModel.nextMiniMonth()
                            contentItem: VectorIcon {
                                iconName: "chevron-right"
                                color: MaterialTheme.onSurfaceVariant
                                implicitWidth: 15
                                implicitHeight: 15
                            }
                        }
                    }

                    // Narrow Weekday Labels
                    GridLayout {
                        Layout.fillWidth: true
                        columns: 7
                        rowSpacing: 2
                        columnSpacing: 2

                        Repeater {
                            model: calendarModel.weekStartsOn === 1
                                ? ["M", "T", "W", "T", "F", "S", "S"]
                                : ["S", "M", "T", "W", "T", "F", "S"]
                            delegate: Label {
                                required property string modelData
                                Layout.fillWidth: true
                                horizontalAlignment: Text.AlignHCenter
                                text: modelData
                                font.pixelSize: 11
                                font.weight: Font.Medium
                                color: MaterialTheme.onSurfaceVariant
                            }
                        }

                        Repeater {
                            model: calendarModel.miniMonthCells
                            delegate: Item {
                                required property var modelData
                                Layout.fillWidth: true
                                implicitHeight: 30

                                Rectangle {
                                    anchors.centerIn: parent
                                    width: 28
                                    height: 28
                                    radius: 14
                                    color: modelData.isSelected
                                        ? MaterialTheme.primary
                                        : (modelData.isToday ? MaterialTheme.primaryContainer : "transparent")

                                    Label {
                                        anchors.centerIn: parent
                                        text: modelData.dayNumber
                                        font.pixelSize: 11
                                        font.weight: Font.Medium
                                        color: modelData.isSelected
                                            ? MaterialTheme.onPrimary
                                            : (modelData.isToday
                                                ? MaterialTheme.onPrimaryContainer
                                                : (modelData.inCurrentMonth ? MaterialTheme.onSurface : MaterialTheme.outline))
                                    }

                                    Rectangle {
                                        visible: modelData.hasEvents && !modelData.isSelected
                                        anchors.horizontalCenter: parent.horizontalCenter
                                        anchors.bottom: parent.bottom
                                        anchors.bottomMargin: 2
                                        width: 4
                                        height: 4
                                        radius: 2
                                        color: MaterialTheme.primary
                                    }
                                }

                                MouseArea {
                                    anchors.fill: parent
                                    cursorShape: Qt.PointingHandCursor
                                    onClicked: calendarModel.selectedDate = modelData.isoDate
                                }
                            }
                        }
                    }
                }

                Rectangle {
                    Layout.fillWidth: true
                    height: 1
                    color: MaterialTheme.outlineVariant
                }

                // Calendar Categories Filter
                ColumnLayout {
                    Layout.fillWidth: true
                    spacing: 6

                    Label {
                        text: qsTr("Calendars")
                        font.pixelSize: 12
                        font.weight: Font.DemiBold
                        color: MaterialTheme.onSurfaceVariant
                    }

                    Repeater {
                        model: [
                            { id: "work", label: qsTr("Work") },
                            { id: "personal", label: qsTr("Personal") },
                            { id: "focus", label: qsTr("Focus") },
                            { id: "deadline", label: qsTr("Deadlines") }
                        ]
                        delegate: Rectangle {
                            required property var modelData
                            readonly property bool visibleCategory: calendarModel.hiddenCategories.indexOf(modelData.id) === -1
                            Layout.fillWidth: true
                            implicitHeight: 34
                            radius: 8
                            color: "transparent"

                            RowLayout {
                                anchors.fill: parent
                                anchors.leftMargin: 4
                                anchors.rightMargin: 4
                                spacing: 10

                                Rectangle {
                                    width: 18
                                    height: 18
                                    radius: 5
                                    color: visibleCategory ? MaterialTheme.primary : "transparent"
                                    border.width: visibleCategory ? 0 : 1.5
                                    border.color: MaterialTheme.outline

                                    VectorIcon {
                                        visible: visibleCategory
                                        anchors.centerIn: parent
                                        iconName: "check"
                                        color: MaterialTheme.onPrimary
                                        implicitWidth: 12
                                        implicitHeight: 12
                                    }
                                }

                                Label {
                                    Layout.fillWidth: true
                                    text: modelData.label
                                    font.pixelSize: 13
                                    font.weight: Font.Medium
                                    color: MaterialTheme.onSurface
                                }

                                Rectangle {
                                    width: 10
                                    height: 10
                                    radius: 3
                                    color: MaterialTheme.categoryAccent(modelData.id)
                                }
                            }

                            MouseArea {
                                anchors.fill: parent
                                cursorShape: Qt.PointingHandCursor
                                onClicked: calendarModel.toggleCategoryVisibility(modelData.id)
                            }
                        }
                    }
                }

                Rectangle {
                    Layout.fillWidth: true
                    height: 1
                    color: MaterialTheme.outlineVariant
                }

                // Selected Day Schedule
                ColumnLayout {
                    Layout.fillWidth: true
                    spacing: 8

                    RowLayout {
                        Layout.fillWidth: true
                        Label {
                            text: qsTr("Day Schedule")
                            font.pixelSize: 12
                            font.weight: Font.DemiBold
                            color: MaterialTheme.onSurfaceVariant
                            Layout.fillWidth: true
                        }
                        Label {
                            text: calendarModel.selectedDate
                            font.pixelSize: 11
                            color: MaterialTheme.onSurfaceVariant
                        }
                    }

                    Label {
                        visible: calendarModel.selectedDayEvents.length === 0
                        Layout.fillWidth: true
                        wrapMode: Text.WordWrap
                        text: qsTr("No events scheduled for this day.")
                        font.pixelSize: 12
                        color: MaterialTheme.onSurfaceVariant
                    }

                    Repeater {
                        model: calendarModel.selectedDayEvents
                        delegate: Rectangle {
                            required property var modelData
                            Layout.fillWidth: true
                            implicitHeight: dayItemCol.implicitHeight + 16
                            radius: MaterialTheme.radiusChip
                            color: MaterialTheme.surfaceContainerLowest
                            border.color: MaterialTheme.outlineVariant
                            border.width: 1

                            ColumnLayout {
                                id: dayItemCol
                                anchors.fill: parent
                                anchors.margins: 8
                                spacing: 2

                                Label {
                                    Layout.fillWidth: true
                                    text: modelData.title
                                    font.pixelSize: 13
                                    font.weight: Font.Medium
                                    color: MaterialTheme.onSurface
                                    elide: Text.ElideRight
                                }

                                Label {
                                    Layout.fillWidth: true
                                    text: modelData.timeLabel
                                    font.pixelSize: 11
                                    color: MaterialTheme.onSurfaceVariant
                                    elide: Text.ElideRight
                                }
                            }

                            MouseArea {
                                anchors.fill: parent
                                cursorShape: Qt.PointingHandCursor
                                onClicked: root.selectOccurrence(modelData)
                            }
                        }
                    }
                }
            }
        }

        // Pinned Footer Settings Button
        Rectangle {
            Layout.fillWidth: true
            height: 1
            color: MaterialTheme.outlineVariant
        }

        Item {
            Layout.fillWidth: true
            implicitHeight: 56

            Rectangle {
                anchors.fill: parent
                anchors.margins: 8
                radius: MaterialTheme.radiusChip
                color: root.inSettings ? MaterialTheme.secondaryContainer : "transparent"

                RowLayout {
                    anchors.fill: parent
                    anchors.leftMargin: 12
                    anchors.rightMargin: 12
                    spacing: 10

                    VectorIcon {
                        iconName: "settings"
                        color: root.inSettings ? MaterialTheme.onSecondaryContainer : MaterialTheme.onSurfaceVariant
                        implicitWidth: 16
                        implicitHeight: 16
                    }

                    Label {
                        Layout.fillWidth: true
                        text: qsTr("Settings")
                        font.pixelSize: 13
                        font.weight: Font.Medium
                        color: root.inSettings ? MaterialTheme.onSecondaryContainer : MaterialTheme.onSurfaceVariant
                    }
                }

                MouseArea {
                    anchors.fill: parent
                    cursorShape: Qt.PointingHandCursor
                    onClicked: root.openSettings()
                }
            }
        }
    }
}
