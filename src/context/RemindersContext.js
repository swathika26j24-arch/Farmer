import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { STORAGE_KEYS } from '../constants';
import {
  cancelAllLocalReminders,
  cancelLocalReminder,
  getNotificationPermissionState,
  readStorageJSON,
  requestNotificationPermission,
  scheduleLocalReminder,
  writeStorageJSON,
} from '../services';

export const RemindersContext = createContext(null);

export function RemindersProvider({ children }) {
  const [reminders, setReminders] = useState([]);
  const [permissionState, setPermissionState] = useState({
    status: 'undetermined',
    canAskAgain: true,
  });
  const [hydrated, setHydrated] = useState(false);

  const refreshPermissionState = useCallback(async () => {
    const next = await getNotificationPermissionState();
    setPermissionState(next);
    return next;
  }, []);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      readStorageJSON(STORAGE_KEYS.REMINDERS, []),
      getNotificationPermissionState(),
    ]).then(([saved, perm]) => {
      if (mounted) {
        setReminders(Array.isArray(saved) ? saved : []);
        setPermissionState(perm);
        setHydrated(true);
      }
    });

    // Re-check permission whenever user returns from system Settings
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        getNotificationPermissionState().then((perm) => {
          if (mounted) setPermissionState(perm);
        });
      }
    });

    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (hydrated) {
      writeStorageJSON(STORAGE_KEYS.REMINDERS, reminders);
    }
  }, [reminders, hydrated]);

  const enableNotifications = useCallback(async () => {
    const next = await requestNotificationPermission();
    setPermissionState(next);
    return next;
  }, []);

  /**
   * Creates an optional local task reminder.
   * Schedules an OS notification when permission is granted; otherwise
   * saves it gracefully as an in-app task without blocking the user.
   */
  const addReminder = useCallback(
    async ({ title, note = '', schemeId = null, remindAt, askPermission = true }) => {
      const targetDate = remindAt instanceof Date ? remindAt : new Date(remindAt);
      let currentPerm = await getNotificationPermissionState();

      if (askPermission && currentPerm.status === 'undetermined') {
        currentPerm = await requestNotificationPermission();
      }
      setPermissionState(currentPerm);

      let notificationId = null;
      if (currentPerm.status === 'granted') {
        notificationId = await scheduleLocalReminder({
          title,
          body: note || 'Reminder from Kisora to check your scheme task.',
          remindAt: targetDate,
          data: { schemeId },
        });
      }

      const newReminder = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: title.trim(),
        note: note.trim(),
        schemeId,
        remindAt: targetDate.toISOString(),
        notificationId,
        scheduled: Boolean(notificationId),
        completed: false,
        createdAt: new Date().toISOString(),
      };

      setReminders((prev) =>
        [newReminder, ...prev].sort(
          (a, b) => new Date(a.remindAt).getTime() - new Date(b.remindAt).getTime()
        )
      );

      return { reminder: newReminder, permissionStatus: currentPerm.status };
    },
    []
  );

  const toggleReminderCompleted = useCallback(async (reminderId) => {
    let targetNotificationId = null;
    setReminders((prev) =>
      prev.map((item) => {
        if (item.id !== reminderId) return item;
        const nextCompleted = !item.completed;
        if (nextCompleted && item.notificationId) {
          targetNotificationId = item.notificationId;
        }
        return {
          ...item,
          completed: nextCompleted,
          notificationId: nextCompleted ? null : item.notificationId,
          scheduled: nextCompleted ? false : item.scheduled,
        };
      })
    );
    if (targetNotificationId) {
      await cancelLocalReminder(targetNotificationId);
    }
  }, []);

  const deleteReminder = useCallback(async (reminderId) => {
    let targetNotificationId = null;
    setReminders((prev) => {
      const found = prev.find((r) => r.id === reminderId);
      if (found?.notificationId) targetNotificationId = found.notificationId;
      return prev.filter((r) => r.id !== reminderId);
    });
    if (targetNotificationId) {
      await cancelLocalReminder(targetNotificationId);
    }
  }, []);

  const clearAllReminders = useCallback(async () => {
    await cancelAllLocalReminders();
    setReminders([]);
  }, []);

  const value = useMemo(
    () => ({
      reminders,
      permissionState,
      hydrated,
      refreshPermissionState,
      enableNotifications,
      addReminder,
      toggleReminderCompleted,
      deleteReminder,
      clearAllReminders,
    }),
    [
      reminders,
      permissionState,
      hydrated,
      refreshPermissionState,
      enableNotifications,
      addReminder,
      toggleReminderCompleted,
      deleteReminder,
      clearAllReminders,
    ]
  );

  return <RemindersContext.Provider value={value}>{children}</RemindersContext.Provider>;
}
