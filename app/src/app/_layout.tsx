import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAutoBackup, useWeatherRefresh } from '../store/hooks';
import { C } from '../ui/theme';

function Background() { useAutoBackup(); useWeatherRefresh(); return null; }

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Background />
      <Stack screenOptions={{ headerStyle: { backgroundColor: C.bg }, headerTintColor: C.green, headerTitleStyle: { color: C.text }, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="plant/[id]" options={{ title: 'Plant' }} />
        <Stack.Screen name="import" options={{ title: 'Import from Claude' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings & backup' }} />
        <Stack.Screen name="spots" options={{ title: 'Balcony spots' }} />
        <Stack.Screen name="supplies" options={{ title: 'Supplies' }} />
        <Stack.Screen name="vacation" options={{ title: 'Vacation plan' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
