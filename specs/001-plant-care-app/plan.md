# Implementation Plan: Balcony Garden plant care app

**Branch**: `001-plant-care-app` | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

## Summary
A local-first plant care app for an Indian apartment balcony. One Expo (React Native + React Native
Web) codebase ships web, Android and iOS, and runs on the owner's phone from their computer via Expo Go.
Plant identification, web care research and diagnosis happen in the owner's Claude project: the owner
uploads photos, Claude returns one **import bundle** (photos + details), and the app imports it in one
go. A built-in library of common Indian balcony plants and an offline symptom checker cover manual use.
A pure scheduling core computes today's tasks, adjusted for Indian seasons and free Open-Meteo weather.
Data is backed up to the owner's Google Drive (auto, daily) or exported as a file.

## Technical context
| Item | Choice |
|---|---|
| Language | TypeScript 5 (strict) |
| App framework | Expo SDK 54+ with expo-router (file-based routes), React Native Web for the web build |
| State and storage | zustand + persist to AsyncStorage (localStorage on web); photos via a `PhotoStore` adapter (expo-file-system on native, IndexedDB on web) |
| Images | expo-image-picker (camera + gallery), expo-image-manipulator (resize to 1280 px, JPEG 0.7) |
| Plant ID, care research, diagnosis | Claude in the owner's project -> import bundle (`contracts/import-bundle.md`), validated with zod |
| Offline care data | Built-in library (`src/data/plants.ts`, 40 plants) + family and generic defaults |
| Offline diagnosis | Symptom checker (`src/data/issues.ts`, `src/core/symptoms.ts`) |
| Camera | expo-image-picker camera + gallery; expo-sharing to send photos out |
| Weather | Open-Meteo forecast API (free, no key) |
| Reminders | expo-notifications (local daily notification, mobile only) |
| Backup | Google Drive REST v3, `drive.appdata` scope, OAuth via expo-auth-session |
| Testing | Vitest for the pure core (`src/core`), TypeScript type-check for the app |
| Targets | Web (static export, any static host), Android (Expo Go / EAS APK), iOS (Expo Go) |
| Constraints | Offline-first; no server; no API keys or paid services |

## Constitution check
- I Daily usefulness: Today is the home screen. PASS
- II India context: seasons, products, cocopeat mixes in library. PASS
- III Local-first: device storage, Drive backup only. PASS
- IV One codebase: Expo for all three targets. PASS
- V AI replaceable: AI work arrives as a versioned file format, so any tool (or a person) can produce it; the app works without it. PASS
- VI Testable core: scheduler, seasons, weather adjustment, symptom ranking, library matching are pure and unit-tested. PASS
- VII Ask first: no paid services; Google OAuth client IDs are the owner's own (free), documented in README. PASS

## Project structure
```
plant-care/
├── .specify/memory/constitution.md
├── specs/001-plant-care-app/       spec, plan, research, data-model, contracts, quickstart, tasks
└── app/                            Expo project
    ├── src/app/                    expo-router screens
    │   ├── _layout.tsx             stack + auto-backup and weather hooks
    │   ├── (tabs)/index.tsx        Today
    │   ├── (tabs)/plants.tsx       My plants
    │   ├── (tabs)/add.tsx          Add plant (camera, share photo, library)
    │   ├── (tabs)/diagnose.tsx     Symptom checker (+ share photo to Claude)
    │   ├── (tabs)/more.tsx         Links + seasonal checklist
    │   ├── plant/[id].tsx          Plant detail (care sheet, schedule editor, health, journal)
    │   ├── import.tsx              Import from Claude
    │   ├── settings.tsx            Drive backup, backup file, weather, reminder
    │   └── spots / supplies / vacation
    ├── src/core/                   pure logic + tests (schedule, season, weather, symptoms, match, bundle, vacation)
    ├── src/data/                   plant library, family defaults, issues KB, seasonal tips
    ├── src/services/               camera, photos (native/web), files (native/web), weather, drive, google, notifications
    ├── src/store/                  zustand store + persistence + backup serialisation
    └── src/ui/                     shared components and theme
```

## Key design decisions
1. **Scheduling**: each plant has per-task intervals (days) and a last-done date. Due date =
   last done + interval (season-specific for water/fertilise). A task is due when due date <=
   today; overdue days shown. Snooze moves a per-task `snoozedUntil`. Weather modifies only
   outdoor watering: rain >= 5 mm today or >= 10 mm yesterday postpones; max temp >= 38 C
   shortens interval by 1 day (min 1). Fertilising pauses in winter for plants flagged
   `dormantInWinter`.
2. **Seasons (India)**: Summer Mar to May, Monsoon Jun to Sep, Post-monsoon Oct to Nov (uses
   summer values), Winter Dec to Feb. Configurable later.
3. **Care data without AI**: exact match on scientific name, then genus, then family default,
   then generic default. The sheet records which level matched so the UI can say "general care
   for the Araceae family, please review".
4. **Diagnosis**: Claude's `health` section in a bundle becomes a saved `Diagnosis` with a check task
   and optional treatment task; the offline symptom checker scores issues in `issues.ts` by matched
   symptoms and season and saves the same shape.
5. **Backup format**: one JSON file `balcony-garden-backup.json` (schema version, exported at,
   all entities, photos as base64) in the Drive appDataFolder; previous version kept as
   `balcony-garden-backup-<date>.json` (last 5).
6. **No server, no keys**: Claude works in the owner's project; the app only reads the file. A future
   direct-API mode could produce the same bundle in-app.
7. **Local run**: `npx expo start` on the owner's computer, Expo Go on the phone (same Wi-Fi, or
   `--tunnel`). Google sign-in for Drive needs a development build or the web app; in Expo Go the
   backup file can be shared to the Google Drive app.

## Complexity tracking
| Risk | Mitigation |
|---|---|
| Library coverage limited (40 plants) | Claude bundles carry full care; family and generic defaults; editable schedule |
| Bundle files with many photos get large | Photos resized to 1280 px JPEG (~150 KB each) |
| Web Google tokens expire after 1 h with no refresh | Auto backup on web runs while signed in; mobile primary for auto backup |
| Browser storage limits for photos | IndexedDB, photos resized to 1280 px |
