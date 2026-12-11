import QtQuick

Canvas {
    id: root
    property string iconName: "calendar"
    property color color: MaterialTheme.onSurface
    property bool filled: false

    implicitWidth: 20
    implicitHeight: 20

    onIconNameChanged: requestPaint()
    onColorChanged: requestPaint()
    onFilledChanged: requestPaint()
    onWidthChanged: requestPaint()
    onHeightChanged: requestPaint()

    onPaint: {
        var ctx = getContext("2d")
        ctx.clearRect(0, 0, width, height)
        var s = Math.min(width, height) / 24.0
        ctx.save()
        ctx.scale(s, s)
        ctx.strokeStyle = root.color
        ctx.fillStyle = root.color
        ctx.lineWidth = 2.0
        ctx.lineCap = "round"
        ctx.lineJoin = "round"

        if (iconName === "plus") {
            ctx.beginPath()
            ctx.moveTo(12, 5); ctx.lineTo(12, 19)
            ctx.moveTo(5, 12); ctx.lineTo(19, 12)
            ctx.stroke()
        } else if (iconName === "close") {
            ctx.beginPath()
            ctx.moveTo(6, 6); ctx.lineTo(18, 18)
            ctx.moveTo(18, 6); ctx.lineTo(6, 18)
            ctx.stroke()
        } else if (iconName === "chevron-left") {
            ctx.beginPath()
            ctx.moveTo(15, 6); ctx.lineTo(9, 12); ctx.lineTo(15, 18)
            ctx.stroke()
        } else if (iconName === "chevron-right") {
            ctx.beginPath()
            ctx.moveTo(9, 6); ctx.lineTo(15, 12); ctx.lineTo(9, 18)
            ctx.stroke()
        } else if (iconName === "calendar") {
            ctx.beginPath()
            ctx.roundedRect(3, 4, 18, 17, 3, 3)
            ctx.stroke()
            ctx.beginPath()
            ctx.moveTo(8, 2); ctx.lineTo(8, 6)
            ctx.moveTo(16, 2); ctx.lineTo(16, 6)
            ctx.moveTo(3, 10); ctx.lineTo(21, 10)
            ctx.stroke()
        } else if (iconName === "week") {
            ctx.beginPath()
            ctx.roundedRect(3, 4, 18, 17, 3, 3)
            ctx.stroke()
            ctx.beginPath()
            ctx.moveTo(3, 10); ctx.lineTo(21, 10)
            ctx.moveTo(9, 10); ctx.lineTo(9, 21)
            ctx.moveTo(15, 10); ctx.lineTo(15, 21)
            ctx.stroke()
        } else if (iconName === "day") {
            ctx.beginPath()
            ctx.roundedRect(3, 4, 18, 17, 3, 3)
            ctx.stroke()
            ctx.beginPath()
            ctx.moveTo(3, 10); ctx.lineTo(21, 10)
            ctx.moveTo(8, 14); ctx.lineTo(16, 14)
            ctx.moveTo(8, 17.5); ctx.lineTo(13, 17.5)
            ctx.stroke()
        } else if (iconName === "agenda") {
            ctx.beginPath()
            ctx.moveTo(8, 6); ctx.lineTo(20, 6)
            ctx.moveTo(8, 12); ctx.lineTo(20, 12)
            ctx.moveTo(8, 18); ctx.lineTo(20, 18)
            ctx.stroke()
            ctx.beginPath()
            ctx.arc(4, 6, 1.4, 0, Math.PI * 2); ctx.fill()
            ctx.beginPath()
            ctx.arc(4, 12, 1.4, 0, Math.PI * 2); ctx.fill()
            ctx.beginPath()
            ctx.arc(4, 18, 1.4, 0, Math.PI * 2); ctx.fill()
        } else if (iconName === "settings") {
            ctx.beginPath()
            ctx.arc(12, 12, 3.2, 0, Math.PI * 2)
            ctx.stroke()
            ctx.beginPath()
            ctx.arc(12, 12, 8.2, 0, Math.PI * 2)
            ctx.stroke()
        } else if (iconName === "star") {
            ctx.beginPath()
            ctx.moveTo(12, 3)
            ctx.lineTo(14.9, 8.8)
            ctx.lineTo(21.2, 9.7)
            ctx.lineTo(16.6, 14.2)
            ctx.lineTo(17.7, 20.5)
            ctx.lineTo(12, 17.5)
            ctx.lineTo(6.3, 20.5)
            ctx.lineTo(7.4, 14.2)
            ctx.lineTo(2.8, 9.7)
            ctx.lineTo(9.1, 8.8)
            ctx.closePath()
            if (filled) ctx.fill()
            ctx.stroke()
        } else if (iconName === "back") {
            ctx.beginPath()
            ctx.moveTo(19, 12); ctx.lineTo(5, 12)
            ctx.moveTo(11, 6); ctx.lineTo(5, 12); ctx.lineTo(11, 18)
            ctx.stroke()
        } else if (iconName === "search") {
            ctx.beginPath()
            ctx.arc(11, 11, 6.5, 0, Math.PI * 2)
            ctx.stroke()
            ctx.beginPath()
            ctx.moveTo(16, 16); ctx.lineTo(20.5, 20.5)
            ctx.stroke()
        } else if (iconName === "repeat") {
            ctx.beginPath()
            ctx.moveTo(17, 2); ctx.lineTo(21, 6); ctx.lineTo(17, 10)
            ctx.moveTo(3, 11); ctx.lineTo(3, 9); ctx.quadraticCurveTo(3, 6, 6, 6); ctx.lineTo(21, 6)
            ctx.moveTo(7, 22); ctx.lineTo(3, 18); ctx.lineTo(7, 14)
            ctx.moveTo(21, 13); ctx.lineTo(21, 15); ctx.quadraticCurveTo(21, 18, 18, 18); ctx.lineTo(3, 18)
            ctx.stroke()
        } else if (iconName === "edit") {
            ctx.beginPath()
            ctx.moveTo(16.5, 3.5); ctx.lineTo(20.5, 7.5); ctx.lineTo(8, 20); ctx.lineTo(4, 20); ctx.lineTo(4, 16); ctx.closePath()
            ctx.stroke()
        } else if (iconName === "copy") {
            ctx.beginPath()
            ctx.roundedRect(9, 9, 11, 11, 2, 2)
            ctx.stroke()
            ctx.beginPath()
            ctx.moveTo(6, 15); ctx.lineTo(5, 15); ctx.quadraticCurveTo(4, 15, 4, 14)
            ctx.lineTo(4, 5); ctx.quadraticCurveTo(4, 4, 5, 4)
            ctx.lineTo(14, 4); ctx.quadraticCurveTo(15, 4, 15, 5); ctx.lineTo(15, 6)
            ctx.stroke()
        } else if (iconName === "download") {
            ctx.beginPath()
            ctx.moveTo(12, 4); ctx.lineTo(12, 15)
            ctx.moveTo(8, 11); ctx.lineTo(12, 15); ctx.lineTo(16, 11)
            ctx.moveTo(4, 18); ctx.lineTo(4, 20); ctx.lineTo(20, 20); ctx.lineTo(20, 18)
            ctx.stroke()
        } else if (iconName === "upload") {
            ctx.beginPath()
            ctx.moveTo(12, 15); ctx.lineTo(12, 4)
            ctx.moveTo(8, 8); ctx.lineTo(12, 4); ctx.lineTo(16, 8)
            ctx.moveTo(4, 18); ctx.lineTo(4, 20); ctx.lineTo(20, 20); ctx.lineTo(20, 18)
            ctx.stroke()
        } else if (iconName === "trash") {
            ctx.beginPath()
            ctx.moveTo(4, 6); ctx.lineTo(20, 6)
            ctx.moveTo(9, 6); ctx.lineTo(9, 4); ctx.lineTo(15, 4); ctx.lineTo(15, 6)
            ctx.moveTo(6, 6); ctx.lineTo(7, 20); ctx.lineTo(17, 20); ctx.lineTo(18, 6)
            ctx.stroke()
        } else if (iconName === "check") {
            ctx.beginPath()
            ctx.moveTo(5, 12.5); ctx.lineTo(9.5, 17); ctx.lineTo(19, 7.5)
            ctx.stroke()
        }

        ctx.restore()
    }
}
