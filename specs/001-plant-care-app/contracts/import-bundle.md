# Contract: "Import from Claude" bundle (v1)

One JSON file that carries everything the app needs for one or more plants: photos, identification,
care plan, last-done dates and a health check. The owner uploads plant photos to their Claude project;
Claude analyses them and returns this file; the app imports it in one go (**Import from Claude**).

- File name: anything, conventionally `*.balcony.json`.
- Encoding: UTF-8 JSON. Photos are embedded as JPEG data URLs (max 1280 px, ~70% quality).
- Validation: `app/src/core/bundle.ts` (`BundleSchema`, zod). Unknown fields are ignored.
- Re-importing a bundle with the same `ref` **updates** that plant (new photos are added, care is replaced,
  last-done dates merged) instead of creating a duplicate.
- Any `care` field may be omitted; the app fills gaps from its built-in library (species, genus, family,
  then generic defaults).

```jsonc
{
  "format": "balcony-garden-import",      // required, exact
  "version": 1,                           // required
  "createdAt": "2026-12-13T06:00:00Z",
  "source": "Claude",
  "plants": [{
    "ref": "tulsi-railing",               // required, stable id chosen by Claude (kebab-case)
    "nickname": "Tulsi by the railing",
    "outdoor": true,                      // gets rain/sun; weather rules apply
    "spot": "West balcony",               // created if it does not exist
    "photos": [{ "data": "data:image/jpeg;base64,...", "takenOn": "2026-12-13", "caption": "..." }],
    "identification": {
      "commonName": "Tulsi (Holy basil)",  // required
      "scientificName": "Ocimum tenuiflorum",
      "family": "Lamiaceae",
      "confidence": 0.93,                  // 0..1
      "alternatives": [{ "commonName": "Sweet basil", "scientificName": "Ocimum basilicum" }],
      "notes": "Purple stems suggest Krishna tulsi."
    },
    "care": {
      "summary": "…",
      "light": "full-sun | partial-sun | bright-indirect | low-light",
      "sunHours": [6, 12],
      "temperature": "18 to 35°C", "humidity": "Average", "environment": "…",
      "pottingMix": "40% garden soil + 30% cocopeat + 30% vermicompost …",
      "potSize": "10 to 12 inch pot with drainage",
      "water":     { "summer": 1, "monsoon": 4, "winter": 3, "howTo": "…", "checkTip": "…" },   // days
      "fertilize": { "everyDays": 30, "product": "Vermicompost …", "howTo": "…", "pauseInWinter": false },
      "pest":      { "everyDays": 15, "product": "Neem oil 5 ml/L …", "howTo": "…", "commonPests": ["Mealybugs"] },
      "clean":     { "everyDays": 30, "howTo": "…" },   // or null for plants that should not be wiped
      "prune":     { "everyDays": 14, "howTo": "…" },
      "repot":     { "everyDays": 365, "howTo": "…" },  // 0 = seasonal plant, never
      "tips": ["…"],
      "toxicToPets": false,
      "sources": [{ "title": "…", "url": "https://…" }]
    },
    "lastDone": { "water": "2026-12-12" },  // optional: water, fertilize, pest, clean, prune, repot
    "health": {                              // optional
      "status": "healthy | attention | sick",
      "summary": "…",
      "issues": [{ "name": "Fungal leaf spot", "likelihood": 0.7, "signs": ["…"],
                   "actions": { "now": ["…"], "week": ["…"], "prevent": ["…"] }, "products": ["…"] }],
      "recheckInDays": 7,                    // creates a "Check on problem" task
      "treatment": { "type": "pest", "everyDays": 7, "forDays": 14, "label": "Fungicide spray (leaf spot)" }
    }
  }]
}
```

## What happens on import
| Bundle field | App effect |
|---|---|
| `photos` | Saved to the device photo store, added to the plant and its journal |
| `identification` + `care` | Plant care profile (library fills gaps) |
| `spot` | Matched by name or created |
| `lastDone` | Seeds the schedule (otherwise water is due today, long tasks count from today) |
| `health` (not healthy) | Diagnosis saved to journal; check task on `recheckInDays`; optional treatment task |

## How Claude produces a bundle (for project threads)
1. Look at each uploaded photo; identify species (with alternatives and confidence) and assess health.
2. Research care for an Indian apartment balcony (web search): cocopeat mixes, season-wise watering,
   Indian products (vermicompost, mustard cake, neem oil), pests, pruning, repotting.
3. Write `analysis.json` in the shape above, but list photos as
   `"photoFiles": [{ "path": "/mnt/project-files/uploads/hearth/<id>", "takenOn": "YYYY-MM-DD" }]`.
4. Run `python3 tools/make_bundle.py analysis.json /mnt/project-files/plant-care/imports/<name>.balcony.json`
   to resize and embed the photos, then validate with `cd app && npx vitest run` (or `parseBundle`).
5. Attach the `.balcony.json` file to the reply.

Example: [`../examples/sample-import.balcony.json`](../examples/sample-import.balcony.json)
