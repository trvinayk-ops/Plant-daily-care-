# Tasks: Balcony Garden plant care app

**Input**: spec.md, plan.md, data-model.md, contracts/
`[P]` = can run in parallel (different files). `[USn]` = user story from spec.md.

## Phase 1: Setup
- [x] T001 Create Expo SDK 58 + expo-router TypeScript project in `app/`
- [x] T002 [P] Dependencies: zustand, async-storage, image-picker, image-manipulator, file-system, document-picker, sharing, notifications, auth-session, idb-keyval, zod
- [x] T003 [P] Vitest for `src/core` (`npm test`)
- [x] T004 [P] Theme and shared UI components in `src/ui/`

## Phase 2: Foundations
- [x] T005 Domain types `src/core/types.ts`
- [x] T006 [P] Dates and Indian seasons `src/core/dates.ts`, `src/core/season.ts` + tests
- [x] T007 Zustand store with persistence `src/store/store.ts`
- [x] T008 [P] Photo store adapters `src/services/photos.ts` (files) / `photos.web.ts` (IndexedDB)
- [x] T009 [P] Library of 40 Indian balcony plants `src/data/plants.ts`; family + generic defaults
- [x] T010 Care matching species > genus > family > generic `src/core/match.ts` + tests

## Phase 3: US1 Add plants (Claude import + manual) (P1)
- [x] T011 Import bundle schema, parser and apply `src/core/bundle.ts` + tests
- [x] T012 Bundle generator for Claude `tools/make_bundle.py` + sample `examples/sample-import.balcony.json`
- [x] T013 Import screen: pick file or paste, preview, import (`src/app/import.tsx`)
- [x] T014 In-app camera + gallery + share photo out `src/services/camera.ts`, `files.ts`
- [x] T015 Add-plant screen with library search (English/Hindi names) (`src/app/(tabs)/add.tsx`)
- [x] T016 Plant detail: care sheet, schedule editor, health, journal, photos (`src/app/plant/[id].tsx`)
- [x] T017 My plants list with spot filter and badges

## Phase 4: US2 Today dashboard (P1)
- [x] T018 Scheduler `computeToday()` + tests (due, overdue, snooze, winter pause, treatments, checks)
- [x] T019 [P] Open-Meteo client + weather rules + tests
- [x] T020 Today screen: grouped tasks, Done / Later, "All done", weather banner, next 3 days, seasonal tip

## Phase 5: US3 Diagnose (P1)
- [x] T021 Claude `health` section -> diagnosis, check task, treatment task (in T011)
- [x] T022 [P] Issues knowledge base (20 problems) + symptom ranker + tests
- [x] T023 Diagnose screen: photo, share to Claude, symptom chips, results, save + schedule treatment

## Phase 6: US4 Backup (P2)
- [x] T024 Backup build/parse with photos + test `src/store/backup.ts`
- [x] T025 Drive client (appDataFolder, dated copies, prune to 5) `src/services/drive.ts`
- [x] T026 Google sign-in, settings UI, daily auto backup on app open `src/services/google.ts`, `src/store/hooks.ts`
- [x] T027 Export/restore backup file via share sheet (works in Expo Go without Google setup)
- [ ] T028 Owner creates Google OAuth client IDs; verify Drive sign-in on web and in a dev build

## Phase 7: US5 Extras (P2/P3)
- [x] T029 Spots with direction and sun hours; light-mismatch warning on plant page
- [x] T030 Daily reminder notification (mobile)
- [x] T031 Vacation plan (day-by-day checklist, share as text)
- [x] T032 Supplies tracker + shopping list (low stock + products from open diagnoses)
- [x] T033 Seasonal tips and checklist; pet-toxicity badges

## Phase 8: Polish and delivery
- [x] T034 Type-check, unit tests (21), web export build, headless smoke test of import -> Today -> plant
- [x] T035 README with local run steps
- [ ] T036 Run on owner's phone via Expo Go from their computer; feedback round
- [ ] T037 First real Claude import from owner's photos
- [ ] T038 Push to private GitHub repo `plant-care`
- [ ] T039 Android APK via EAS (needs owner's free Expo account) and/or host the web build
