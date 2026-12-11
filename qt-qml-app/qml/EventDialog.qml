import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import Rithu

Dialog {
    id: dialog
    modal: true
    width: Math.min(parent ? parent.width - 32 : 460, 460)
    height: Math.min(parent ? parent.height - 48 : 620, contentCol.implicitHeight + 48)
    padding: 20

    property string eventId: ""
    property string errorText: ""

    readonly property var categoryIds: ["work", "personal", "focus", "deadline"]
    readonly property var categoryLabels: [qsTr("Work"), qsTr("Personal"), qsTr("Focus"), qsTr("Deadlines")]
    readonly property var recurrenceIds: ["none", "daily", "weekly", "monthly"]
    readonly property var recurrenceLabels: [qsTr("Does not repeat"), qsTr("Daily"), qsTr("Weekly"), qsTr("Monthly")]

    background: Rectangle {
        radius: MaterialTheme.radiusDialog
        color: MaterialTheme.surfaceContainerLowest
        border.color: MaterialTheme.outlineVariant
        border.width: 1
    }

    function openNew(isoDate) {
        openNewAtSlot(isoDate, "09:00", "10:00")
    }

    function openNewAtSlot(isoDate, startTime, endTime) {
        eventId = ""
        titleField.text = ""
        dateField.text = isoDate
        allDayCheck.checked = false
        startField.text = startTime || "09:00"
        endField.text = endTime || "10:00"
        categoryBox.currentIndex = 0
        recurrenceBox.currentIndex = 0
        recurrenceEndField.text = ""
        locationField.text = ""
        notesField.text = ""
        errorText = ""
        open()
    }

    function openEdit(item) {
        eventId = item.id || ""
        titleField.text = item.title || ""
        dateField.text = item.baseDate || item.date || calendarModel.selectedDate
        allDayCheck.checked = !!item.allDay
        startField.text = item.startTime || "09:00"
        endField.text = item.endTime || "10:00"
        var catIdx = categoryIds.indexOf(item.category || "work")
        categoryBox.currentIndex = catIdx >= 0 ? catIdx : 0
        var recIdx = recurrenceIds.indexOf(item.recurrence || "none")
        recurrenceBox.currentIndex = recIdx >= 0 ? recIdx : 0
        recurrenceEndField.text = item.recurrenceEndDate || ""
        locationField.text = item.location || ""
        notesField.text = item.notes || ""
        errorText = ""
        open()
    }

    contentItem: Flickable {
        contentWidth: width
        contentHeight: contentCol.implicitHeight
        clip: true
        boundsBehavior: Flickable.StopAtBounds

        ColumnLayout {
            id: contentCol
            width: parent.width
            spacing: 12

            RowLayout {
                Layout.fillWidth: true
                Label {
                    Layout.fillWidth: true
                    text: dialog.eventId.length > 0 ? qsTr("Edit Event") : qsTr("New Event")
                    font.pixelSize: 19
                    font.bold: true
                    color: MaterialTheme.onSurface
                }
                ToolButton {
                    onClicked: dialog.close()
                    contentItem: VectorIcon {
                        iconName: "close"
                        color: MaterialTheme.onSurfaceVariant
                        implicitWidth: 18
                        implicitHeight: 18
                    }
                }
            }

            TextField {
                id: titleField
                Layout.fillWidth: true
                placeholderText: qsTr("Event title")
            }

            RowLayout {
                Layout.fillWidth: true
                spacing: 8
                TextField {
                    id: dateField
                    Layout.fillWidth: true
                    placeholderText: "YYYY-MM-DD"
                }
                CheckBox {
                    id: allDayCheck
                    text: qsTr("All day")
                }
            }

            RowLayout {
                visible: !allDayCheck.checked
                Layout.fillWidth: true
                spacing: 8
                TextField {
                    id: startField
                    Layout.fillWidth: true
                    placeholderText: qsTr("Start (09:00)")
                }
                TextField {
                    id: endField
                    Layout.fillWidth: true
                    placeholderText: qsTr("End (10:00)")
                }
            }

            RowLayout {
                Layout.fillWidth: true
                spacing: 8
                ComboBox {
                    id: categoryBox
                    Layout.fillWidth: true
                    model: dialog.categoryLabels
                }
                ComboBox {
                    id: recurrenceBox
                    Layout.fillWidth: true
                    model: dialog.recurrenceLabels
                }
            }

            TextField {
                id: recurrenceEndField
                visible: recurrenceBox.currentIndex > 0
                Layout.fillWidth: true
                placeholderText: qsTr("Repeat until (optional YYYY-MM-DD)")
            }

            TextField {
                id: locationField
                Layout.fillWidth: true
                placeholderText: qsTr("Location")
            }

            TextArea {
                id: notesField
                Layout.fillWidth: true
                implicitHeight: 72
                wrapMode: TextArea.Wrap
                placeholderText: qsTr("Notes")
            }

            Rectangle {
                visible: dialog.errorText.length > 0
                Layout.fillWidth: true
                implicitHeight: errLabel.implicitHeight + 16
                radius: MaterialTheme.radiusChip
                color: MaterialTheme.errorContainer

                Label {
                    id: errLabel
                    anchors.fill: parent
                    anchors.margins: 8
                    text: dialog.errorText
                    color: MaterialTheme.onErrorContainer
                    font.pixelSize: 12
                    wrapMode: Text.WordWrap
                }
            }

            RowLayout {
                Layout.fillWidth: true
                spacing: 8

                Button {
                    visible: dialog.eventId.length > 0
                    text: qsTr("Delete")
                    flat: true
                    onClicked: {
                        calendarModel.deleteEvent(dialog.eventId)
                        dialog.close()
                    }
                }

                Item { Layout.fillWidth: true }

                Button {
                    text: qsTr("Cancel")
                    flat: true
                    onClicked: dialog.close()
                }

                Button {
                    text: qsTr("Save")
                    highlighted: true
                    onClicked: {
                        var err = calendarModel.saveEvent(
                            dialog.eventId,
                            titleField.text,
                            dateField.text,
                            allDayCheck.checked,
                            startField.text,
                            endField.text,
                            dialog.categoryIds[categoryBox.currentIndex],
                            dialog.recurrenceIds[recurrenceBox.currentIndex],
                            recurrenceEndField.text,
                            locationField.text,
                            notesField.text
                        )
                        if (err.length > 0) {
                            dialog.errorText = err
                        } else {
                            dialog.close()
                        }
                    }
                }
            }
        }
    }
}
