import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import Rithu

ColumnLayout {
    id: root
    signal createForDate(string isoDate)
    spacing: 12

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
            onClicked: calendarModel.previousMonth()
            contentItem: VectorIcon {
                iconName: "chevron-left"
                color: MaterialTheme.onSurfaceVariant
            }
        }

        ToolButton {
            onClicked: calendarModel.nextMonth()
            contentItem: VectorIcon {
                iconName: "chevron-right"
                color: MaterialTheme.onSurfaceVariant
            }
        }

        Label {
            text: calendarModel.monthTitle
            font.pixelSize: 18
            font.bold: true
            color: MaterialTheme.onSurface
            Layout.fillWidth: true
            elide: Text.ElideRight
        }
    }

    // Month Grid Container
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

            // Weekday Header
            RowLayout {
                Layout.fillWidth: true
                Layout.preferredHeight: 34
                spacing: 0

                Repeater {
                    model: calendarModel.weekStartsOn === 1
                        ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
                        : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
                    delegate: Label {
                        required property string modelData
                        Layout.fillWidth: true
                        horizontalAlignment: Text.AlignHCenter
                        text: modelData
                        font.pixelSize: 12
                        font.weight: Font.DemiBold
                        color: MaterialTheme.onSurfaceVariant
                    }
                }
            }

            Rectangle {
                Layout.fillWidth: true
                height: 1
                color: MaterialTheme.outlineVariant
            }

            // 6x7 Day Cells
            GridLayout {
                Layout.fillWidth: true
                Layout.fillHeight: true
                columns: 7
                rowSpacing: 0
                columnSpacing: 0

                Repeater {
                    model: calendarModel.monthCells
                    delegate: Rectangle {
                        required property var modelData
                        Layout.fillWidth: true
                        Layout.fillHeight: true
                        color: modelData.isSelected
                            ? MaterialTheme.surfaceContainerLow
                            : (modelData.inCurrentMonth ? MaterialTheme.surfaceContainerLowest : MaterialTheme.surface)
                        border.color: MaterialTheme.outlineVariant
                        border.width: 0.5

                        ColumnLayout {
                            anchors.fill: parent
                            anchors.margins: 4
                            spacing: 2

                            Rectangle {
                                width: 26
                                height: 26
                                radius: 13
                                color: modelData.isToday
                                    ? MaterialTheme.primary
                                    : (modelData.isSelected ? MaterialTheme.secondaryContainer : "transparent")

                                Label {
                                    anchors.centerIn: parent
                                    text: modelData.dayNumber
                                    font.pixelSize: 12
                                    font.weight: Font.DemiBold
                                    color: modelData.isToday
                                        ? MaterialTheme.onPrimary
                                        : (modelData.inCurrentMonth ? MaterialTheme.onSurface : MaterialTheme.outline)
                                }
                            }

                            Repeater {
                                model: modelData.events.slice(0, 2)
                                delegate: Rectangle {
                                    required property var modelData
                                    Layout.fillWidth: true
                                    implicitHeight: 18
                                    radius: 4
                                    color: MaterialTheme.categoryBg(modelData.category)

                                    Label {
                                        anchors.fill: parent
                                        anchors.leftMargin: 4
                                        anchors.rightMargin: 4
                                        verticalAlignment: Text.AlignVCenter
                                        text: modelData.title
                                        font.pixelSize: 10
                                        font.weight: Font.Medium
                                        color: MaterialTheme.categoryFg(modelData.category)
                                        elide: Text.ElideRight
                                    }
                                }
                            }

                            Item { Layout.fillHeight: true }
                        }

                        MouseArea {
                            anchors.fill: parent
                            onClicked: calendarModel.selectedDate = modelData.isoDate
                            onDoubleClicked: root.createForDate(modelData.isoDate)
                        }
                    }
                }
            }
        }
    }
}
