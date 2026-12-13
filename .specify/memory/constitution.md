# Balcony Garden Constitution

Guiding principles for every spec, plan and task in this repository.

## I. Daily usefulness first
The app exists to answer one question each morning: *"What do my plants need today?"*
Every feature must either feed that answer (better schedules, better plant data) or make
acting on it easier. Features that do neither are deferred.

## II. Small apartment garden context (India)
Defaults assume a balcony or windowsill garden in an Indian apartment: pots and grow bags,
cocopeat-based mixes, limited sun hours, Indian seasons (summer, monsoon, winter), and products
that are easy to buy locally (vermicompost, neem oil, cow-dung manure, mustard cake, etc.).
Units are metric; the time zone is the device's (Asia/Kolkata by default).

## III. Local-first, user-owned data
All plant data lives on the device and works offline. Cloud is only used for
(a) AI lookups the user triggers and (b) backups to the user's own Google Drive.
No account on our side, no analytics, no ads.

## IV. One codebase, every screen
A single TypeScript codebase (Expo / React Native + React Native Web) ships the web app,
Android app and iOS app. Platform-specific code is isolated behind small adapters.

## V. AI is advisory and replaceable
Plant identification, disease diagnosis and care lookups go through a provider interface
on a small server so API keys never ship inside the app. Every AI answer shows its confidence
and sources, can be edited by the user, and the app keeps working (demo/manual mode) when no
provider is configured.

## VI. Testable core
Scheduling logic (what is due today) is pure, deterministic and covered by unit tests.
The UI is thin over that core.

## VII. Ask before cost or credentials
Paid APIs, new third-party accounts and anything needing the owner's credentials are
proposed and approved before use.

**Version**: 1.0.0 | **Ratified**: 2026-12-13 | **Last amended**: 2026-12-13
