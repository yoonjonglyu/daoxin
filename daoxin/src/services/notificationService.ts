import { Capacitor } from '@capacitor/core';
import {
  LocalNotifications,
  type LocalNotificationSchema,
} from '@capacitor/local-notifications';
import type { NotificationSettings } from '../types/config';
import type { Language } from '../utils/i18n';

export const NOTIFICATION_CHANNEL_ID = 'daoxin-cultivation';

export const NOTIFICATION_IDS = {
  MORNING_REMINDER: 1001,
  EVENING_REMINDER: 1002,
  BOOST_EXPIRY: 1003,
  TEST_NOTIFICATION: 1099,
} as const;

const NOTIFICATION_COPY = {
  ko: {
    channelName: '도심 수련 알림',
    channelDesc: '아침/저녁 정진 리마인더 및 영약 효과 종료 알림',
    morningTitle: '🌅 아침 정진의 시간입니다',
    morningBody: '오전 8시 이전 수련으로 자하진기 기운과 공력을 모아보세요.',
    eveningTitle: '🌙 금일의 정진을 마무리할 시간입니다',
    eveningBody: '오늘의 상시 수련을 마쳐 도심(道心)과 연속 정진을 지켜보세요.',
    boostTitle: '🍶 청심환의 영험한 기운이 소진되었습니다',
    boostBody: '24시간 공력 2배 효과가 종료되었습니다. 만물각에서 다시 채워보세요.',
    testTitle: '☯️ 도심 알림 연결 확인',
    testBody: '로컬 수련 알림이 정상적으로 작동하고 있습니다.',
  },
  en: {
    channelName: 'DaoXin Cultivation Reminders',
    channelDesc: 'Daily morning/evening practice reminders and elixir expiry alerts',
    morningTitle: '🌅 Time for Morning Cultivation',
    morningBody: 'Complete a practice before 8:00 AM to gather Purple Dawn Qi.',
    eveningTitle: '🌙 Wrap Up Today’s Devotion',
    eveningBody: 'Finish your daily habits to protect your Dao Mind and streak.',
    boostTitle: '🍶 Clear Mind Pill Effect Expired',
    boostBody: 'Your 24h 2x Qi boost has ended. Visit Treasury Pavilion to replenish.',
    testTitle: '☯️ DaoXin Notification Ready',
    testBody: 'Local cultivation reminders are working properly.',
  },
} as const;

export const isNotificationSupported = (): boolean => Capacitor.isNativePlatform();

/**
 * 'HH:mm' 형식 문자열을 안전한 시/분 객체로 파싱
 */
export const parseTimeString = (
  time: string,
  fallback: { hour: number; minute: number } = { hour: 7, minute: 30 },
): { hour: number; minute: number } => {
  if (typeof time !== 'string') return fallback;
  const match = /^(\d{1,2}):(\d{1,2})$/.exec(time.trim());
  if (!match) return fallback;

  const rawHour = Number(match[1]);
  const rawMinute = Number(match[2]);
  if (!Number.isInteger(rawHour) || !Number.isInteger(rawMinute)) {
    return fallback;
  }

  return {
    hour: Math.min(23, Math.max(0, rawHour)),
    minute: Math.min(59, Math.max(0, rawMinute)),
  };
};

/**
 * 설정에 따른 일일 반복 알림(아침/저녁) 스케줄 스키마 생성
 */
export const buildDailyReminderNotifications = (
  settings: NotificationSettings,
  lang: Language,
): LocalNotificationSchema[] => {
  if (!settings.enabled) return [];

  const copy = NOTIFICATION_COPY[lang] || NOTIFICATION_COPY.ko;
  const list: LocalNotificationSchema[] = [];

  if (settings.morningEnabled) {
    const { hour, minute } = parseTimeString(settings.morningTime, {
      hour: 7,
      minute: 30,
    });
    list.push({
      id: NOTIFICATION_IDS.MORNING_REMINDER,
      title: copy.morningTitle,
      body: copy.morningBody,
      channelId: NOTIFICATION_CHANNEL_ID,
      schedule: {
        on: { hour, minute },
        repeats: true,
        allowWhileIdle: true,
      },
    });
  }

  if (settings.eveningEnabled) {
    const { hour, minute } = parseTimeString(settings.eveningTime, {
      hour: 21,
      minute: 0,
    });
    list.push({
      id: NOTIFICATION_IDS.EVENING_REMINDER,
      title: copy.eveningTitle,
      body: copy.eveningBody,
      channelId: NOTIFICATION_CHANNEL_ID,
      schedule: {
        on: { hour, minute },
        repeats: true,
        allowWhileIdle: true,
      },
    });
  }

  return list;
};

/**
 * 청심환 24시간 부스트 종료 시점 알림 스키마 생성
 */
