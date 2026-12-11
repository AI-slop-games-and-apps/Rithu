import QtQuick
import QtQuick.Controls
import QtQuick.Controls.Material
import QtQuick.Layouts
import Rithu

ApplicationWindow {
    id: window
    width: 1120
    height: 760
    minimumWidth: 360
    minimumHeight: 560
    visible: true
    title: qsTr("Rithu — Calendar")

    property string currentPage: "month" // month, agenda, settings
    readonly property bool isCompact: width < 760

    Material.theme: calendarModel.darkMode ? Material.Dark : Material.Light
    Material.primary: MaterialTheme.primary
    Material.accent: MaterialTheme.primary

    Binding {
        target: MaterialTheme
        property: "darkMode"
        value: calendarModel.darkMode
    }

    Binding {
        target: MaterialTheme
        property: "colorSeed"
        value: calendarModel.colorSeed
    }

    color: MaterialTheme.surface

    header: Rectangle {
        height: 56
        color: MaterialTheme.surfaceContainerLowest

        Rectangle {
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.bottom: parent.bottom
            height: 1
            color: MaterialTheme.outlineVariant
        }

        RowLayout {
            anchors.fill: parent
            anchors.leftMargin: 16
            anchors.rightMargin: 16
            spacing: 24

            Label {
                text: qsTr("Rithu")
                font.pixelSize: 18
                font.bold: true
                color: MaterialTheme.onSurface
            }

            RowLayout {
                visible: !window.isCompact
                Layout.alignment: Qt.AlignHCenter
                spacing: 20

                Repeater {
                    model: [
                        { id: "month", label: qsTr("Month") },
                        { id: "agenda", label: qsTr("Agenda") },
                        { id: "settings", label: qsTr("Settings") }
                    ]
                    delegate: AbstractButton {
                        required property var modelData
                        readonly property bool active: window.currentPage === modelData.id
                        implicitHeight: 40
                        implicitWidth: navText.implicitWidth + 16
                        onClicked: window.currentPage = modelData.id

                        Label {
                            id: navText
                            anchors.centerIn: parent
                            text: modelData.label
                            font.pixelSize: 14
                            font.weight: active ? Font.DemiBold : Font.Medium
                            color: active ? MaterialTheme.primary : MaterialTheme.onSurfaceVariant
                        }

                        Rectangle {
                            visible: active
                            anchors.left: parent.left
                            anchors.right: parent.right
                            anchors.bottom: parent.bottom
                            height: 2
                            radius: 1
                            color: MaterialTheme.primary
                        }
                    }
                }
            }

            Item { Layout.fillWidth: true }

            Rectangle {
                implicitHeight: 38
                implicitWidth: createRow.implicitWidth + 24
                radius: MaterialTheme.radiusChip
                color: MaterialTheme.primary

                RowLayout {
                    id: createRow
                    anchors.centerIn: parent
                    spacing: 6
                    VectorIcon {
                        iconName: "plus"
                        color: MaterialTheme.onPrimary
                        implicitWidth: 16
                        implicitHeight: 16
                    }
                    Label {
                        text: qsTr("New Event")
                        font.pixelSize: 13
                        font.weight: Font.Medium
                        color: MaterialTheme.onPrimary
                    }
                }

                MouseArea {
                    anchors.fill: parent
                    cursorShape: Qt.PointingHandCursor
                    onClicked: eventDialog.openNew(calendarModel.selectedDate)
                }
            }
        }
    }

    StackLayout {
        anchors.fill: parent
        anchors.margins: window.isCompact ? 12 : 20
        currentIndex: currentPage === "month" ? 0 : (currentPage === "agenda" ? 1 : 2)

        MonthView {
            onCreateForDate: (isoDate) => eventDialog.openNew(isoDate)
        }

        AgendaView {
            onEditRequested: (item) => eventDialog.openEdit(item)
        }

        SettingsPage {
            onBackRequested: window.currentPage = "month"
        }
    }

    footer: Rectangle {
        visible: window.isCompact
        height: window.isCompact ? 64 : 0
        color: MaterialTheme.surfaceContainerLow

        Rectangle {
            anchors.left: parent.left
            anchors.right: parent.right
            anchors.top: parent.top
            height: 1
            color: MaterialTheme.outlineVariant
        }

        RowLayout {
            anchors.fill: parent
            spacing: 0

            Repeater {
                model: [
                    { id: "month", label: qsTr("Month"), icon: "calendar" },
                    { id: "agenda", label: qsTr("Agenda"), icon: "agenda" },
                    { id: "settings", label: qsTr("Settings"), icon: "settings" }
                ]
                delegate: Item {
                    required property var modelData
                    readonly property bool active: window.currentPage === modelData.id
                    Layout.fillWidth: true
                    Layout.fillHeight: true

                    ColumnLayout {
                        anchors.centerIn: parent
                        spacing: 3

                        Rectangle {
                            Layout.alignment: Qt.AlignHCenter
                            width: 56
                            height: 28
                            radius: 14
                            color: active ? MaterialTheme.secondaryContainer : "transparent"

                            VectorIcon {
                                anchors.centerIn: parent
                                iconName: modelData.icon
                                color: active ? MaterialTheme.onSecondaryContainer : MaterialTheme.onSurfaceVariant
                                implicitWidth: 18
                                implicitHeight: 18
                            }
                        }

                        Label {
                            Layout.alignment: Qt.AlignHCenter
                            text: modelData.label
                            font.pixelSize: 11
                            font.weight: active ? Font.DemiBold : Font.Normal
                            color: active ? MaterialTheme.onSurface : MaterialTheme.onSurfaceVariant
                        }
                    }

                    MouseArea {
                        anchors.fill: parent
                        onClicked: window.currentPage = modelData.id
                    }
                }
            }
        }
    }

    EventDialog {
        id: eventDialog
        anchors.centerIn: Overlay.overlay
    }
}
