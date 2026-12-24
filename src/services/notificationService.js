import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const ANDROID_CHANNEL_ID = 'kisora-reminders';

// Show scheduled reminders cleanly when the app is in the foreground
try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
} catch (error) {
  console.warn('[notifications] Could not register handler:', error);
}

export async function ensureAndroidNotificationChannel() {
  if (Platform.OS !== 'android') return;
  try {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Kisora Task Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: 'default',
      description: 'Optional local reminders for preparing documents and scheme tasks.',
    });
  } catch (error) {
    console.warn('[notifications] Failed creating Android channel:', error);
  }
}

/**
 * Returns { status: 'granted' | 'denied' | 'undetermined' | 'unavailable', canAskAgain: boolean }.
 */
export async function getNotificationPermissionState() {
  try {
    const res = await Notifications.getPermissionsAsync();
    const status = res?.granted
      ? 'granted'
      : res?.status === 'denied'
        ? 'denied'
        : 'undetermined';
    return {
      status,
      canAskAgain: res?.canAskAgain !== false,
    };
  } catch {
    return { status: 'unavailable', canAskAgain: false };
  }
}

/**
 * Explicitly asks the OS for notification permission.
 * Never throws; returns the normalized permission state.
 */
export async function requestNotificationPermission() {
  try {
    await ensureAndroidNotificationChannel();
    const current = await Notifications.getPermissionsAsync();
    if (current?.granted) {
      return { status: 'granted', canAskAgain: true };
    }
    const requested = await Notifications.requestPermissionsAsync();
    const status = requested?.granted
      ? 'granted'
      : requested?.status === 'denied'
        ? 'denied'
        : 'undetermined';
    return {
      status,
      canAskAgain: requested?.canAskAgain !== false,
    };
  } catch {
    return { status: 'unavailable', canAskAgain: false };
  }
}

/**
 * Schedules a one-time local notification for `remindAt` (Date or ISO string).
 * Returns the scheduled notificationId string, or null if unable to schedule.
 */
export async function scheduleLocalReminder({ title, body, remindAt, data = {} }) {
  try {
    await ensureAndroidNotificationChannel();
    const triggerDate = remindAt instanceof Date ? remindAt : new Date(remindAt);
    if (Number.isNaN(triggerDate.getTime()) || triggerDate.getTime() <= Date.now()) {
      return null;
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: 'default',
        data,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
      },
    });
    return notificationId || null;
  } catch (error) {
    console.warn('[notifications] Failed scheduling reminder:', error);
    return null;
  }
}

export async function cancelLocalReminder(notificationId) {
  if (!notificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.warn('[notifications] Failed cancelling reminder:', error);
  }
}

export async function cancelAllLocalReminders() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.warn('[notifications] Failed cancelling all reminders:', error);
  }
}