export const buildBoostExpiryNotification = (
  expBoostUntilIso: string | undefined,
  settings: NotificationSettings,
  lang: Language,
  nowMs = Date.now(),
): LocalNotificationSchema | null => {
  if (!settings.enabled || !settings.boostExpiryEnabled || !expBoostUntilIso) {
    return null;
  }

  const expiryMs = new Date(expBoostUntilIso).getTime();
  if (!Number.isFinite(expiryMs) || expiryMs <= nowMs + 60_000) {
    return null;
  }

  const copy = NOTIFICATION_COPY[lang] || NOTIFICATION_COPY.ko;
  return {
    id: NOTIFICATION_IDS.BOOST_EXPIRY,
    title: copy.boostTitle,
    body: copy.boostBody,
    channelId: NOTIFICATION_CHANNEL_ID,
    schedule: {
      at: new Date(expiryMs),
      allowWhileIdle: true,
    },
  };
};

export const ensureNotificationChannel = async (lang: Language): Promise<void> => {
  if (!isNotificationSupported() || Capacitor.getPlatform() !== 'android') {
    return;
  }

  const copy = NOTIFICATION_COPY[lang] || NOTIFICATION_COPY.ko;
  try {
    await LocalNotifications.createChannel({
      id: NOTIFICATION_CHANNEL_ID,
      name: copy.channelName,
      description: copy.channelDesc,
      importance: 4,
      visibility: 1,
      vibration: true,
    });
  } catch (err) {
    console.warn('createChannel Error:', err);
  }
};

export const ensureNotificationPermission = async (): Promise<boolean> => {
  if (!isNotificationSupported()) return false;

  try {
    const current = await LocalNotifications.checkPermissions();
    if (current.display === 'granted') return true;

    const requested = await LocalNotifications.requestPermissions();
    return requested.display === 'granted';
  } catch (err) {
    console.warn('Notification permission check error:', err);
    return false;
  }
};

const cancelNotificationsById = async (ids: number[]): Promise<void> => {
  try {
    await LocalNotifications.cancel({
      notifications: ids.map((id) => ({ id })),
    });
  } catch {
    // 예약된 알림이 없거나 취소 실패 시 무시
  }
};

/**
 * 일일 반복 알림(아침/저녁) 동기화
 */
export const syncDailyNotifications = async (
  settings: NotificationSettings,
  lang: Language,
  requestPermissionIfNeeded = false,
): Promise<{ granted: boolean; scheduledCount: number }> => {
  if (!isNotificationSupported()) {
    return { granted: false, scheduledCount: 0 };
  }

  await cancelNotificationsById([
    NOTIFICATION_IDS.MORNING_REMINDER,
    NOTIFICATION_IDS.EVENING_REMINDER,
  ]);

  if (!settings.enabled) {
    return { granted: true, scheduledCount: 0 };
  }

  let granted = false;
  if (requestPermissionIfNeeded) {
    granted = await ensureNotificationPermission();
  } else {
    try {
      const status = await LocalNotifications.checkPermissions();
      granted = status.display === 'granted';
    } catch {
      granted = false;
    }
  }

  if (!granted) {
    return { granted: false, scheduledCount: 0 };
  }

  await ensureNotificationChannel(lang);
  const notifications = buildDailyReminderNotifications(settings, lang);
  if (notifications.length > 0) {
    await LocalNotifications.schedule({ notifications });
  }

  return { granted: true, scheduledCount: notifications.length };
};

/**
 * 청심환 효과 종료 알림 예약 동기화
 */
export const scheduleBoostExpiryNotification = async (
  expBoostUntilIso: string | undefined,
  settings: NotificationSettings,
  lang: Language,
): Promise<void> => {
  if (!isNotificationSupported()) return;

  await cancelNotificationsById([NOTIFICATION_IDS.BOOST_EXPIRY]);

  const notification = buildBoostExpiryNotification(expBoostUntilIso, settings, lang);
  if (!notification) return;

  try {
    const status = await LocalNotifications.checkPermissions();
    if (status.display !== 'granted') return;

    await ensureNotificationChannel(lang);
    await LocalNotifications.schedule({ notifications: [notification] });
  } catch (err) {
    console.warn('scheduleBoostExpiryNotification Error:', err);
  }
};

/**
 * 3초 후 테스트 알림 발송
 */
export const sendTestNotification = async (lang: Language): Promise<boolean> => {
  if (!isNotificationSupported()) return false;

  const granted = await ensureNotificationPermission();
  if (!granted) return false;

  const copy = NOTIFICATION_COPY[lang] || NOTIFICATION_COPY.ko;
  await ensureNotificationChannel(lang);
  await cancelNotificationsById([NOTIFICATION_IDS.TEST_NOTIFICATION]);

  await LocalNotifications.schedule({
    notifications: [
      {
        id: NOTIFICATION_IDS.TEST_NOTIFICATION,
        title: copy.testTitle,
        body: copy.testBody,
        channelId: NOTIFICATION_CHANNEL_ID,
        schedule: {
          at: new Date(Date.now() + 3000),
          allowWhileIdle: true,
        },
      },
    ],
  });

  return true;
};
