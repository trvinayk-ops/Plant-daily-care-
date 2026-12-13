import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

/** Take a photo (camera) or pick one (gallery), resized to <=1280 px JPEG, returned as a data URL. */
export async function getPhoto(source: 'camera' | 'library'): Promise<string | null> {
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) throw new Error('Camera permission is needed to take plant photos.');
  }
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.8, allowsEditing: false };
  const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (res.canceled || !res.assets?.length) return null;
  const a = res.assets[0];
  const longest = Math.max(a.width || 0, a.height || 0);
  const actions = longest > 1280 ? [a.width >= a.height ? { resize: { width: 1280 } } : { resize: { height: 1280 } }] : [];
  const out = await manipulateAsync(a.uri, actions, { compress: 0.72, format: SaveFormat.JPEG, base64: true });
  return 'data:image/jpeg;base64,' + out.base64;
}
