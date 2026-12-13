/** Web file helpers: file input for picking, downloads for "sharing". */
import * as DocumentPicker from 'expo-document-picker';

export async function pickTextFile(): Promise<{ name: string; text: string } | null> {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', '.json', 'text/plain'], multiple: false });
  if (r.canceled || !r.assets?.length) return null;
  const a = r.assets[0];
  const text = a.file ? await a.file.text() : await (await fetch(a.uri)).text();
  return { name: a.name, text };
}
function download(filename: string, href: string) {
  const el = document.createElement('a'); el.href = href; el.download = filename; document.body.appendChild(el); el.click(); el.remove();
}
export async function shareText(filename: string, text: string, mimeType = 'application/json'): Promise<void> {
  const url = URL.createObjectURL(new Blob([text], { type: mimeType })); download(filename, url); setTimeout(() => URL.revokeObjectURL(url), 5000);
}
export async function sharePhoto(filename: string, dataUrl: string): Promise<void> { download(filename, dataUrl); }
