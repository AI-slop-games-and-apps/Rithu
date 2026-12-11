import QtQuick
import QtQuick.Controls
import QtQuick.Layouts
import Rithu

Rectangle {
    id: root
    signal selectOccurrence(var item)
    signal createRequested()

    radius: MaterialTheme.radiusCard
    color: MaterialTheme.surfaceContainerLowest
    border.color: MaterialTheme.outlineVariant
    border.width: 1
    clip: true

    ColumnLayout {
        anchors.fill: parent
        spacing: 0

        // Search & Category Filter Bar
        Rectangle {
            Layout.fillWidth: true
            implicitHeight: filterBarCol.implicitHeight + 24
            color: MaterialTheme.surfaceContainerLow

            ColumnLayout {
                id: filterBarCol
                anchors.fill: parent
                anchors.margins: 12
                spacing: 10

                // Search Box
                Rectangle {
                    Layout.fillWidth: true
                    implicitHeight: 40
                    radius: MaterialTheme.radiusChip
                    color: MaterialTheme.surfaceContainerLowest
                    border.color: MaterialTheme.outlineVariant
                    border.width: 1

                    RowLayout {
                        anchors.fill: parent
                        anchors.leftMargin: 10
                        anchors.rightMargin: 6
                        spacing: 8

                        VectorIcon {
                            iconName: "search"
                            color: MaterialTheme.onSurfaceVariant
                            implicitWidth: 16
                            implicitHeight: 16
                        }

                        TextInput {
                            id: searchInput
                            Layout.fillWidth: true
                            text: calendarModel.searchQuery
                            onTextEdited: calendarModel.searchQuery = text
                            font.pixelSize: 13
                            color: MaterialTheme.onSurface
                            selectionColor: MaterialTheme.primaryContainer
                            selectedTextColor: MaterialTheme.onPrimaryContainer
                            verticalAlignment: TextInput.AlignVCenter
                            clip: true

                            Label {
                                visible: searchInput.text.length === 0
                                anchors.fill: parent
                                verticalAlignment: Text.AlignVCenter
                                text: qsTr("Search events, locations, notes...")
                                font.pixelSize: 13
                                color: MaterialTheme.onSurfaceVariant
                                elide: Text.ElideRight
                            }
                        }

                        ToolButton {
                            visible: calendarModel.searchQuery.length > 0
                            implicitWidth: 28
                            implicitHeight: 28
                            padding: 4
                            onClicked: calendarModel.searchQuery = ""
                            contentItem: VectorIcon {
                                iconName: "close"
                                color: MaterialTheme.onSurfaceVariant
                                implicitWidth: 14
                                implicitHeight: 14
                            }
                        }
                    }
                }

                // Category Filter Bar
                Flickable {
                    Layout.fillWidth: true
                    implicitHeight: 36
                    contentWidth: catRow.implicitWidth + 8
                    contentHeight: 36
                    clip: true
                    flickableDirection: Flickable.HorizontalFlick

                    Rectangle {
                        width: Math.max(parent.width, catRow.implicitWidth + 8)
                        height: 36
                        radius: MaterialTheme.radiusChip
                        color: MaterialTheme.surfaceContainer

                        Row {
                            id: catRow
                            anchors.left: parent.left
                            anchors.leftMargin: 4
                            anchors.verticalCenter: parent.verticalCenter
                            spacing: 4

                            Repeater {
                                model: [
                                    { id: "all", label: qsTr("All") },
                                    { id: "work", label: qsTr("Work") },
                                    { id: "personal", label: qsTr("Personal") },
                                    { id: "focus", label: qsTr("Focus") },
                                    { id: "deadline", label: qsTr("Deadlines") }
                                ]
                                delegate: Rectangle {
                                    required property var modelData
                                    readonly property bool active: calendarModel.agendaCategoryFilter === modelData.id
                                    height: 28
                                    width: catBtnLabel.implicitWidth + 20
                                    radius: 8
                                    color: active ? MaterialTheme.secondaryContainer : "transparent"

                                    Label {
                                        id: catBtnLabel
                                        anchors.centerIn: parent
                                        text: modelData.label
                                        font.pixelSize: 12
                                        font.weight: active ? Font.DemiBold : Font.Medium
                                        color: active ? MaterialTheme.onSecondaryContainer : MaterialTheme.onSurfaceVariant
                                    }

                                    MouseArea {
                                        anchors.fill: parent
                                        cursorShape: Qt.PointingHandCursor
                                        onClicked: calendarModel.agendaCategoryFilter = modelData.id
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

        // Empty State
        Item {
            visible: calendarModel.agendaGroups.length === 0
            Layout.fillWidth: true
            Layout.fillHeight: true

            ColumnLayout {
                anchors.centerIn: parent
                width: Math.min(parent.width - 48, 320)
                spacing: 10

                VectorIcon {
                    Layout.alignment: Qt.AlignHCenter
                    iconName: "calendar"
                    color: MaterialTheme.outline
                    implicitWidth: 40
                    implicitHeight: 40
                }

                Label {
                    Layout.alignment: Qt.AlignHCenter
                    text: qsTr("No matching events")
                    font.pixelSize: 16
                    font.bold: true
                    color: MaterialTheme.onSurface
                }

                Label {
                    Layout.fillWidth: true
                    horizontalAlignment: Text.AlignHCenter
                    wrapMode: Text.WordWrap
                    font.pixelSize: 13
                    color: MaterialTheme.onSurfaceVariant
                    text: (calendarModel.searchQuery.length > 0 || calendarModel.agendaCategoryFilter !== "all")
                        ? qsTr("Try clearing your search or switching the category filter.")
                        : qsTr("Your upcoming schedule is open. Create your first event to get started.")
                }

                RowLayout {
                    Layout.alignment: Qt.AlignHCenter
                    Layout.topMargin: 6
                    spacing: 10

                    Button {
                        visible: calendarModel.searchQuery.length > 0 || calendarModel.agendaCategoryFilter !== "all"
                        text: qsTr("Clear Filters")
                        flat: true
                        onClicked: {
                            calendarModel.searchQuery = ""
                            calendarModel.agendaCategoryFilter = "all"
                        }
                    }

                    Button {
                        text: qsTr("New Event")
                        highlighted: true
                        onClicked: root.createRequested()
                    }
                }
            }
        }

        // Grouped Chronological Agenda List
        Flickable {
            visible: calendarModel.agendaGroups.length > 0
            Layout.fillWidth: true
            Layout.fillHeight: true
            contentWidth: width
            contentHeight: groupsCol.implicitHeight + 32
            clip: true
            boundsBehavior: Flickable.StopAtBounds
            ScrollBar.vertical: ScrollBar { policy: ScrollBar.AsNeeded }

            ColumnLayout {
                id: groupsCol
                anchors.left: parent.left
                anchors.right: parent.right
                anchors.top: parent.top
                anchors.margins: 16
                spacing: 20

                Repeater {
                    model: calendarModel.agendaGroups
                    delegate: ColumnLayout {
                        required property var modelData
                        Layout.fillWidth: true
                        spacing: 8

                        // Date Group Header
                        RowLayout {
                            Layout.fillWidth: true
                            spacing: 8

                            Label {
                                Layout.fillWidth: true
                                text: modelData.fullDateLabel + (modelData.isToday ? qsTr(" · Today") : "")
                                font.pixelSize: 13
                                font.weight: Font.DemiBold
                                color: modelData.isToday ? MaterialTheme.primary : MaterialTheme.onSurface
                                elide: Text.ElideRight
                            }

                            Label {
                                text: modelData.count === 1
                                    ? qsTr("1 event")
                                    : qsTr("%1 events").arg(modelData.count)
                                font.pixelSize: 11
                                color: MaterialTheme.onSurfaceVariant
                            }
                        }

                        // Group Card
                        Rectangle {
                            Layout.fillWidth: true
                            implicitHeight: itemsCol.implicitHeight
                            radius: MaterialTheme.radiusCard
                            color: MaterialTheme.surfaceContainerLowest
                            border.color: MaterialTheme.outlineVariant
                            border.width: 1
                            clip: true

                            ColumnLayout {
                                id: itemsCol
                                anchors.left: parent.left
                                anchors.right: parent.right
                                spacing: 0

                                Repeater {
                                    model: modelData.items
                                    delegate: Item {
                                        required property var modelData
                                        required property int index
                                        Layout.fillWidth: true
                                        implicitHeight: eventRow.implicitHeight + 22

                                        Rectangle {
                                            visible: index > 0
                                            anchors.left: parent.left
                                            anchors.right: parent.right
                                            anchors.top: parent.top
                                            height: 1
                                            color: MaterialTheme.outlineVariant
                                        }

                                        MouseArea {
                                            anchors.fill: parent
                                            cursorShape: Qt.PointingHandCursor
                                            onClicked: root.selectOccurrence(modelData)
                                        }

                                        RowLayout {
                                            id: eventRow
                                            anchors.fill: parent
                                            anchors.leftMargin: 14
                                            anchors.rightMargin: 8
                                            anchors.topMargin: 11
                                            anchors.bottomMargin: 11
                                            spacing: 10

                                            ColumnLayout {
                                                Layout.fillWidth: true
                                                spacing: 4

                                                RowLayout {
                                                    Layout.fillWidth: true
                                                    spacing: 7

                                                    Rectangle {
                                                        width: 10
                                                        height: 10
                                                        radius: 3
                                                        color: MaterialTheme.categoryAccent(modelData.category)
                                                    }

                                                    Label {
                                                        Layout.fillWidth: true
                                                        text: modelData.title
                                                        font.pixelSize: 14
                                                        font.weight: Font.DemiBold
                                                        color: MaterialTheme.onSurface
                                                        elide: Text.ElideRight
                                                    }

                                                    VectorIcon {
                                                        visible: modelData.recurrence && modelData.recurrence !== "none"
                                                        iconName: "repeat"
                                                        color: MaterialTheme.onSurfaceVariant
                                                        implicitWidth: 14
                                                        implicitHeight: 14
                                                    }
                                                }

                                                Label {
                                                    Layout.fillWidth: true
                                                    text: modelData.timeLabel
                                                        + " · " + MaterialTheme.categoryName(modelData.category)
                                                        + (modelData.location && modelData.location.length > 0 ? (" · " + modelData.location) : "")
                                                    font.pixelSize: 12
                                                    color: MaterialTheme.onSurfaceVariant
                                                    elide: Text.ElideRight
                                                }
                                            }

                                            ToolButton {
                                                implicitWidth: 38
                                                implicitHeight: 38
                                                onClicked: calendarModel.toggleStar(modelData.id)
                                                contentItem: VectorIcon {
                                                    iconName: "star"
                                                    filled: modelData.starred
                                                    color: modelData.starred ? MaterialTheme.primary : MaterialTheme.outline
                                                    implicitWidth: 16
                                                    implicitHeight: 16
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
    }
}
