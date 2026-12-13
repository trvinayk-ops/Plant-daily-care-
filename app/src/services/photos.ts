/** Native photo store: JPEG files in the app's document directory. Web uses photos.web.ts (IndexedDB). */
import * as FS from 'expo-file-system/legacy';

const DIR = FS.documentDirectory + 'photos/';
async function ensureDir() { const i = await FS.getInfoAsync(DIR); if (!i.exists) await FS.makeDirectoryAsync(DIR, { intermediates: true }); }
const b64 = (dataUrl: string) => dataUrl.slice(dataUrl.indexOf(',') + 1);

export async function savePhoto(id: string, dataUrl: string): Promise<void> {
  await ensureDir();
  await FS.writeAsStringAsync(DIR + id + '.jpg', b64(dataUrl), { encoding: FS.EncodingType.Base64 });
}
export async function photoUri(id: string): Promise<string | null> {
  const p = DIR + id + '.jpg'; const i = await FS.getInfoAsync(p); return i.exists ? p : null;
}
export async function loadPhotoDataUrl(id: string): Promise<string | null> {
  const p = await photoUri(id); if (!p) return null;
  return 'data:image/jpeg;base64,' + (await FS.readAsStringAsync(p, { encoding: FS.EncodingType.Base64 }));
}
export async function deletePhoto(id: string): Promise<void> { await FS.deleteAsync(DIR + id + '.jpg', { idempotent: true }); }
