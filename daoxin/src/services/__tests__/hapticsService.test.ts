import { describe, expect, it } from 'vitest';
import {
  triggerBreakthrough,
  triggerStamp,
  triggerSuccess,
  triggerTap,
  triggerWarning,
} from '../hapticsService';

describe('hapticsService', () => {
  it('disabled 상태에서는 예외 없이 즉시 반환해야 함', async () => {
    await expect(triggerTap(false)).resolves.toBeUndefined();
    await expect(triggerStamp(false)).resolves.toBeUndefined();
    await expect(triggerSuccess(false)).resolves.toBeUndefined();
    await expect(triggerWarning(false)).resolves.toBeUndefined();
    await expect(triggerBreakthrough(false)).resolves.toBeUndefined();
  });

  it('웹/테스트 환경에서 navigator.vibrate 미지원 시에도 예외 없이 완료되어야 함', async () => {
    await expect(triggerTap(true)).resolves.toBeUndefined();
    await expect(triggerStamp(true)).resolves.toBeUndefined();
    await expect(triggerSuccess(true)).resolves.toBeUndefined();
    await expect(triggerWarning(true)).resolves.toBeUndefined();
    await expect(triggerBreakthrough(true)).resolves.toBeUndefined();
  });
});
