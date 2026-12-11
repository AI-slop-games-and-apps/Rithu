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
    readonly property int hourHeight: 56
    readonly property int gutterWidth: 60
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
            onClicked: calendarModel.previousWeek()
            contentItem: VectorIcon {
                iconName: "chevron-left"
                color: MaterialTheme.onSurfaceVariant
            }
        }

        ToolButton {
            onClicked: calendarModel.nextWeek()
            contentItem: VectorIcon {
                iconName: "chevron-right"
                color: MaterialTheme.onSurfaceVariant
            }
        }

        Label {
            text: calendarModel.weekTitle
            font.pixelSize: 18
            font.bold: true
            color: MaterialTheme.onSurface
            Layout.fillWidth: true
            elide: Text.ElideRight
        }
    }

    // Week Timeline Card
    Rectangle {
        Layout.fillWidth: true
        Layout.fillHeight: true
        radius: MaterialTheme.radiusCard
        color: MaterialTheme.surfaceContainerLowest
        border.color: MaterialTheme.outlineVariant
        border.width: 1
        clip: true

        Flickable {
            id: horizontalFlick
            anchors.fill: parent
            contentWidth: Math.max(width, 680)
            contentHeight: height
            clip: true
            flickableDirection: Flickable.HorizontalFlick

            ColumnLayout {
                width: horizontalFlick.contentWidth
                height: horizontalFlick.height
                spacing: 0

                // Sticky Day Column Headers
                Rectangle {
                    Layout.fillWidth: true
                    implicitHeight: 62
                    color: MaterialTheme.surfaceContainerLow

                    Row {
                        anchors.fill: parent

                        Item {
                            width: root.gutterWidth
                            height: parent.height
                        }

                        Repeater {
                            model: calendarModel.weekDays
                            delegate: Item {
                                required property var modelData
                                width: (horizontalFlick.contentWidth - root.gutterWidth) / 7
                                height: parent.height

                                Rectangle {
                                    anchors.left: parent.left
                                    anchors.top: parent.top
                                    anchors.bottom: parent.bottom
                                    width: 1
                                    color: MaterialTheme.outlineVariant
                                }

                                ColumnLayout {
                                    anchors.centerIn: parent
                                    spacing: 4

                                    Label {
                                        Layout.alignment: Qt.AlignHCenter
                                        text: modelData.weekdayShort
                                        font.pixelSize: 11
                                        font.weight: Font.Medium
                                        color: modelData.isToday ? MaterialTheme.primary : MaterialTheme.onSurfaceVariant
                                    }

                                    Rectangle {
                                        Layout.alignment: Qt.AlignHCenter
                                        width: 30
                                        height: 30
                                        radius: 15
                                        color: modelData.isToday
                                            ? MaterialTheme.primary
                                            : (modelData.isSelected ? MaterialTheme.secondaryContainer : "transparent")

                                        Label {
                                            anchors.centerIn: parent
                                            text: modelData.dayNumber
                                            font.pixelSize: 13
                                            font.weight: Font.DemiBold
                                            color: modelData.isToday
                                                ? MaterialTheme.onPrimary
                                                : (modelData.isSelected ? MaterialTheme.onSecondaryContainer : MaterialTheme.onSurface)
                                        }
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

                    Rectangle {
                        anchors.left: parent.left
                        anchors.right: parent.right
                        anchors.bottom: parent.bottom
                        height: 1
                        color: MaterialTheme.outlineVariant
                    }
                }

                // All-Day Strip
                Rectangle {
                    Layout.fillWidth: true
                    implicitHeight: Math.max(36, allDayRow.implicitHeight + 8)
                    color: MaterialTheme.surface

                    Row {
                        id: allDayRow
                        anchors.left: parent.left
                        anchors.right: parent.right
                        anchors.verticalCenter: parent.verticalCenter

                        Item {
                            width: root.gutterWidth
                            height: Math.max(28, allDayRow.implicitHeight)

                            Label {
                                anchors.right: parent.right
                                anchors.rightMargin: 8
                                anchors.verticalCenter: parent.verticalCenter
                                text: qsTr("All day")
                                font.pixelSize: 10
                                font.weight: Font.Medium
                                color: MaterialTheme.onSurfaceVariant
                            }
                        }

                        Repeater {
                            model: calendarModel.weekDays
                            delegate: Item {
                                required property var modelData
                                width: (horizontalFlick.contentWidth - root.gutterWidth) / 7
                                implicitHeight: Math.max(28, allDayCol.implicitHeight + 8)
                                height: Math.max(28, allDayRow.implicitHeight)

                                Rectangle {
                                    anchors.left: parent.left
                                    anchors.top: parent.top
                                    anchors.bottom: parent.bottom
                                    width: 1
                                    color: MaterialTheme.outlineVariant
                                }

                                Column {
                                    id: allDayCol
                                    anchors.left: parent.left
                                    anchors.right: parent.right
                                    anchors.top: parent.top
                                    anchors.leftMargin: 4
                                    anchors.rightMargin: 4
                                    anchors.topMargin: 4
                                    spacing: 3

                                    Repeater {
                                        model: modelData.allDayEvents
                                        delegate: Rectangle {
                                            required property var modelData
                                            width: allDayCol.width
                                            height: 22
                                            radius: 5
                                            color: MaterialTheme.categoryBg(modelData.category)

                                            Label {
                                                anchors.fill: parent
                                                anchors.leftMargin: 6
                                                anchors.rightMargin: 6
                                                verticalAlignment: Text.AlignVCenter
                                                text: modelData.title
                                                font.pixelSize: 11
                                                font.weight: Font.Medium
                                                color: MaterialTheme.categoryFg(modelData.category)
                                                elide: Text.ElideRight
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

                    Rectangle {
                        anchors.left: parent.left
                        anchors.right: parent.right
                        anchors.bottom: parent.bottom
                        height: 1
                        color: MaterialTheme.outlineVariant
                    }
                }

                // Scrollable Hourly Grid
                Flickable {
                    id: verticalFlick
                    Layout.fillWidth: true
                    Layout.fillHeight: true
                    contentWidth: width
                    contentHeight: root.totalHours * root.hourHeight
                    clip: true
                    boundsBehavior: Flickable.StopAtBounds
                    ScrollBar.vertical: ScrollBar { policy: ScrollBar.AsNeeded }

                    Row {
                        width: verticalFlick.width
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
                                        anchors.rightMargin: 8
                                        anchors.top: parent.top
                                        anchors.topMargin: 4
                                        text: modelData.label
                                        font.pixelSize: 10
                                        color: MaterialTheme.onSurfaceVariant
                                    }
                                }
                            }
                        }

                        // 7 Day Columns
                        Repeater {
                            model: calendarModel.weekDays
                            delegate: Item {
                                id: dayColItem
                                required property var modelData
                                width: (verticalFlick.width - root.gutterWidth) / 7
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
                                            width: dayColItem.width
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
                                                    dayColItem.modelData.isoDate,
                                                    modelData.startTime,
                                                    modelData.endTime
                                                )
                                            }
                                        }
                                    }
                                }

                                // Positioned Timed Events (Side-by-side Overlap Columns)
                                Repeater {
                                    model: dayColItem.modelData.timedEvents
                                    delegate: Rectangle {
                                        required property var modelData
                                        readonly property int clampedStart: Math.max(root.startHour * 60, modelData.startMinutes)
                                        readonly property int clampedEnd: Math.min((root.endHour + 1) * 60, modelData.endMinutes)
                                        readonly property real colWidth: (dayColItem.width - 4) / Math.max(1, modelData.totalColumns)

                                        visible: clampedEnd > clampedStart
                                        x: 2 + modelData.column * colWidth
                                        y: ((clampedStart - root.startHour * 60) / 60.0) * root.hourHeight + 1
                                        width: Math.max(24, colWidth - 2)
                                        height: Math.max(26, ((clampedEnd - clampedStart) / 60.0) * root.hourHeight - 3)
                                        radius: 8
                                        color: MaterialTheme.categoryBg(modelData.category)
                                        clip: true

                                        Column {
                                            anchors.fill: parent
                                            anchors.margins: 5
                                            spacing: 1

                                            Label {
                                                width: parent.width
                                                text: modelData.title
                                                font.pixelSize: 11
                                                font.weight: Font.DemiBold
                                                color: MaterialTheme.categoryFg(modelData.category)
                                                elide: Text.ElideRight
                                            }

                                            Label {
                                                visible: parent.height >= 34
                                                width: parent.width
                                                text: modelData.timeLabel
                                                font.pixelSize: 10
                                                color: MaterialTheme.categoryFg(modelData.category)
                                                opacity: 0.85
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
    }
}
