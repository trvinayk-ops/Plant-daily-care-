/** Web photo store: data URLs in IndexedDB. */
import { createStore, get, set, del } from 'idb-keyval';
const store = typeof indexedDB !== 'undefined' ? createStore('balcony-garden', 'photos') : undefined;

export async function savePhoto(id: string, dataUrl: string): Promise<void> { await set(id, dataUrl, store); }
export async function photoUri(id: string): Promise<string | null> { return (await get<string>(id, store)) ?? null; }
export async function loadPhotoDataUrl(id: string): Promise<string | null> { return photoUri(id); }
export async function deletePhoto(id: string): Promise<void> { await del(id, store); }
