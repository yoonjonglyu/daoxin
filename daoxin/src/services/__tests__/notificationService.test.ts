import { describe, expect, it } from 'vitest';
import type { NotificationSettings } from '../../types/config';
import {
  NOTIFICATION_CHANNEL_ID,
  NOTIFICATION_IDS,
  buildBoostExpiryNotification,
  buildDailyReminderNotifications,
  parseTimeString,
} from '../notificationService';

const baseSettings: NotificationSettings = {
  enabled: true,
  morningEnabled: true,
  morningTime: '07:30',
  eveningEnabled: true,
  eveningTime: '21:00',
  boostExpiryEnabled: true,
};

describe('notificationService', () => {
  describe('parseTimeString', () => {
    it('정상적인 HH:mm 문자열을 시/분으로 파싱해야 함', () => {
      expect(parseTimeString('07:30')).toEqual({ hour: 7, minute: 30 });
      expect(parseTimeString('23:59')).toEqual({ hour: 23, minute: 59 });
      expect(parseTimeString('0:5')).toEqual({ hour: 0, minute: 5 });
    });

    it('범위를 벗어난 시/분 값을 0..23 / 0..59로 보정해야 함', () => {
      expect(parseTimeString('29:75')).toEqual({ hour: 23, minute: 59 });
    });

    it('잘못된 문자열이면 fallback을 반환해야 함', () => {
      expect(parseTimeString('invalid', { hour: 21, minute: 0 })).toEqual({
        hour: 21,
        minute: 0,
      });
      expect(parseTimeString('', { hour: 8, minute: 15 })).toEqual({
        hour: 8,
        minute: 15,
      });
    });
  });

  describe('buildDailyReminderNotifications', () => {
    it('전체 알림이 꺼져 있으면 빈 배열을 반환해야 함', () => {
      expect(
        buildDailyReminderNotifications({ ...baseSettings, enabled: false }, 'ko'),
      ).toEqual([]);
    });

    it('아침/저녁 알림이 모두 켜져 있으면 2개의 반복 알림을 생성해야 함', () => {
      const list = buildDailyReminderNotifications(baseSettings, 'ko');
      expect(list).toHaveLength(2);
      expect(list[0]).toMatchObject({
        id: NOTIFICATION_IDS.MORNING_REMINDER,
        channelId: NOTIFICATION_CHANNEL_ID,
        schedule: { on: { hour: 7, minute: 30 }, repeats: true, allowWhileIdle: true },
      });
      expect(list[1]).toMatchObject({
        id: NOTIFICATION_IDS.EVENING_REMINDER,
        channelId: NOTIFICATION_CHANNEL_ID,
        schedule: { on: { hour: 21, minute: 0 }, repeats: true, allowWhileIdle: true },
      });
    });

    it('저녁 알림만 켜진 영문 설정도 올바르게 생성해야 함', () => {
      const list = buildDailyReminderNotifications(
        { ...baseSettings, morningEnabled: false, eveningTime: '22:15' },
        'en',
      );
      expect(list).toHaveLength(1);
      expect(list[0].id).toBe(NOTIFICATION_IDS.EVENING_REMINDER);
      expect(list[0].title).toContain('Devotion');
      expect(list[0].schedule).toMatchObject({ on: { hour: 22, minute: 15 } });
    });
  });

  describe('buildBoostExpiryNotification', () => {
    it('만료 시각이 1분 이상 남아있으면 단발 알림 스키마를 생성해야 함', () => {
      const now = Date.UTC(2026, 10, 29, 12, 0, 0);
      const future = new Date(now + 24 * 60 * 60 * 1000).toISOString();

      const item = buildBoostExpiryNotification(future, baseSettings, 'ko', now);
      expect(item).not.toBeNull();
      expect(item?.id).toBe(NOTIFICATION_IDS.BOOST_EXPIRY);
      expect(item?.schedule?.at?.getTime()).toBe(now + 24 * 60 * 60 * 1000);
    });

    it('과거 시각이거나 1분 이내 만료면 null을 반환해야 함', () => {
      const now = Date.UTC(2026, 10, 29, 12, 0, 0);
      const past = new Date(now - 5_000).toISOString();
      const tooSoon = new Date(now + 30_000).toISOString();

      expect(buildBoostExpiryNotification(past, baseSettings, 'ko', now)).toBeNull();
      expect(buildBoostExpiryNotification(tooSoon, baseSettings, 'ko', now)).toBeNull();
    });

    it('boostExpiryEnabled 또는 전체 알림이 꺼져 있으면 null을 반환해야 함', () => {
      const now = Date.UTC(2026, 10, 29, 12, 0, 0);
      const future = new Date(now + 3_600_000).toISOString();

      expect(
        buildBoostExpiryNotification(
          future,
          { ...baseSettings, boostExpiryEnabled: false },
          'en',
          now,
        ),
      ).toBeNull();
      expect(
        buildBoostExpiryNotification(
          future,
          { ...baseSettings, enabled: false },
          'en',
          now,
        ),
      ).toBeNull();
    });
  });
});
