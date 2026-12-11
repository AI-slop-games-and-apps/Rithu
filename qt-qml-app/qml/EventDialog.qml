import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import Rithu

Dialog {
    id: dialog
    modal: true
    width: Math.min(parent ? parent.width - 32 : 440, 440)
    padding: 20

    property string eventId: ""
    property string errorText: ""

    background: Rectangle {
        radius: MaterialTheme.radiusDialog
        color: MaterialTheme.surfaceContainerLowest
        border.color: MaterialTheme.outlineVariant
        border.width: 1
    }

    function openNew(isoDate) {
        eventId = ""
        titleField.text = ""
        dateField.text = isoDate
        allDayCheck.checked = false
        startField.text = "09:00"
        endField.text = "10:00"
        categoryBox.currentIndex = 0
        recurrenceBox.currentIndex = 0
        locationField.text = ""
        notesField.text = ""
        errorText = ""
        open()
    }

    function openEdit(item) {
        eventId = item.id
        titleField.text = item.title
        dateField.text = item.date
        allDayCheck.checked = item.allDay
        startField.text = "09:00"
        endField.text = "10:00"
        locationField.text = item.location
        notesField.text = item.notes
        errorText = ""
        open()
    }

    contentItem: ColumnLayout {
        spacing: 12

        Label {
            text: dialog.eventId.length > 0 ? qsTr("Edit Event") : qsTr("New Event")
            font.pixelSize: 18
            font.bold: true
            color: MaterialTheme.onSurface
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
                placeholderText: "09:00"
            }
            TextField {
                id: endField
                Layout.fillWidth: true
                placeholderText: "10:00"
            }
        }

        RowLayout {
            Layout.fillWidth: true
            spacing: 8
            ComboBox {
                id: categoryBox
                Layout.fillWidth: true
                model: ["work", "personal", "focus", "deadline"]
            }
            ComboBox {
                id: recurrenceBox
                Layout.fillWidth: true
                model: ["none", "daily", "weekly", "monthly"]
            }
        }

        TextField {
            id: locationField
            Layout.fillWidth: true
            placeholderText: qsTr("Location")
        }

        TextField {
            id: notesField
            Layout.fillWidth: true
            placeholderText: qsTr("Notes")
        }

        Label {
            visible: dialog.errorText.length > 0
            text: dialog.errorText
            color: MaterialTheme.error
            font.pixelSize: 12
            wrapMode: Text.WordWrap
            Layout.fillWidth: true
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
                        categoryBox.currentText,
                        recurrenceBox.currentText,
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
