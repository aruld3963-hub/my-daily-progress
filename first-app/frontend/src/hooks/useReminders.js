import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/apiClient';
import { formatReminderTime, getTodayIsoDate } from '../utils/dateUtils';
import { playReminderChime } from '../utils/soundUtils';

function getStorageKey(userId, todayIso) {
  return `mdp_notified_${userId || 'anon'}_${todayIso}`;
}

function getLocalNotifiedMap(userId, todayIso) {
  try {
    const raw = localStorage.getItem(getStorageKey(userId, todayIso));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLocalNotified(userId, todayIso, key) {
  try {
    const map = getLocalNotifiedMap(userId, todayIso);
    map[key] = new Date().toISOString();
    localStorage.setItem(getStorageKey(userId, todayIso), JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Polls the Spring Boot backend for the logged-in user's due reminders,
 * keeps the in-app banner updated, and triggers deduplicated browser notifications.
 */
export function useReminders({ userId, settings, enabled, onNotifyToast }) {
  const [dueReminders, setDueReminders] = useState([]);
  const [permission, setPermission] = useState(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  const inFlightRef = useRef(false);

  // Clear due reminders whenever user logs out or switches accounts
  useEffect(() => {
    setDueReminders([]);
  }, [userId]);

  const syncPermission = useCallback(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported';
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }, []);

  const sendBrowserNotification = useCallback(
    (title, body, tag) => {
      if (typeof window === 'undefined' || !('Notification' in window)) {
        return false;
      }
      if (Notification.permission !== 'granted') {
        return false;
      }
      try {
        const notification = new Notification(title, {
          body,
          tag,
          requireInteraction: false,
        });
        notification.onclick = () => {
          window.focus();
          notification.close();
        };
        if (settings?.soundEnabled) {
          playReminderChime();
        }
        return true;
      } catch {
        return false;
      }
    },
    [settings?.soundEnabled]
  );

  const checkDueReminders = useCallback(async () => {
    if (!enabled || !userId || inFlightRef.current) return;
    inFlightRef.current = true;
    try {
      const list = await api.getDueReminders();
      setDueReminders(list);

      const todayIso = getTodayIsoDate();
      const localMap = getLocalNotifiedMap(userId, todayIso);
      const canBrowserNotify =
        settings?.browserNotificationsEnabled &&
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted';

      for (const item of list) {
        const dedupKey = `${item.taskId}_${item.reminderTime || 'none'}`;
        if (item.alreadyNotified || localMap[dedupKey]) {
          continue;
        }

        if (canBrowserNotify) {
          const sent = sendBrowserNotification(
            `Reminder: ${item.title}`,
            `Scheduled for ${formatReminderTime(item.reminderTime)}. Don't forget to complete it today!`,
            `mdp-${userId}-${todayIso}-${item.taskId}`
          );
          if (sent) {
            saveLocalNotified(userId, todayIso, dedupKey);
            await api.markReminderNotified(item.taskId);
            if (onNotifyToast) {
              onNotifyToast(`Reminder sent: ${item.title}`, 'warning');
            }
          }
        }
      }
    } catch {
      // Backend might be offline; main view displays connection error
    } finally {
      inFlightRef.current = false;
    }
  }, [enabled, userId, settings?.browserNotificationsEnabled, sendBrowserNotification, onNotifyToast]);

  useEffect(() => {
    if (!enabled || !userId) return undefined;
    checkDueReminders();
    const intervalSeconds = Math.max(10, settings?.reminderCheckIntervalSeconds || 30);
    const timerId = setInterval(checkDueReminders, intervalSeconds * 1000);
    return () => clearInterval(timerId);
  }, [enabled, userId, settings?.reminderCheckIntervalSeconds, checkDueReminders]);

  const clearLocalReminderKey = useCallback(
    (taskId) => {
      if (!userId) return;
      const todayIso = getTodayIsoDate();
      try {
        const map = getLocalNotifiedMap(userId, todayIso);
        Object.keys(map).forEach((k) => {
          if (k.startsWith(`${taskId}_`)) {
            delete map[k];
          }
        });
        localStorage.setItem(getStorageKey(userId, todayIso), JSON.stringify(map));
      } catch {
        // Safe to ignore
      }
    },
    [userId]
  );

  return {
    dueReminders,
    permission,
    syncPermission,
    requestNotificationPermission,
    sendBrowserNotification,
    checkDueReminders,
    clearLocalReminderKey,
  };
}
