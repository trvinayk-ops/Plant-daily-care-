# Research: Balcony Garden

## Plant identification, care research and diagnosis
- **Decision (owner, 2026-12-13)**: Claude, in the owner's Claude project, using their Claude plan.
  The owner uploads photos; Claude identifies, researches care on the web for Indian balcony
  conditions, assesses health and returns one import bundle (`contracts/import-bundle.md`).
- **Why**: best identification and India-specific care quality without API keys or extra billing; one
  file imports everything at once; works the same for 1 or 20 plants.
- **Considered**: Pl@ntNet free API (identify + limited disease list; care data not included),
  Anthropic API inside the app (one-tap, but needs an API key billed separately from claude.ai),
  Kindwise Plant.id (paid). The bundle format leaves room to add an in-app producer later.

## Offline care data and diagnosis
- Curated library of 40 common Indian balcony and indoor plants with season-wise watering, potting
  mix, manure, pest control, pruning and repotting; family and generic fallbacks.
- Symptom checker with ~20 common balcony problems (overwatering, mealybugs, mites, leaf spot, …).

## Weather
- **Decision**: Open-Meteo forecast API, free and keyless; daily precipitation sum and max temp
  for yesterday, today and tomorrow.

## Backup
- **Decision**: Google Drive v3 with `https://www.googleapis.com/auth/drive.appdata` scope; the
  file is invisible in the Drive UI and only this app can read it. Requires the owner to create
  free OAuth client IDs (web, Android, iOS) in Google Cloud Console.
- **Alternative**: `drive.file` scope with a visible folder; choose this if the owner wants to
  see the backup file in Drive. **[NEEDS CLARIFICATION]**

## App framework
- **Decision**: Expo + expo-router. One TypeScript codebase for web, Android and iOS, testable
  in Expo Go without app store accounts.
- **Alternatives**: React PWA + Capacitor (weaker native notifications/camera), Flutter (second
  language, less web-friendly).
