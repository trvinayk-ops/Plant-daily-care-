/** Google Drive v3 backup to the hidden appDataFolder (scope drive.appdata). */
export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const NAME = 'balcony-garden-backup.json';
const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';
const KEEP_COPIES = 5;

export class DriveAuthError extends Error {}

async function call(token: string, url: string, init: RequestInit = {}): Promise<Response> {
  const r = await fetch(url, { ...init, headers: { Authorization: `Bearer ${token}`, ...(init.headers ?? {}) } });
  if (r.status === 401 || r.status === 403) throw new DriveAuthError('Google sign-in expired. Please connect Google Drive again.');
  if (!r.ok) throw new Error(`Google Drive error ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r;
}

interface DriveFile { id: string; name: string; modifiedTime: string }
async function list(token: string): Promise<DriveFile[]> {
  const q = encodeURIComponent("name contains 'balcony-garden-backup' and trashed = false");
  const r = await call(token, `${API}/files?spaces=appDataFolder&q=${q}&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime)&pageSize=50`);
  return (await r.json()).files ?? [];
}

export async function getUserEmail(token: string): Promise<string | undefined> {
  try { const r = await call(token, `${API}/about?fields=user(emailAddress)`); return (await r.json()).user?.emailAddress; } catch { return undefined; }
}

/** Upload the backup; keeps the previous version as a dated copy and prunes old copies. */
export async function uploadBackup(token: string, json: string, todayISO: string): Promise<string> {
  const files = await list(token);
  const current = files.find((f) => f.name === NAME);
  if (current) {
    const copyName = `balcony-garden-backup-${todayISO}.json`;
    if (!files.some((f) => f.name === copyName)) {
      await call(token, `${API}/files/${current.id}/copy`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: copyName, parents: ['appDataFolder'] }) });
    }
    await call(token, `${UPLOAD}/files/${current.id}?uploadType=media`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: json });
    const copies = files.filter((f) => f.name !== NAME).sort((a, b) => b.name.localeCompare(a.name));
    for (const old of copies.slice(KEEP_COPIES)) await call(token, `${API}/files/${old.id}`, { method: 'DELETE' }).catch(() => {});
    return current.id;
  }
  const boundary = 'bg' + Date.now();
  const body = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name: NAME, parents: ['appDataFolder'] })}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${json}\r\n--${boundary}--`;
  const r = await call(token, `${UPLOAD}/files?uploadType=multipart&fields=id`, { method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${boundary}` }, body });
  return (await r.json()).id;
}

export async function downloadLatestBackup(token: string): Promise<{ json: string; modifiedTime: string } | null> {
  const f = (await list(token)).find((x) => x.name === NAME);
  if (!f) return null;
  const r = await call(token, `${API}/files/${f.id}?alt=media`);
  return { json: await r.text(), modifiedTime: f.modifiedTime };
}
