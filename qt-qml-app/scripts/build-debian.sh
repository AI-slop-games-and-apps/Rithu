#!/usr/bin/env bash
set -euo pipefail

ARCH="${1:-$(dpkg --print-architecture)}"
VERSION="1.0.0"
APP_SLUG="rithu"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
BUILD_DIR="${PROJECT_DIR}/build-debian-${ARCH}"
STAGE_DIR="${BUILD_DIR}/stage"

rm -rf "${BUILD_DIR}"
mkdir -p "${BUILD_DIR}" "${STAGE_DIR}/DEBIAN"

cmake -S "${PROJECT_DIR}" -B "${BUILD_DIR}" \
  -G Ninja \
  -DCMAKE_BUILD_TYPE=Release \
  -DCMAKE_INSTALL_PREFIX=/usr

cmake --build "${BUILD_DIR}" --parallel
ctest --test-dir "${BUILD_DIR}" --output-on-failure

DESTDIR="${STAGE_DIR}" cmake --install "${BUILD_DIR}"
# Strip any static FetchContent headers/libs before packing .deb
rm -rf "${STAGE_DIR}/usr/include" "${STAGE_DIR}/usr/lib"

cat > "${STAGE_DIR}/DEBIAN/control" <<EOF
Package: ${APP_SLUG}
Version: ${VERSION}
Section: utils
Priority: optional
Architecture: ${ARCH}
Maintainer: Rithu Maintainers <maintainers@rithu.example.org>
Depends: libc6, libstdc++6, libqt6core6t64 | libqt6core6, libqt6gui6t64 | libqt6gui6, libqt6qml6, libqt6quick6, libqt6quickcontrols2-6, libqt6network6t64 | libqt6network6, qml6-module-qtquick, qml6-module-qtquick-controls, qml6-module-qtquick-dialogs, qml6-module-qtquick-layouts, qml6-module-qtquick-templates, qml6-module-qtquick-window
Description: Cross-platform Material 3 local calendar
 Rithu is a local-first Material 3 calendar application featuring Month, Week,
 Day, and Agenda views, live search, category filters, recurring schedules,
 customizable Material 3 color seeds with light/dark/system themes, and
 RFC 5545 iCalendar (.ics) import and export without cloud upload.
EOF

OUT_DEB="${BUILD_DIR}/${APP_SLUG}_${VERSION}_${ARCH}.deb"
fakeroot dpkg-deb --build "${STAGE_DIR}" "${OUT_DEB}"
echo "Built Debian package: ${OUT_DEB}"
