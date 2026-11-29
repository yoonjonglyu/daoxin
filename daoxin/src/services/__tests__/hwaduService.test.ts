import { describe, expect, it } from 'vitest';
import { getAllHwaduCount, getDailyHwadu } from '../hwaduService';

describe('hwaduService', () => {
  it('충분한 개수의 화두가 등록되어 있고 모든 항목에 문구와 출처가 있어야 함', () => {
    const count = getAllHwaduCount();
    expect(count).toBeGreaterThanOrEqual(24);

    for (let day = 1; day <= count; day += 1) {
      const dateStr = `2026/11/${String(day).padStart(2, '0')}`;
      const ko = getDailyHwadu(dateStr, 'ko');
      const en = getDailyHwadu(dateStr, 'en');

      expect(ko.id).toBeTruthy();
      expect(ko.text.trim().length).toBeGreaterThan(0);
      expect(ko.source.trim().length).toBeGreaterThan(0);
      expect(en.id).toBe(ko.id);
      expect(en.text.trim().length).toBeGreaterThan(0);
      expect(en.source.trim().length).toBeGreaterThan(0);
    }
  });

  it('같은 날짜에는 항상 동일한 오늘의 화두를 반환해야 함', () => {
    const first = getDailyHwadu('2026/11/29', 'ko');
    const second = getDailyHwadu('2026/11/29', 'ko');
    expect(first).toEqual(second);
  });

  it('다른 날짜에는 화두가 순환되어 달라질 수 있어야 함', () => {
    const ids = new Set<string>();
    for (let day = 1; day <= 15; day += 1) {
      const entry = getDailyHwadu(`2026/11/${String(day).padStart(2, '0')}`, 'ko');
      ids.add(entry.id);
    }
    expect(ids.size).toBeGreaterThan(5);
  });
});
