import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const ID = 'daily-garden-reminder';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

/** Schedule (or cancel) one local notification every day at HH:MM. Mobile only. */
export async function scheduleDailyReminder(on: boolean, time: string, body = 'Open Balcony Garden to see what your plants need today.'): Promise<string> {
  if (Platform.OS === 'web') return 'Reminders work in the mobile app.';
  await Notifications.cancelScheduledNotificationAsync(ID).catch(() => {});
  if (!on) return 'Reminder off.';
  const perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return 'Notification permission was not granted.';
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('daily', { name: 'Daily plant care', importance: Notifications.AndroidImportance.DEFAULT });
  }
  const [hour, minute] = time.split(':').map(Number);
  await Notifications.scheduleNotificationAsync({
    identifier: ID,
    content: { title: '🌿 Your plants today', body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'daily' },
  });
  return `Reminder set for ${time} every day.`;
}
