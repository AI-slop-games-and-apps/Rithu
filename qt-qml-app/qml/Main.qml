import QtQuick
import QtQuick.Controls
import QtQuick.Controls.Material
import QtQuick.Layouts
import Rithu

ApplicationWindow {
    id: window
    width: 1240
    height: 800
    minimumWidth: 360
    minimumHeight: 560
    visible: true
    title: qsTr("Rithu — Calendar")

    property string activeView: "month" // month, week, day, agenda
    property bool inSettings: false
    property var selectedEventItem: null

    Component.onCompleted: {
        if (calendarModel.defaultView && calendarModel.defaultView.length > 0) {
            activeView = calendarModel.defaultView
        }
    }

    readonly property bool isCompact: width < 760
    readonly property bool showSidebar: width >= 980

    Material.theme: calendarModel.effectiveDarkMode ? Material.Dark : Material.Light
    Material.primary: MaterialTheme.primary
    Material.accent: MaterialTheme.primary

    Binding {
        target: MaterialTheme
        property: "darkMode"
        value: calendarModel.effectiveDarkMode
    }

    Binding {
        target: MaterialTheme
        property: "colorSeed"
        value: calendarModel.colorSeed
    }

    // Keep open EventDetailDrawer synchronized after edits/stars/deletions
    Connections {
        target: calendarModel
        function onCalendarDataChanged() {
            if (window.selectedEventItem && window.selectedEventItem.id) {
                var refreshed = calendarModel.getEventById(
                    window.selectedEventItem.id,
                    window.selectedEventItem.date || ""
                )
                if (refreshed && refreshed.id) {
                    window.selectedEventItem = refreshed
                } else {
                    window.selectedEventItem = null
                }
            }
        }
    }

    color: MaterialTheme.surface

    function selectView(viewId) {
        window.activeView = viewId
        window.inSettings = false
    }

    function openSettings() {
        window.inSettings = true
        window.selectedEventItem = null
    }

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

            // Zone 1: Brand
            AbstractButton {
                implicitHeight: 40
                implicitWidth: brandRow.implicitWidth + 4
                onClicked: window.selectView("month")

                RowLayout {
                    id: brandRow
                    anchors.verticalCenter: parent.verticalCenter
                    spacing: 8

                    Rectangle {
                        width: 28
                        height: 28
                        radius: 8
                        color: MaterialTheme.primary

                        VectorIcon {
                            anchors.centerIn: parent
                            iconName: "calendar"
                            color: MaterialTheme.onPrimary
                            implicitWidth: 16
                            implicitHeight: 16
                        }
                    }

                    Label {
                        text: qsTr("Rithu")
                        font.pixelSize: 18
                        font.bold: true
                        color: MaterialTheme.onSurface
                    }
                }
            }

            // Zone 2: Desktop View Links (Month | Week | Day | Agenda)
            RowLayout {
                visible: !window.isCompact
                Layout.alignment: Qt.AlignHCenter
                spacing: 22

                Repeater {
                    model: [
                        { id: "month", label: qsTr("Month") },
                        { id: "week", label: qsTr("Week") },
                        { id: "day", label: qsTr("Day") },
                        { id: "agenda", label: qsTr("Agenda") }
                    ]
                    delegate: AbstractButton {
                        required property var modelData
                        readonly property bool active: !window.inSettings && window.activeView === modelData.id
                        implicitHeight: 56
                        implicitWidth: navText.implicitWidth + 12
                        onClicked: window.selectView(modelData.id)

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

            // Tablet Settings trigger when Sidebar is hidden but not compact mobile
            ToolButton {
                visible: !window.isCompact && !window.showSidebar
                onClicked: window.openSettings()
                contentItem: VectorIcon {
                    iconName: "settings"
                    color: window.inSettings ? MaterialTheme.primary : MaterialTheme.onSurfaceVariant
                    implicitWidth: 18
                    implicitHeight: 18
                }
            }

            // Zone 3: Single Primary Action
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

    // Main Workspace Row: Desktop Sidebar + Active View + Desktop Event Detail Drawer
    RowLayout {
        anchors.fill: parent
        spacing: 0

        Sidebar {
            visible: window.showSidebar
            Layout.fillHeight: true
            inSettings: window.inSettings
            onSelectOccurrence: (item) => {
                window.inSettings = false
                window.selectedEventItem = item
            }
            onOpenSettings: window.openSettings()
        }

        ColumnLayout {
            Layout.fillWidth: true
            Layout.fillHeight: true
            Layout.margins: window.isCompact ? 12 : 20
            spacing: 10

            // Compact Mobile Week / Day toggle when inside timeline views
            RowLayout {
                visible: window.isCompact && !window.inSettings && (window.activeView === "week" || window.activeView === "day")
                Layout.fillWidth: true

                Rectangle {
                    implicitHeight: 34
                    implicitWidth: 156
                    radius: 17
                    color: MaterialTheme.surfaceContainer
                    border.color: MaterialTheme.outlineVariant
                    border.width: 1

                    RowLayout {
                        anchors.fill: parent
                        anchors.margins: 3
                        spacing: 3

                        Repeater {
                            model: [
                                { id: "week", label: qsTr("Week") },
                                { id: "day", label: qsTr("Day") }
                            ]
                            delegate: Rectangle {
                                required property var modelData
                                readonly property bool active: window.activeView === modelData.id
                                Layout.fillWidth: true
                                Layout.fillHeight: true
                                radius: 14
                                color: active ? MaterialTheme.secondaryContainer : "transparent"

                                Label {
                                    anchors.centerIn: parent
                                    text: modelData.label
                                    font.pixelSize: 12
                                    font.weight: active ? Font.DemiBold : Font.Medium
                                    color: active ? MaterialTheme.onSecondaryContainer : MaterialTheme.onSurfaceVariant
                                }

                                MouseArea {
                                    anchors.fill: parent
                                    onClicked: window.selectView(modelData.id)
                                }
                            }
                        }
                    }
                }

                Item { Layout.fillWidth: true }
            }

            RowLayout {
                Layout.fillWidth: true
                Layout.fillHeight: true
                spacing: 16

                StackLayout {
                    Layout.fillWidth: true
                    Layout.fillHeight: true
                    currentIndex: {
                        if (window.inSettings) return 4
                        if (window.activeView === "week") return 1
                        if (window.activeView === "day") return 2
                        if (window.activeView === "agenda") return 3
                        return 0
                    }

                    MonthView {
                        onCreateForDate: (isoDate) => eventDialog.openNew(isoDate)
                        onSelectOccurrence: (item) => window.selectedEventItem = item
                        onOpenDayView: (isoDate) => {
                            calendarModel.selectedDate = isoDate
                            window.selectView("day")
                        }
                    }

                    WeekView {
                        onSelectOccurrence: (item) => window.selectedEventItem = item
                        onCreateAtSlot: (isoDate, startTime, endTime) => eventDialog.openNewAtSlot(isoDate, startTime, endTime)
                    }

                    DayView {
                        onSelectOccurrence: (item) => window.selectedEventItem = item
                        onCreateAtSlot: (isoDate, startTime, endTime) => eventDialog.openNewAtSlot(isoDate, startTime, endTime)
                    }

                    AgendaView {
                        onSelectOccurrence: (item) => window.selectedEventItem = item
                        onCreateRequested: eventDialog.openNew(calendarModel.selectedDate)
                    }

                    Item {
                        SettingsPage {
                            anchors.horizontalCenter: parent.horizontalCenter
                            anchors.top: parent.top
                            anchors.bottom: parent.bottom
                            width: Math.min(parent.width, 600)
                            onBackRequested: window.inSettings = false
                        }
                    }
                }

                // Desktop Inline Side Panel for Event Detail Drawer
                EventDetailDrawer {
                    visible: !window.isCompact && !window.inSettings && window.selectedEventItem !== null
                    Layout.preferredWidth: 332
                    Layout.fillHeight: true
                    eventItem: window.selectedEventItem
                    onCloseRequested: window.selectedEventItem = null
                    onEditRequested: (item) => eventDialog.openEdit(item)
                    onDeleteRequested: (eventId) => {
                        calendarModel.deleteEvent(eventId)
                        window.selectedEventItem = null
                    }
                    onDuplicateRequested: (eventId) => {
                        var copy = calendarModel.duplicateEvent(eventId)
                        if (copy && copy.id) window.selectedEventItem = copy
                    }
                    onToggleStarRequested: (eventId) => calendarModel.toggleStar(eventId)
                }
            }
        }
    }

    // Mobile Bottom Navigation Bar (4 items matching Web MobileBottomBar)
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
                    { id: "week", label: qsTr("Week"), icon: "week" },
                    { id: "agenda", label: qsTr("Agenda"), icon: "agenda" },
                    { id: "settings", label: qsTr("Settings"), icon: "settings" }
                ]
                delegate: Item {
                    required property var modelData
                    readonly property bool active: {
                        if (modelData.id === "settings") return window.inSettings
                        if (modelData.id === "week") return !window.inSettings && (window.activeView === "week" || window.activeView === "day")
                        return !window.inSettings && window.activeView === modelData.id
                    }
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
                        onClicked: {
                            if (modelData.id === "settings") {
                                window.openSettings()
                            } else {
                                window.selectView(modelData.id)
                            }
                        }
                    }
                }
            }
        }
    }

    // Compact/Mobile Overlay Sheet for Event Detail Drawer
    Rectangle {
        visible: window.isCompact && !window.inSettings && window.selectedEventItem !== null
        anchors.fill: parent
        z: 50
        color: "#66000000"

        MouseArea {
            anchors.fill: parent
            onClicked: window.selectedEventItem = null
        }

        EventDetailDrawer {
            anchors.right: parent.right
            anchors.top: parent.top
            anchors.bottom: parent.bottom
            width: Math.min(parent.width, 380)
            radius: 0
            eventItem: window.selectedEventItem
            onCloseRequested: window.selectedEventItem = null
            onEditRequested: (item) => eventDialog.openEdit(item)
            onDeleteRequested: (eventId) => {
                calendarModel.deleteEvent(eventId)
                window.selectedEventItem = null
            }
            onDuplicateRequested: (eventId) => {
                var copy = calendarModel.duplicateEvent(eventId)
                if (copy && copy.id) window.selectedEventItem = copy
            }
            onToggleStarRequested: (eventId) => calendarModel.toggleStar(eventId)
        }
    }

    EventDialog {
        id: eventDialog
        anchors.centerIn: Overlay.overlay
    }
}
