# Balcony Garden 🌿

A plant care app for a small apartment balcony in India. One codebase runs as a **web app** and as an
**Android / iOS app**.

- **Today**: what to water, feed (manure), spray (pesticide), clean (leaf shampoo), prune and repot today,
  adjusted for Indian seasons and local rain/heat.
- **Import from Claude**: upload plant photos to your Claude project, get one `.balcony.json` file back
  with photos, identification, full care plan and health check, and import it in one go.
- **Camera**: take plant photos in the app and share them to Claude.
- **Diagnose**: Claude's health checks plus an offline symptom checker with actions and treatment schedules.
- **Extras**: balcony spots with sun hours, daily reminder, vacation checklist, supplies and shopping list,
  seasonal tips, pet-toxicity flags, plant journal with photos.
- **Backup**: automatic daily backup to your Google Drive, or a single backup file you can save anywhere.

Spec kit: [`.specify/memory/constitution.md`](.specify/memory/constitution.md) and
[`specs/001-plant-care-app/`](specs/001-plant-care-app/) (spec, plan, research, data model, contracts, tasks).

## Run it on your phone (local)

You need: a computer with [Node.js 20+](https://nodejs.org) and your phone on the **same Wi-Fi**.

1. Install **Expo Go** on your phone (Play Store / App Store).
2. On the computer:
   ```bash
   cd plant-care/app
   npm install
   npx expo start
   ```
3. Scan the QR code: Android with the Expo Go app, iPhone with the Camera app.
   If the phone can't connect (office Wi-Fi, firewall), run `npx expo start --tunnel` instead.

Web version on the computer: `npx expo start --web` (or press `w` in the terminal).

## Add plants with Claude

1. Take photos (whole plant + close-ups of leaves and any problem). In the app: **Add → Take photo →
   Share photo**, or use your normal camera.
2. Upload them to your Claude project and ask: *"Make a Balcony Garden import file for these plants."*
3. Download the `.balcony.json` file Claude attaches.
4. In the app: **More → Import from Claude → Choose import file**. Done.

Format: [`specs/001-plant-care-app/contracts/import-bundle.md`](specs/001-plant-care-app/contracts/import-bundle.md).
Claude builds files with `python3 tools/make_bundle.py analysis.json out.balcony.json`.

## Google Drive backup

Without any setup: **Settings → Export backup** and choose *Drive* in the share sheet.

For automatic backups, create free Google OAuth client IDs:
1. [Google Cloud Console](https://console.cloud.google.com/) → new project → **APIs & Services → Library** →
   enable **Google Drive API**.
2. **OAuth consent screen**: External, add yourself as a test user, scope `.../auth/drive.appdata`.
3. **Credentials → Create OAuth client ID**:
   - *Web application*: authorised JavaScript origin `http://localhost:8081` (and your web host later).
   - *Android*: package `com.vinay.balconygarden` + your SHA-1 (for a development/EAS build).
   - *iOS*: bundle ID `com.vinay.balconygarden`.
4. Create `app/.env`:
   ```
   EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=xxxx.apps.googleusercontent.com
   EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=xxxx.apps.googleusercontent.com
   EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=xxxx.apps.googleusercontent.com
   ```
5. **Settings → Connect Google Drive**. Backups go to a private app folder in your Drive (last 5 kept).

Note: Google sign-in does not work inside Expo Go; use the web app or a development build
(`npx eas-cli build --profile development`) for automatic Drive backup on the phone.

## Development

```bash
cd app
npm test          # unit tests for scheduling, seasons, weather, library, symptoms, import, backup
npm run typecheck
npm run build:web # static web build in app/dist
```
