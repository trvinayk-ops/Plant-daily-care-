# Feature Specification: Balcony Garden plant care app

**Feature branch**: `001-plant-care-app`
**Created**: 2026-12-13
**Status**: Draft v2 (owner direction 2026-12-13: Claude does the scans through an import file; build and run locally first)
**Input**: "Ability to upload any plant pic; look up full care details from the web (soil or
cocopeat mix, watering, pesticide, manure, repotting, environment, pruning); diagnose issues
from a photo and suggest actions; a daily view of which plants to water, repot, feed, spray
or prune; other useful features for a small apartment garden; web and mobile apps; auto
backup to Google Drive."

Items marked **[GUESS]** are assumptions made while the owner was away; items marked
**[NEEDS CLARIFICATION]** need an answer before that part ships.

## User scenarios and testing

### User story 1: Add plants from photos, analysed by Claude (Priority: P1)
I take plant photos with the app's camera (or my phone camera) and upload them to my Claude project.
Claude identifies each plant, researches its care on the web for an Indian apartment balcony and checks
its health, then gives me **one import file** (`.balcony.json`) with the photos and all details. In the
app I tap **Import from Claude**, pick the file, and every plant is added (or updated) in one go with:
common and scientific name, confidence and alternatives, ideal potting mix (soil / cocopeat / compost /
perlite), pot size, season-wise watering, recommended manure and how often, recommended pesticide and
how often, leaf cleaning (shampoo), repotting and pruning frequency and how-to, light, temperature and
humidity it likes, maintenance tips, pet toxicity, sources, and any health problems.

I can also add a plant by hand: take a photo, pick it from the built-in library of common Indian balcony
plants (English or Hindi names), or save it with general care and import Claude's care file later.

**Why P1**: everything else (daily tasks, diagnosis history) hangs off a saved plant.

**Acceptance scenarios**
1. **Given** a Claude import file with 3 plants and photos, **when** I import it, **then** 3 plants
   appear with photos, care sheets and schedules, and the app reports "3 new, 0 updated".
2. **Given** I import a newer file for the same plants (same `ref`), **then** they are updated, not duplicated.
3. **Given** a file that is not a Balcony Garden import, **then** I see a clear error and nothing changes.
4. **Given** I take a photo in the app, **when** I tap *Share photo*, **then** the share sheet opens so I
   can send it to the Claude app or save it for upload.
5. **Given** no import file, **when** I add "pudina" from the library, **then** it is saved with mint care.

### User story 2: Today dashboard (Priority: P1)
When I open the app it shows *Today*: grouped lists of plants to **water**, **feed (manure)**,
**spray (pesticide / leaf shampoo)**, **prune**, **repot** and **check** (follow-up on a
diagnosed problem). Overdue items are highlighted. One tap marks a task done (logs it and
reschedules); I can also snooze (1 day) or skip.

**Acceptance scenarios**
1. **Given** a plant watered every 2 days that was last watered 2 days ago, **when** I open the
   app, **then** it appears under *Water today*.
2. **Given** I mark it done, **then** it disappears from today and next appears in 2 days.
3. **Given** it is raining today or rained heavily yesterday (weather on), **then** outdoor
   plants' watering is postponed with a "rain" note. **Given** a heat wave (>= 38 C), watering
   intervals for outdoor plants shorten.
4. **Given** it is monsoon/winter, **then** watering intervals use the plant's seasonal values.

### User story 3: Diagnose a problem (Priority: P1)
**With Claude (best):** I upload a close-up photo of the problem to my Claude project. Claude returns
an import file whose `health` section lists the likely problems with likelihood, visible signs,
actions (now / this week / prevention), products available in India, a re-check date and an optional
treatment schedule (e.g. neem spray every 6 days for 3 weeks). Importing it saves the diagnosis to the
plant journal and adds *Check* and treatment tasks to Today.

**Offline quick check:** in the app I tick what I see (e.g. "white cottony clusters on stems") and get
ranked likely causes with the same action format; I can save it and schedule the treatment.

**Acceptance scenarios**
1. **Given** an import file with `health.status = "sick"` and a treatment, **then** the plant shows the
   diagnosis, a check task appears on the re-check date and the treatment appears in Today until it ends.
2. **Given** I tick "white cottony clusters", **then** the top result is mealybugs with actions such as
   isolating the plant, wiping with alcohol and neem oil spray every 5 to 7 days.

### User story 4: Auto backup to Google Drive (Priority: P2)
I connect my Google account once. The app then backs up all plants, logs and photos to a
private app folder in my Drive automatically (once a day when the app is opened and something
changed) and I can restore on a new phone or in the web app.

**Acceptance scenarios**
1. **Given** Drive is connected and data changed, **when** 24 h have passed since the last
   backup, **then** a backup is uploaded silently and "Last backup" updates.
2. **Given** a fresh install, **when** I connect Drive and tap *Restore*, **then** all plants and
   history come back.
3. **Given** I disconnect Drive, **then** no further uploads happen.

### User story 5: Apartment-garden extras (Priority: P2/P3)
- **Spots** (P2): define balcony spots with direction and sun hours; the app warns if a plant's
  light needs do not match its spot.
- **Daily reminder** (P2): a notification at a time I choose (default 8:00 AM) summarising
  today's tasks (mobile).
- **Weather-aware watering** (P2): uses free weather data for my city.
- **Garden journal** (P2): every action, note, photo and diagnosis per plant, with a growth
  photo timeline.
