import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import Rithu

ColumnLayout {
    id: root
    signal selectOccurrence(var item)
    signal createAtSlot(string isoDate, string startTime, string endTime)
    spacing: 12

    readonly property int startHour: 6
    readonly property int endHour: 22
    readonly property int hourHeight: 60
    readonly property int gutterWidth: 68
    readonly property int totalHours: endHour - startHour + 1

    // Period Toolbar
    RowLayout {
        Layout.fillWidth: true
        spacing: 8

        Button {
            text: qsTr("Today")
            flat: true
            onClicked: calendarModel.goToToday()
        }

        ToolButton {
            onClicked: calendarModel.previousDay()
            contentItem: VectorIcon {
                iconName: "chevron-left"
                color: MaterialTheme.onSurfaceVariant
            }
        }

        ToolButton {
            onClicked: calendarModel.nextDay()
            contentItem: VectorIcon {
                iconName: "chevron-right"
                color: MaterialTheme.onSurfaceVariant
            }
        }

        Label {
            text: calendarModel.selectedDateFullLabel
            font.pixelSize: 18
            font.bold: true
            color: MaterialTheme.onSurface
            Layout.fillWidth: true
            elide: Text.ElideRight
        }
    }

    // Day Timeline Card
    Rectangle {
        Layout.fillWidth: true
        Layout.fillHeight: true
        radius: MaterialTheme.radiusCard
        color: MaterialTheme.surfaceContainerLowest
        border.color: MaterialTheme.outlineVariant
        border.width: 1
        clip: true

        ColumnLayout {
            anchors.fill: parent
            spacing: 0

            // Day Header Summary
            Rectangle {
                Layout.fillWidth: true
                implicitHeight: headerRow.implicitHeight + 24
                color: MaterialTheme.surfaceContainerLow

                RowLayout {
                    id: headerRow
                    anchors.fill: parent
                    anchors.margins: 12
                    spacing: 12

                    ColumnLayout {
                        Layout.fillWidth: true
                        spacing: 2

                        Label {
                            text: calendarModel.selectedDateFullLabel
                            font.pixelSize: 15
                            font.weight: Font.DemiBold
                            color: MaterialTheme.onSurface
                            elide: Text.ElideRight
                            Layout.fillWidth: true
                        }

                        Label {
                            readonly property int count: calendarModel.selectedDayEvents.length
                            text: count === 0
                                ? qsTr("Open day — tap any hour slot to schedule an event")
                                : (count === 1 ? qsTr("1 scheduled event") : qsTr("%1 scheduled events").arg(count))
                            font.pixelSize: 12
                            color: MaterialTheme.onSurfaceVariant
                            elide: Text.ElideRight
                            Layout.fillWidth: true
                        }
                    }

                    Rectangle {
                        implicitHeight: 34
                        implicitWidth: addDayRow.implicitWidth + 20
                        radius: MaterialTheme.radiusChip
                        color: MaterialTheme.secondaryContainer

                        RowLayout {
                            id: addDayRow
                            anchors.centerIn: parent
                            spacing: 6
                            VectorIcon {
                                iconName: "plus"
                                color: MaterialTheme.onSecondaryContainer
                                implicitWidth: 14
                                implicitHeight: 14
                            }
                            Label {
                                text: qsTr("Add to Day")
                                font.pixelSize: 12
                                font.weight: Font.Medium
                                color: MaterialTheme.onSecondaryContainer
                            }
                        }

                        MouseArea {
                            anchors.fill: parent
                            cursorShape: Qt.PointingHandCursor
                            onClicked: root.createAtSlot(calendarModel.selectedDate, "09:00", "10:00")
                        }
                    }
                }

                Rectangle {
                    anchors.left: parent.left
                    anchors.right: parent.right
                    anchors.bottom: parent.bottom
                    height: 1
                    color: MaterialTheme.outlineVariant
                }
            }

            // All-Day Strip (shown when day has all-day events)
            Rectangle {
                visible: calendarModel.dayAllDayEvents.length > 0
                Layout.fillWidth: true
                implicitHeight: allDayFlow.implicitHeight + 18
                color: MaterialTheme.surface

                Flow {
                    id: allDayFlow
                    anchors.fill: parent
                    anchors.margins: 9
                    spacing: 8

                    Label {
                        height: 26
                        verticalAlignment: Text.AlignVCenter
                        text: qsTr("All day:")
                        font.pixelSize: 12
                        font.weight: Font.Medium
                        color: MaterialTheme.onSurfaceVariant
                    }

                    Repeater {
                        model: calendarModel.dayAllDayEvents
                        delegate: Rectangle {
                            required property var modelData
                            height: 26
                            width: chipLabel.implicitWidth + 18
                            radius: 8
                            color: MaterialTheme.categoryBg(modelData.category)

                            Label {
                                id: chipLabel
                                anchors.centerIn: parent
                                text: modelData.title
                                font.pixelSize: 12
                                font.weight: Font.Medium
                                color: MaterialTheme.categoryFg(modelData.category)
                            }

                            MouseArea {
                                anchors.fill: parent
                                cursorShape: Qt.PointingHandCursor
                                onClicked: root.selectOccurrence(modelData)
                            }
                        }
                    }
                }

                Rectangle {
                    anchors.left: parent.left
                    anchors.right: parent.right
                    anchors.bottom: parent.bottom
                    height: 1
                    color: MaterialTheme.outlineVariant
                }
            }

            // Hourly Timeline
            Flickable {
                id: dayFlick
                Layout.fillWidth: true
                Layout.fillHeight: true
                contentWidth: width
                contentHeight: root.totalHours * root.hourHeight
                clip: true
                boundsBehavior: Flickable.StopAtBounds
                ScrollBar.vertical: ScrollBar { policy: ScrollBar.AsNeeded }

                Row {
                    width: dayFlick.width
                    height: root.totalHours * root.hourHeight

                    // Time Gutter
                    Column {
                        width: root.gutterWidth
                        height: parent.height

                        Repeater {
                            model: calendarModel.timelineHours
                            delegate: Item {
                                required property var modelData
                                width: root.gutterWidth
                                height: root.hourHeight

                                Label {
                                    anchors.right: parent.right
                                    anchors.rightMargin: 10
                                    anchors.top: parent.top
                                    anchors.topMargin: 4
                                    text: modelData.label
                                    font.pixelSize: 11
                                    color: MaterialTheme.onSurfaceVariant
                                }
                            }
                        }
                    }

                    // Single Day Column
                    Item {
                        id: dayTrack
                        width: dayFlick.width - root.gutterWidth
                        height: root.totalHours * root.hourHeight

                        Rectangle {
                            anchors.left: parent.left
                            anchors.top: parent.top
                            anchors.bottom: parent.bottom
                            width: 1
                            color: MaterialTheme.outlineVariant
                        }

                        // Clickable Hour Slots
                        Column {
                            anchors.fill: parent

                            Repeater {
                                model: calendarModel.timelineHours
                                delegate: Item {
                                    required property var modelData
                                    width: dayTrack.width
                                    height: root.hourHeight

                                    Rectangle {
                                        anchors.left: parent.left
                                        anchors.right: parent.right
                                        anchors.bottom: parent.bottom
                                        height: 1
                                        color: MaterialTheme.outlineVariant
                                        opacity: 0.65
                                    }

                                    MouseArea {
                                        anchors.fill: parent
                                        cursorShape: Qt.PointingHandCursor
                                        onClicked: root.createAtSlot(
                                            calendarModel.selectedDate,
                                            modelData.startTime,
                                            modelData.endTime
                                        )
                                    }
                                }
                            }
                        }

                        // Positioned Timed Events
                        Repeater {
                            model: calendarModel.dayTimedEvents
                            delegate: Rectangle {
                                required property var modelData
                                readonly property int clampedStart: Math.max(root.startHour * 60, modelData.startMinutes)
                                readonly property int clampedEnd: Math.min((root.endHour + 1) * 60, modelData.endMinutes)
                                readonly property real colWidth: (dayTrack.width - 12) / Math.max(1, modelData.totalColumns)

                                visible: clampedEnd > clampedStart
                                x: 6 + modelData.column * colWidth
                                y: ((clampedStart - root.startHour * 60) / 60.0) * root.hourHeight + 2
                                width: Math.max(48, colWidth - 6)
                                height: Math.max(38, ((clampedEnd - clampedStart) / 60.0) * root.hourHeight - 4)
                                radius: 10
                                color: MaterialTheme.categoryBg(modelData.category)
                                clip: true

                                Column {
                                    anchors.fill: parent
                                    anchors.margins: 8
                                    spacing: 2

                                    Label {
                                        width: parent.width
                                        text: modelData.title
                                        font.pixelSize: 13
                                        font.weight: Font.DemiBold
                                        color: MaterialTheme.categoryFg(modelData.category)
                                        elide: Text.ElideRight
                                    }

                                    Label {
                                        width: parent.width
                                        text: modelData.timeLabel + (modelData.location.length > 0 ? (" · " + modelData.location) : "")
                                        font.pixelSize: 11
                                        color: MaterialTheme.categoryFg(modelData.category)
                                        opacity: 0.9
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
        }
    }
}
