import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import Rithu

ColumnLayout {
    id: root
    signal editRequested(var item)
    spacing: 12

    Label {
        text: qsTr("Upcoming Agenda")
        font.pixelSize: 18
        font.bold: true
        color: MaterialTheme.onSurface
    }

    Rectangle {
        Layout.fillWidth: true
        Layout.fillHeight: true
        radius: MaterialTheme.radiusCard
        color: MaterialTheme.surfaceContainerLowest
        border.color: MaterialTheme.outlineVariant
        border.width: 1
        clip: true

        ListView {
            anchors.fill: parent
            anchors.margins: 12
            spacing: 8
            model: calendarModel.agendaItems

            delegate: Rectangle {
                required property var modelData
                width: ListView.view.width
                implicitHeight: rowLayout.implicitHeight + 20
                radius: MaterialTheme.radiusChip
                color: MaterialTheme.surfaceContainerLow
                border.color: MaterialTheme.outlineVariant
                border.width: 1

                RowLayout {
                    id: rowLayout
                    anchors.fill: parent
                    anchors.margins: 10
                    spacing: 10

                    Rectangle {
                        width: 6
                        Layout.fillHeight: true
                        radius: 3
                        color: MaterialTheme.categoryAccent(modelData.category)
                    }

                    ColumnLayout {
                        Layout.fillWidth: true
                        spacing: 3

                        RowLayout {
                            Layout.fillWidth: true
                            spacing: 6

                            Label {
                                Layout.fillWidth: true
                                text: modelData.title
                                font.pixelSize: 14
                                font.weight: Font.DemiBold
                                color: MaterialTheme.onSurface
                                elide: Text.ElideRight
                            }

                            VectorIcon {
                                visible: modelData.starred
                                iconName: "star"
                                filled: true
                                color: MaterialTheme.primary
                                implicitWidth: 14
                                implicitHeight: 14
                            }
                        }

                        Label {
                            Layout.fillWidth: true
                            text: modelData.date + " · " + modelData.timeLabel + (modelData.location.length > 0 ? (" · " + modelData.location) : "")
                            font.pixelSize: 12
                            color: MaterialTheme.onSurfaceVariant
                            elide: Text.ElideRight
                        }
                    }

                    ToolButton {
                        onClicked: calendarModel.toggleStar(modelData.id)
                        contentItem: VectorIcon {
                            iconName: "star"
                            filled: modelData.starred
                            color: modelData.starred ? MaterialTheme.primary : MaterialTheme.outline
                        }
                    }
                }

                MouseArea {
                    anchors.fill: parent
                    anchors.rightMargin: 44
                    onClicked: root.editRequested(modelData)
                }
            }
        }
    }
}
