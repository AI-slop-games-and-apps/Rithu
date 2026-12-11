# Rithu — Cross-Platform Material 3 Calendar

Rithu is a local-first Material 3 calendar application shipping from a single repository to:

1. **Web (GitHub Pages)** — React + TypeScript + Vite + Tailwind CSS
2. **Debian Linux (`.deb` for `amd64` & `arm64`)** — Qt 6 QML + C++20 + CMake + Ninja
3. **Android (`.apk` for `arm64-v8a` & `armeabi-v7a`)** — Same Qt 6 QML + C++20 project with 16 KB page alignment and adaptive icons

Seed color: `#006874` · Package slug: `rithu` · Reverse-DNS ID: `org.example.rithu`

## Repository Map

```text
.
├── .github/workflows/build.yml    # Unified CI: Web Pages + Debian .deb + Android .apk + Releases
├── public/rithu-icon.svg        # Canonical vector icon
├── src/
│   ├── components/                # Material 3 React UI components
│   ├── hooks/                     # State orchestration connecting UI to pure logic & services
│   ├── services/                  # Platform layer (CalendarStorageService, IcsService)
│   └── utils/                     # Pure, framework-free logic + node:test unit tests
└── qt-qml-app/
    ├── CMakeLists.txt             # Unified Debian, Android, and Qt Test build
    ├── qtquickcontrols2.conf      # Bundled Material 3 style config
    ├── src/logic/                 # Encapsulated C++20 calendar math & QObject model
    ├── src/services/              # Matching CalendarStorageService & IcsService
    ├── tests/                     # Qt Test unit tests
    ├── qml/                       # Material 3 QML views, MaterialTheme singleton, Canvas icons
    ├── packaging/                 # Debian .desktop entry & scalable hicolor SVG
    ├── debian/                    # Debian source packaging (t64 alternatives + QML modules)
    ├── android/                   # AndroidManifest.xml, adaptive icons, 5-density PNG fallbacks
    └── scripts/                   # Deterministic Debian & Android build scripts
```

## Data Flow

```text
UI (React / QML)
  └──► App Logic (src/utils/calendarMath.ts  |  src/logic/CalendarMath.cpp)
         └──► Platform Services (CalendarStorageService, IcsService)
                └──► On-Device Storage (localStorage / AppDataLocation JSON) & .ics files
```

UI components never invoke platform storage or file APIs directly. All calendar data stays on-device with zero cloud upload.

## Local Web Commands

```bash
npm install
npm test        # Run pure logic unit tests (node:test via tsx)
npm run lint    # Strict TypeScript check (tsc --noEmit)
npm run dev     # Local development server on port 3000
npm run build   # Production bundle
```
