# External API contracts

## Open-Meteo
`GET https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..&daily=precipitation_sum,temperature_2m_max&past_days=1&forecast_days=2&timezone=auto`
Geocoding: `GET https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1`.

## Google Drive (backup)
Scope `https://www.googleapis.com/auth/drive.appdata`.
- Find: `GET https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=name='balcony-garden-backup.json'&fields=files(id,name,modifiedTime)`
- Create: `POST https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart` metadata `{name, parents:['appDataFolder']}`
- Update: `PATCH https://www.googleapis.com/upload/drive/v3/files/{id}?uploadType=media`
- Download: `GET https://www.googleapis.com/drive/v3/files/{id}?alt=media`
- Before update, copy the current file to `balcony-garden-backup-YYYY-MM-DD.json` (`POST /drive/v3/files/{id}/copy`), keep the newest 5 copies.
