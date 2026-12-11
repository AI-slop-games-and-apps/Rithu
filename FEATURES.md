# Rithu Features & Cross-Platform Parity Checklist

This document tracks every screen and behavior across Web (React) and Native (Qt 6 QML on Debian & Android).

## Screens & Navigation

- **Primary Navigation Hygiene**: Primary header and mobile bottom bar contain strictly core calendar workflows. Architecture notes, version info, and license details live exclusively under **Settings → About** with a clear **Back** button.
- **Responsive Shell**:
  - Desktop (`>= 768px` / `>= 1024px`): 3-zone top bar (`Rithu` — view links — `New Event`), left sidebar with mini month calendar, category filters, selected-day schedule, and Settings button.
  - Mobile (`< 768px`): Compact top bar + Material 3 bottom navigation bar with active pill indicator.

## Calendar Views

- [x] **Month View**: 6×7 calendar grid honoring Monday or Sunday week start, today badge, category-colored event strips, overflow expansion (`+N more` → Day view), clickable events, and double-click/tap date creation.
- [x] **Week View**: 7-day hourly timeline (06:00–22:00) with all-day strip, side-by-side column layout for overlapping events, and click-slot event creation.
- [x] **Day View**: Focused single-day schedule with all-day strip, overlap column layout, Add-to-Day shortcut, and clickable hour slots.
- [x] **Agenda View**: Chronological grouped list with live search, category filter, inline icon-only star & repeat indicators to prevent narrow mobile overflow, and clear empty state.

## Event Workflows

- [x] **Create & Edit Event**: Material 3 dialog (`28px` radius) with title, date, all-day toggle, start/end times, calendar category (`Work`, `Personal`, `Focus`, `Deadlines`), recurrence (`None`, `Daily`, `Weekly`, `Monthly` + optional end date), location, and notes.
- [x] **Validation**: Rejects empty titles, titles over 120 characters, inverted end times, and repeat end dates earlier than the event date with inline error messages (no silent fallbacks).
- [x] **Event Detail Drawer**: Inspect full metadata, star/unstar, edit, duplicate, export single `.ics`, or delete.

## Settings & Data Portability

- [x] **Appearance**: Tabbed Settings (`Calendar` | `Appearance` | `About`) with `Follow System Theme & Accent`, 4 Material 3 Color Seeds (`Deep Teal`, `Slate Indigo`, `Pine Sage`, `Nordic Cobalt`), and `Dark Theme` toggle mirrored across Web and `MaterialTheme.qml`.
- [x] **Calendar Preferences**: Week start day (Monday/Sunday), 12-hour vs 24-hour time formatting, and default startup view.
- [x] **iCalendar (`.ics`) Import & Export**: RFC 5545 compliant serializer and parser with classified error reporting (`EMPTY_FILE`, `INVALID_HEADER`, `NO_EVENTS`).
- [x] **Settings → About**: App version `1.0.0`, local-first privacy summary, cross-platform target summary, MIT license, and **Back** navigation.