- **Vacation mode** (P3): for a trip of N days, produce a printable/shareable care checklist for
  a neighbour or house help, and tips (wick watering, grouping pots, moving out of direct sun).
- **Supplies tracker** (P3): track cocopeat, vermicompost, neem oil, etc.; low-stock items and
  what recommended care needs feed a shopping list.
- **Seasonal tips** (P3): short tips for the current Indian season (pre-monsoon drainage
  checks, winter feeding pause, summer shade net).
- **Pet safety flag** (P3): highlight plants toxic to cats/dogs.

### Edge cases
- Photo is not a plant, is blurry, or shows several plants: ask for a better photo; let me pick.
- AI returns no confident match: show alternatives and manual entry.
- Plant added with an unknown last-watered date: assume today and say so.
- Many tasks overdue after a long gap: group as "Overdue" and allow "mark all watered".
- Device clock/time zone change: tasks are computed from local calendar dates.
- Backup conflict (two devices): newest backup wins; the older one is kept as a dated file.
- Photos are large: compress to ~1280 px JPEG before upload and storage.

## Requirements

### Functional requirements
- **FR-001** Users MUST be able to take plant photos with the in-app camera (mobile) or choose
  from the gallery / file upload (web), and share a photo out (to upload it to Claude).
- **FR-002** The system MUST import a Claude import bundle (contracts/import-bundle.md) from a file
  or pasted text, adding or updating all plants in it in one go, with photos.
- **FR-003** Each plant MUST have a care sheet (from the bundle, else the built-in library) with: potting mix (soil / cocopeat
  / compost / perlite parts), pot size and drainage, watering interval per season (summer,
  monsoon, winter) and how to tell it needs water, manure/fertiliser recommendation and
  interval, pesticide recommendation and preventive interval, leaf-cleaning (shampoo) interval,
  repot interval, pruning interval and how-to, light, temperature and humidity, common pests and
  diseases, toxicity, and source links.
- **FR-004** Users MUST be able to edit any care value; edits drive the schedule.
- **FR-005** The system MUST compute, for the local date, the list of due and overdue tasks per
  type (water, fertilise, pest-spray, leaf-clean, prune, repot, check).
- **FR-006** Users MUST be able to mark tasks done, snooze or skip; each action is logged.
- **FR-007** The system MUST record diagnoses from Claude bundles and offer an offline symptom checker,
  each with ranked causes, signs observed, actions (immediate / this week / prevention), product suggestions
  available in India, organic alternatives and a re-check date.
- **FR-008** Diagnoses MUST be saved to the plant journal and MAY create follow-up and treatment
  tasks.
- **FR-009** The system MUST work fully offline except weather and Drive backup.
- **FR-010** The system MUST back up to the user's Google Drive app-data folder automatically
  (at most daily, only when data changed) and on demand, and restore from it.
- **FR-011** The system MUST ship as a web app and as Android/iOS apps from one codebase.
- **FR-012** The app MUST NOT need any paid API or API key; plant analysis happens in the owner's
  Claude project (their Claude plan) and reaches the app as a file.
- **FR-016** The app MUST run locally on the owner's phone from their computer (Expo Go, same Wi-Fi)
  before any store or cloud deployment.
- **FR-013** The system SHOULD adjust outdoor watering using local weather (rain, heat).
- **FR-014** The system SHOULD send a daily reminder notification on mobile.
- **FR-015** The system SHOULD support spots, vacation checklist, supplies and seasonal tips
  (User story 5).

### Key entities
- **Plant**: nickname, species, photo(s), spot, indoor/outdoor, pot size, date added, care
  profile, last-done date per task type, status (active/archived).
- **CareProfile**: the care sheet (FR-003) plus intervals in days used by the scheduler.
- **Spot**: name, direction, sun hours, indoor/outdoor.
- **CareLog**: plant, task type, date, action (done/skipped/snoozed), note, photo.
- **Diagnosis**: plant, photo, note, ranked issues, actions, follow-up date, resolved flag.
- **Supply**: name, quantity, unit, low-stock threshold.
- **Settings**: city/coordinates, reminder time, weather on/off, server URL, Drive connection,
  last backup time.

## Success criteria
- **SC-001** Importing a Claude file with 10 plants takes under 1 minute in the app.
- **SC-002** Opening the app shows today's tasks in under 2 seconds, offline.
- **SC-003** Marking all of a typical morning's tasks done (10 plants) takes under 30 seconds.
- **SC-004** A restore on a new device recovers 100% of plants and logs.
- **SC-005** The owner uses Today on most days of a month without needing to check a plant
  elsewhere (qualitative).

## Assumptions and open questions
- **[GUESS]** Single user (Vinay), no sharing or multi-user sync beyond Drive backup.
- **[GUESS]** English UI. **[NEEDS CLARIFICATION]** Hindi or another language wanted?
- **DECIDED (owner, 2026-12-13)**: Claude does identification, care research and diagnosis in the
  owner's Claude project, using their Claude plan. Output is one import file per batch of photos
  (photos + all details) that the app imports in one go. No API keys, no Pl@ntNet.
- **DECIDED (owner, 2026-12-13)**: build and run locally first (phone via Expo Go); push to the private
  GitHub repo `plant-care` later.
- **[NEEDS CLARIFICATION]** Google Cloud OAuth client IDs for Drive auto backup must be created by the
  owner (free). Until then, the backup file can be saved to Drive from the share sheet.
- **[GUESS]** City for weather defaults to the device location, else Bengaluru until set.
- **[GUESS]** Mobile builds distributed privately (Expo Go / APK), not on app stores, for now.
