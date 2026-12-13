import { Platform } from 'react-native';
import * as Google from 'expo-auth-session/providers/google';
import { refreshAsync } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { DRIVE_SCOPE } from './drive';

WebBrowser.maybeCompleteAuthSession();

/** OAuth client IDs (free) from Google Cloud Console. Set in app/.env, see README. */
export const GOOGLE_IDS = {
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
};

export function googleConfigured(): boolean {
  if (Platform.OS === 'web') return !!GOOGLE_IDS.webClientId;
  if (Platform.OS === 'android') return !!GOOGLE_IDS.androidClientId;
  return !!GOOGLE_IDS.iosClientId;
}

export function useGoogleDriveAuth() {
  return Google.useAuthRequest({
    webClientId: GOOGLE_IDS.webClientId ?? 'not-configured',
    androidClientId: GOOGLE_IDS.androidClientId ?? 'not-configured',
    iosClientId: GOOGLE_IDS.iosClientId ?? 'not-configured',
    scopes: [DRIVE_SCOPE, 'email'],
    extraParams: { access_type: 'offline', prompt: 'consent' },
  });
}

/** Refresh an access token (native code flow gives a refresh token; web needs to sign in again). */
export async function refreshGoogleToken(refreshToken: string): Promise<{ accessToken: string; expiresAt: number }> {
  const clientId = (Platform.OS === 'android' ? GOOGLE_IDS.androidClientId : Platform.OS === 'ios' ? GOOGLE_IDS.iosClientId : GOOGLE_IDS.webClientId) ?? '';
  const r = await refreshAsync({ clientId, refreshToken }, Google.discovery);
  return { accessToken: r.accessToken, expiresAt: Date.now() + (r.expiresIn ?? 3600) * 1000 };
}
