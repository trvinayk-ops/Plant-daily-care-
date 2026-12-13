import { useEffect, useMemo, useRef } from 'react';
import { AppState } from 'react-native';
import { useGarden } from './store';
import { today } from '../core/dates';
import { computeToday } from '../core/schedule';
import { weatherAdjustment } from '../core/weather';
import { fetchWeather } from '../services/weather';
import { buildBackup } from './backup';
import { loadPhotoDataUrl } from '../services/photos';
import { DriveAuthError, uploadBackup } from '../services/drive';
import { refreshGoogleToken } from '../services/google';

export function useToday() {
  const plants = useGarden((s) => s.plants);
  const weather = useGarden((s) => s.weather);
  const weatherOn = useGarden((s) => s.settings.weatherOn);
  const date = today();
  return useMemo(() => {
    const adj = weatherOn ? weatherAdjustment(weather?.days, date) : undefined;
    return { date, adj, ...computeToday(plants, date, adj) };
  }, [plants, weather, weatherOn, date]);
}

/** Refresh weather at most every 3 hours while the app is open. */
export function useWeatherRefresh() {
  const { lat, lon, weatherOn } = useGarden((s) => s.settings);
  const setWeather = useGarden((s) => s.setWeather);
  const last = useRef(0);
  useEffect(() => {
    const run = () => {
      if (!weatherOn || lat == null || lon == null || Date.now() - last.current < 3 * 3600_000) return;
      last.current = Date.now();
      fetchWeather(lat, lon).then(setWeather).catch(() => { last.current = 0; });
    };
    run();
    const sub = AppState.addEventListener('change', (st) => st === 'active' && run());
    return () => sub.remove();
  }, [lat, lon, weatherOn, setWeather]);
}

export async function getDriveToken(): Promise<string> {
  const { settings, setDrive } = useGarden.getState();
  const d = settings.drive;
  if (d.accessToken && d.tokenExpiresAt && d.tokenExpiresAt > Date.now() + 60_000) return d.accessToken;
  if (d.refreshToken) {
    const t = await refreshGoogleToken(d.refreshToken);
    setDrive({ accessToken: t.accessToken, tokenExpiresAt: t.expiresAt });
    return t.accessToken;
  }
  throw new DriveAuthError('Google sign-in expired. Open Settings and connect Google Drive again.');
}

export async function backupNow(): Promise<void> {
  const st = useGarden.getState();
  const token = await getDriveToken();
  const json = await buildBackup(st, loadPhotoDataUrl);
  await uploadBackup(token, json, today());
  st.setDrive({ lastBackupAt: new Date().toISOString(), lastError: undefined });
}

/** Auto backup: when the app is opened/foregrounded, at most once a day, only if something changed. */
export function useAutoBackup() {
  const hydrated = useGarden((s) => s.hydrated);
  const running = useRef(false);
  useEffect(() => {
    if (!hydrated) return;
    const run = async () => {
      const { settings, lastChangeAt, setDrive } = useGarden.getState();
      const d = settings.drive;
      if (running.current || !d.connected || !d.autoBackup) return;
      const last = d.lastBackupAt ? Date.parse(d.lastBackupAt) : 0;
      if (Date.parse(lastChangeAt) <= last || Date.now() - last < 24 * 3600_000) return;
      running.current = true;
      try { await backupNow(); } catch (e) { setDrive({ lastError: (e as Error).message }); } finally { running.current = false; }
    };
    run();
    const sub = AppState.addEventListener('change', (st) => st === 'active' && run());
    return () => sub.remove();
  }, [hydrated]);
}
