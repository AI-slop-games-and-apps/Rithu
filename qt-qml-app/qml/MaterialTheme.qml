pragma Singleton
import QtQuick

QtObject {
    property bool darkMode: false
    property string colorSeed: "deep-teal" // deep-teal, slate-indigo, pine-sage, nordic-cobalt

    // Canonical Material 3 Tonal Tokens — Mirrored 1-to-1 from src/index.css
    readonly property color primary: {
        if (colorSeed === "slate-indigo") return darkMode ? "#bac3ff" : "#4355b9"
        if (colorSeed === "pine-sage") return darkMode ? "#9bd4b4" : "#2d6a4f"
        if (colorSeed === "nordic-cobalt") return darkMode ? "#a5c8ff" : "#1d5fa7"
        return darkMode ? "#82d3e0" : "#006874"
    }
    readonly property color onPrimary: {
        if (colorSeed === "slate-indigo") return darkMode ? "#08218a" : "#ffffff"
        if (colorSeed === "pine-sage") return darkMode ? "#003824" : "#ffffff"
        if (colorSeed === "nordic-cobalt") return darkMode ? "#00315f" : "#ffffff"
        return darkMode ? "#00363d" : "#ffffff"
    }
    readonly property color primaryContainer: {
        if (colorSeed === "slate-indigo") return darkMode ? "#293ca0" : "#dee0ff"
        if (colorSeed === "pine-sage") return darkMode ? "#105138" : "#b7f1cf"
        if (colorSeed === "nordic-cobalt") return darkMode ? "#004786" : "#d4e3ff"
        return darkMode ? "#004f58" : "#9eeffd"
    }
    readonly property color onPrimaryContainer: {
        if (colorSeed === "slate-indigo") return darkMode ? "#dee0ff" : "#00105c"
        if (colorSeed === "pine-sage") return darkMode ? "#b7f1cf" : "#002114"
        if (colorSeed === "nordic-cobalt") return darkMode ? "#d4e3ff" : "#001c3a"
        return darkMode ? "#9eeffd" : "#001f24"
    }

    readonly property color secondaryContainer: {
        if (colorSeed === "slate-indigo") return darkMode ? "#434659" : "#dfe1f9"
        if (colorSeed === "pine-sage") return darkMode ? "#374b40" : "#d0e8d8"
        if (colorSeed === "nordic-cobalt") return darkMode ? "#3c4758" : "#d8e3f8"
        return darkMode ? "#334b4f" : "#cde7ec"
    }
    readonly property color onSecondaryContainer: {
        if (colorSeed === "slate-indigo") return darkMode ? "#dfe1f9" : "#181a2c"
        if (colorSeed === "pine-sage") return darkMode ? "#d0e8d8" : "#0b1f16"
        if (colorSeed === "nordic-cobalt") return darkMode ? "#d8e3f8" : "#111c2b"
        return darkMode ? "#cde7ec" : "#051f23"
    }

    readonly property color surface: darkMode ? "#0e1415" : "#f5fafb"
    readonly property color surfaceContainerLowest: darkMode ? "#090f10" : "#ffffff"
    readonly property color surfaceContainerLow: darkMode ? "#171d1e" : "#eff5f6"
    readonly property color surfaceContainer: darkMode ? "#1b2122" : "#e9eff0"
    readonly property color surfaceContainerHigh: darkMode ? "#252b2c" : "#e3e9ea"
    readonly property color surfaceContainerHighest: darkMode ? "#303637" : "#dee3e5"

    readonly property color onSurface: darkMode ? "#dee3e5" : "#171d1e"
    readonly property color onSurfaceVariant: darkMode ? "#bfc8ca" : "#3f484a"
    readonly property color outline: darkMode ? "#899294" : "#6f797a"
    readonly property color outlineVariant: darkMode ? "#3f484a" : "#bfc8ca"

    readonly property color error: darkMode ? "#ffb4ab" : "#ba1a1a"
    readonly property color errorContainer: darkMode ? "#93000a" : "#ffdad6"
    readonly property color onErrorContainer: darkMode ? "#ffdad6" : "#410002"

    readonly property int radiusChip: 12
    readonly property int radiusCard: 16
    readonly property int radiusDialog: 28

    function categoryBg(categoryId) {
        if (categoryId === "personal") return darkMode ? "#253358" : "#e1e8ff"
        if (categoryId === "focus") return darkMode ? "#173d27" : "#dff2e4"
        if (categoryId === "deadline") return darkMode ? "#4d2815" : "#fde8d7"
        return primaryContainer
    }

    function categoryFg(categoryId) {
        if (categoryId === "personal") return darkMode ? "#d6e0ff" : "#2b3c6b"
        if (categoryId === "focus") return darkMode ? "#bbf0ca" : "#14532d"
        if (categoryId === "deadline") return darkMode ? "#ffd6b8" : "#7c2d12"
        return onPrimaryContainer
    }

    function categoryAccent(categoryId) {
        if (categoryId === "personal") return "#525e7d"
        if (categoryId === "focus") return "#15803d"
        if (categoryId === "deadline") return "#c2410c"
        return primary
    }

    function categoryName(categoryId) {
        if (categoryId === "personal") return qsTr("Personal")
        if (categoryId === "focus") return qsTr("Focus")
        if (categoryId === "deadline") return qsTr("Deadlines")
        return qsTr("Work")
    }
}
