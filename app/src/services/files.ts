/** Native file helpers: pick a text file, share a file (JSON or photo) through the system share sheet. */
import * as DocumentPicker from 'expo-document-picker';
import * as FS from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export async function pickTextFile(): Promise<{ name: string; text: string } | null> {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true, multiple: false });
  if (r.canceled || !r.assets?.length) return null;
  const a = r.assets[0];
  return { name: a.name, text: await FS.readAsStringAsync(a.uri) };
}

export async function shareText(filename: string, text: string, mimeType = 'application/json'): Promise<void> {
  const path = FS.cacheDirectory + filename;
  await FS.writeAsStringAsync(path, text);
  await Sharing.shareAsync(path, { mimeType, dialogTitle: filename });
}

export async function sharePhoto(filename: string, dataUrl: string): Promise<void> {
  const path = FS.cacheDirectory + filename;
  await FS.writeAsStringAsync(path, dataUrl.slice(dataUrl.indexOf(',') + 1), { encoding: FS.EncodingType.Base64 });
  await Sharing.shareAsync(path, { mimeType: 'image/jpeg', dialogTitle: 'Share plant photo' });
}
