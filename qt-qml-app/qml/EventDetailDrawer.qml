import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import Rithu

Rectangle {
    id: root
    property var eventItem: null
    property string exportFeedback: ""

    signal closeRequested()
    signal editRequested(var item)
    signal deleteRequested(string eventId)
    signal duplicateRequested(string eventId)
    signal toggleStarRequested(string eventId)

    onEventItemChanged: exportFeedback = ""

    radius: MaterialTheme.radiusCard
    color: MaterialTheme.surfaceContainerLowest
    border.color: MaterialTheme.outlineVariant
    border.width: 1
    clip: true

    readonly property bool hasItem: eventItem !== null && eventItem !== undefined && eventItem.id !== undefined
    readonly property string recurrenceLabel: {
        if (!hasItem || !eventItem.recurrence || eventItem.recurrence === "none") {
            return qsTr("Does not repeat")
        }
        var label = qsTr("Repeats %1").arg(eventItem.recurrence)
        if (eventItem.recurrenceEndDate && eventItem.recurrenceEndDate.length > 0) {
            label += qsTr(" until %1").arg(eventItem.recurrenceEndDate)
        }
        return label
    }

    // Absorb background clicks when rendered inside compact overlay sheet
    MouseArea {
        anchors.fill: parent
    }

    ColumnLayout {
        anchors.fill: parent
        spacing: 0

        // Header
        Item {
            Layout.fillWidth: true
            implicitHeight: headerContent.implicitHeight + 32

            RowLayout {
                id: headerContent
                anchors.fill: parent
                anchors.margins: 16
                spacing: 10

                ColumnLayout {
                    Layout.fillWidth: true
                    spacing: 6

                    RowLayout {
                        spacing: 6
                        Rectangle {
                            width: 10
                            height: 10
                            radius: 3
                            color: hasItem ? MaterialTheme.categoryAccent(eventItem.category) : MaterialTheme.primary
                        }
                        Label {
                            text: hasItem
                                ? (MaterialTheme.categoryName(eventItem.category) + " · " + (eventItem.allDay ? qsTr("All day") : qsTr("Timed event")))
                                : ""
                            font.pixelSize: 12
                            font.weight: Font.Medium
                            color: MaterialTheme.onSurfaceVariant
                            elide: Text.ElideRight
                            Layout.fillWidth: true
                        }
                    }

                    Label {
                        Layout.fillWidth: true
                        text: hasItem ? eventItem.title : ""
                        font.pixelSize: 19
                        font.bold: true
                        color: MaterialTheme.onSurface
                        wrapMode: Text.WordWrap
                    }
                }

                ToolButton {
                    Layout.alignment: Qt.AlignTop
                    onClicked: root.closeRequested()
                    contentItem: VectorIcon {
                        iconName: "close"
                        color: MaterialTheme.onSurfaceVariant
                        implicitWidth: 18
                        implicitHeight: 18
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

        // Scrollable Details Body
        Flickable {
            Layout.fillWidth: true
            Layout.fillHeight: true
            contentWidth: width
            contentHeight: detailsCol.implicitHeight + 32
            clip: true
            boundsBehavior: Flickable.StopAtBounds
            ScrollBar.vertical: ScrollBar { policy: ScrollBar.AsNeeded }

            ColumnLayout {
                id: detailsCol
                anchors.left: parent.left
                anchors.right: parent.right
                anchors.top: parent.top
                anchors.margins: 16
                spacing: 16

                ColumnLayout {
                    Layout.fillWidth: true
                    spacing: 3
                    Label {
                        text: qsTr("Date & Time")
                        font.pixelSize: 11
                        font.weight: Font.Medium
                        color: MaterialTheme.onSurfaceVariant
                    }
                    Label {
                        Layout.fillWidth: true
                        wrapMode: Text.WordWrap
                        text: hasItem ? (eventItem.fullDateLabel || eventItem.date) : ""
                        font.pixelSize: 14
                        font.weight: Font.Medium
                        color: MaterialTheme.onSurface
                    }
                    Label {
                        text: hasItem ? eventItem.timeLabel : ""
                        font.pixelSize: 12
                        color: MaterialTheme.onSurfaceVariant
                    }
                }

                ColumnLayout {
                    Layout.fillWidth: true
                    spacing: 3
                    Label {
                        text: qsTr("Recurrence")
                        font.pixelSize: 11
                        font.weight: Font.Medium
                        color: MaterialTheme.onSurfaceVariant
                    }
                    Label {
                        Layout.fillWidth: true
                        wrapMode: Text.WordWrap
                        text: root.recurrenceLabel
                        font.pixelSize: 14
                        color: MaterialTheme.onSurface
                    }
                }

                ColumnLayout {
                    visible: hasItem && eventItem.location && eventItem.location.length > 0
                    Layout.fillWidth: true
                    spacing: 3
                    Label {
                        text: qsTr("Location")
                        font.pixelSize: 11
                        font.weight: Font.Medium
                        color: MaterialTheme.onSurfaceVariant
                    }
                    Label {
                        Layout.fillWidth: true
                        wrapMode: Text.WordWrap
                        text: hasItem ? eventItem.location : ""
                        font.pixelSize: 14
                        color: MaterialTheme.onSurface
                    }
                }

                ColumnLayout {
                    visible: hasItem && eventItem.notes && eventItem.notes.length > 0
                    Layout.fillWidth: true
                    spacing: 3
                    Label {
                        text: qsTr("Notes")
                        font.pixelSize: 11
                        font.weight: Font.Medium
                        color: MaterialTheme.onSurfaceVariant
                    }
                    Label {
                        Layout.fillWidth: true
                        wrapMode: Text.WordWrap
                        text: hasItem ? eventItem.notes : ""
                        font.pixelSize: 14
                        color: MaterialTheme.onSurface
                    }
                }

                Rectangle {
                    visible: root.exportFeedback.length > 0
                    Layout.fillWidth: true
                    implicitHeight: fbLabel.implicitHeight + 16
                    radius: MaterialTheme.radiusChip
                    color: MaterialTheme.primaryContainer

                    Label {
                        id: fbLabel
                        anchors.fill: parent
                        anchors.margins: 8
                        text: root.exportFeedback
                        font.pixelSize: 12
                        color: MaterialTheme.onPrimaryContainer
                        wrapMode: Text.WordWrap
                    }
                }
            }
        }

        // Action Bar
        Rectangle {
            Layout.fillWidth: true
            height: 1
            color: MaterialTheme.outlineVariant
        }

        ColumnLayout {
            Layout.fillWidth: true
            Layout.margins: 14
            spacing: 8

            RowLayout {
                Layout.fillWidth: true
                spacing: 8

                // Edit Primary Action
                Rectangle {
                    Layout.fillWidth: true
                    implicitHeight: 40
                    radius: MaterialTheme.radiusChip
                    color: MaterialTheme.primary

                    RowLayout {
                        anchors.centerIn: parent
                        spacing: 6
                        VectorIcon {
                            iconName: "edit"
                            color: MaterialTheme.onPrimary
                            implicitWidth: 15
                            implicitHeight: 15
                        }
                        Label {
                            text: qsTr("Edit")
                            font.pixelSize: 13
                            font.weight: Font.Medium
                            color: MaterialTheme.onPrimary
                        }
                    }

                    MouseArea {
                        anchors.fill: parent
                        cursorShape: Qt.PointingHandCursor
                        onClicked: if (hasItem) root.editRequested(eventItem)
                    }
                }

                // Star Toggle
                Rectangle {
                    implicitWidth: 40
                    implicitHeight: 40
                    radius: MaterialTheme.radiusChip
                    color: "transparent"
                    border.color: MaterialTheme.outlineVariant
                    border.width: 1

                    VectorIcon {
                        anchors.centerIn: parent
                        iconName: "star"
                        filled: hasItem && eventItem.starred
                        color: (hasItem && eventItem.starred) ? MaterialTheme.primary : MaterialTheme.onSurfaceVariant
                        implicitWidth: 16
                        implicitHeight: 16
                    }

                    MouseArea {
                        anchors.fill: parent
                        cursorShape: Qt.PointingHandCursor
                        onClicked: if (hasItem) root.toggleStarRequested(eventItem.id)
                    }
                }

                // Duplicate
                Rectangle {
                    implicitWidth: 40
                    implicitHeight: 40
                    radius: MaterialTheme.radiusChip
                    color: "transparent"
                    border.color: MaterialTheme.outlineVariant
                    border.width: 1

                    VectorIcon {
                        anchors.centerIn: parent
                        iconName: "copy"
                        color: MaterialTheme.onSurfaceVariant
                        implicitWidth: 16
                        implicitHeight: 16
                    }

                    MouseArea {
                        anchors.fill: parent
                        cursorShape: Qt.PointingHandCursor
                        onClicked: if (hasItem) root.duplicateRequested(eventItem.id)
                    }
                }
            }

            RowLayout {
                Layout.fillWidth: true
                spacing: 8

                // Export single .ics
                Rectangle {
                    Layout.fillWidth: true
                    implicitHeight: 38
                    radius: MaterialTheme.radiusChip
                    color: "transparent"
                    border.color: MaterialTheme.outlineVariant
                    border.width: 1

                    RowLayout {
                        anchors.centerIn: parent
                        spacing: 6
                        VectorIcon {
                            iconName: "download"
                            color: MaterialTheme.onSurface
                            implicitWidth: 14
                            implicitHeight: 14
                        }
                        Label {
                            text: qsTr("Export .ics")
                            font.pixelSize: 12
                            font.weight: Font.Medium
                            color: MaterialTheme.onSurface
                        }
                    }

                    MouseArea {
                        anchors.fill: parent
                        cursorShape: Qt.PointingHandCursor
                        onClicked: {
                            if (hasItem) {
                                var res = calendarModel.exportSingleEventIcs(eventItem.id)
                                root.exportFeedback = res.message || ""
                            }
                        }
                    }
                }

                // Delete
                Rectangle {
                    Layout.fillWidth: true
                    implicitHeight: 38
                    radius: MaterialTheme.radiusChip
                    color: MaterialTheme.errorContainer

                    RowLayout {
                        anchors.centerIn: parent
                        spacing: 6
                        VectorIcon {
                            iconName: "trash"
                            color: MaterialTheme.onErrorContainer
                            implicitWidth: 14
                            implicitHeight: 14
                        }
                        Label {
                            text: qsTr("Delete")
                            font.pixelSize: 12
                            font.weight: Font.Medium
                            color: MaterialTheme.onErrorContainer
                        }
                    }

                    MouseArea {
                        anchors.fill: parent
                        cursorShape: Qt.PointingHandCursor
                        onClicked: if (hasItem) root.deleteRequested(eventItem.id)
                    }
                }
            }
        }
    }
}
