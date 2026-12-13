import { useEffect, useState } from 'react';
import { Platform, Switch, Text } from 'react-native';
import { useGarden } from '../store/store';
import { backupNow, getDriveToken } from '../store/hooks';
import { buildBackup, parseBackup } from '../store/backup';
import { loadPhotoDataUrl } from '../services/photos';
import { geocodeCity } from '../services/weather';
import { scheduleDailyReminder } from '../services/notifications';
import { downloadLatestBackup, getUserEmail } from '../services/drive';
import { googleConfigured, useGoogleDriveAuth } from '../services/google';
import { pickTextFile, shareText } from '../services/files';
import { today } from '../core/dates';
import { Button, Card, Field, H2, P, Row, Screen } from '../ui/components';
import { C } from '../ui/theme';

export default function Settings() {
  const settings = useGarden((s) => s.settings);
  const { setSettings, setDrive, restoreBackup } = useGarden.getState();
  const [city, setCity] = useState(settings.city ?? '');
  const [time, setTime] = useState(settings.reminderTime);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [request, response, promptAsync] = useGoogleDriveAuth();
  const configured = googleConfigured();

  useEffect(() => {
    if (response?.type !== 'success' || !response.authentication) return;
    const a = response.authentication;
    const accessToken = a.accessToken;
    getUserEmail(accessToken).then((email) => {
      setDrive({ connected: true, accessToken, refreshToken: a.refreshToken ?? settings.drive.refreshToken, tokenExpiresAt: Date.now() + (a.expiresIn ?? 3600) * 1000, email, lastError: undefined });
      setMsg(`Connected to Google Drive${email ? ` as ${email}` : ''}.`);
    });
  }, [response]);

  async function saveCity() {
    setMsg('Looking up city…');
    const g = await geocodeCity(city).catch(() => null);
    if (!g) { setMsg('City not found.'); return; }
    setSettings({ city: g.name, lat: g.lat, lon: g.lon }); setCity(g.name); setMsg(`Weather set for ${g.name}.`);
  }
  async function run(label: string, fn: () => Promise<string | void>) {
    setBusy(true); setMsg(label + '…');
    try { const r = await fn(); setMsg(r || 'Done.'); } catch (e) { setMsg((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <Screen>
      {msg ? <Card tint={C.greenSoft}><P>{msg}</P></Card> : null}

      <Card>
        <H2>☁️ Google Drive backup</H2>
        {settings.drive.connected ? (
          <>
            <P>Connected{settings.drive.email ? ` as ${settings.drive.email}` : ''}. Backups go to a private app folder in your Drive.</P>
            <P sub>Last backup: {settings.drive.lastBackupAt ? new Date(settings.drive.lastBackupAt).toLocaleString('en-IN') : 'never'}</P>
            {settings.drive.lastError ? <P style={{ color: C.red }}>{settings.drive.lastError}</P> : null}
            <Row style={{ justifyContent: 'space-between' }}><P>Auto backup (daily, when something changed)</P><Switch value={settings.drive.autoBackup} onValueChange={(v) => setDrive({ autoBackup: v })} /></Row>
            <Row>
              <Button small title="Back up now" loading={busy} onPress={() => run('Backing up', async () => { await backupNow(); return 'Backed up to Google Drive.'; })} />
              <Button small kind="secondary" title="Restore from Drive" onPress={() => run('Restoring', async () => {
                const f = await downloadLatestBackup(await getDriveToken()); if (!f) return 'No backup found in Drive.';
                const b = parseBackup(f.json); await restoreBackup(b); return `Restored ${b.plants.length} plants from ${new Date(f.modifiedTime).toLocaleString('en-IN')}.`;
              })} />
              {!settings.drive.refreshToken ? <Button small kind="secondary" title="Reconnect" disabled={!request} onPress={() => promptAsync()} /> : null}
              <Button small kind="ghost" title="Disconnect" onPress={() => { setDrive({ connected: false, accessToken: undefined, refreshToken: undefined, tokenExpiresAt: undefined }); setMsg('Disconnected. No more uploads.'); }} />
            </Row>
            {Platform.OS === 'web' ? <P sub>On the web, Google sign-in lasts about an hour; auto backup runs while you are signed in.</P> : null}
          </>
        ) : configured ? (
          <Button title="Connect Google Drive" disabled={!request} onPress={() => promptAsync()} />
        ) : (
          <P sub>Drive sign-in needs Google OAuth client IDs (free) in app/.env. See README “Google Drive backup”. Until then, use the backup file below and save it to Drive from the share sheet.</P>
        )}
      </Card>

      <Card>
        <H2>📦 Backup file</H2>
        <P sub>Everything (plants, photos, history) in one file. Share it to the Google Drive app, WhatsApp or email.</P>
        <Row>
          <Button small kind="secondary" title="Export backup" loading={busy} onPress={() => run('Preparing backup', async () => { await shareText(`balcony-garden-backup-${today()}.json`, await buildBackup(useGarden.getState(), loadPhotoDataUrl)); })} />
          <Button small kind="secondary" title="Restore from file" onPress={() => run('Restoring', async () => { const f = await pickTextFile(); if (!f) return 'Cancelled.'; const b = parseBackup(f.text); await restoreBackup(b); return `Restored ${b.plants.length} plants.`; })} />
        </Row>
      </Card>

      <Card>
        <H2>⛅ Weather</H2>
        <Row style={{ justifyContent: 'space-between' }}><P>Adjust watering for rain and heat</P><Switch value={settings.weatherOn} onValueChange={(v) => setSettings({ weatherOn: v })} /></Row>
        <Field label="City" value={city} onChangeText={setCity} placeholder="e.g. Bengaluru" />
        <Button small kind="secondary" title="Save city" disabled={!city.trim()} onPress={saveCity} />
        <P sub>Free forecast from Open-Meteo. Rain ≥ 5 mm today or ≥ 10 mm yesterday postpones outdoor watering; 38°C+ waters a day earlier.</P>
      </Card>

      <Card>
        <H2>⏰ Daily reminder</H2>
        <Row style={{ justifyContent: 'space-between' }}><P>Remind me every morning</P><Switch value={settings.remindersOn} onValueChange={(v) => { setSettings({ remindersOn: v }); scheduleDailyReminder(v, time).then(setMsg); }} /></Row>
        <Field label="Time (24h, HH:MM)" value={time} onChangeText={setTime} placeholder="08:00" />
        <Button small kind="secondary" title="Save time" disabled={!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)} onPress={() => { setSettings({ reminderTime: time }); scheduleDailyReminder(settings.remindersOn, time).then(setMsg); }} />
      </Card>
      <Text style={{ color: C.sub, textAlign: 'center', fontSize: 12 }}>Balcony Garden 1.0 · your data stays on this device and your own Google Drive</Text>
    </Screen>
  );
}
