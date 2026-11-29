import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const vibrateWeb = (pattern: number | number[]): void => {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // 브라우저 정책이나 미지원 환경에서는 조용히 무시
    }
  }
};

/**
 * 가벼운 탭 피드백 (장착/해제, 삭제 등)
 */
export const triggerTap = async (enabled = true): Promise<void> => {
  if (!enabled) return;

  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch {
      // 기기 진동 미지원/오류 시 무시
    }
    return;
  }

  vibrateWeb(10);
};

/**
 * 묵직한 낙관 인장 피드백 (개별 수련 완료 시)
 */
export const triggerStamp = async (enabled = true): Promise<void> => {
  if (!enabled) return;

  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.impact({ style: ImpactStyle.Medium });
    } catch {
      // 기기 진동 미지원/오류 시 무시
    }
    return;
  }

  vibrateWeb(25);
};

/**
 * 성공 피드백 (금일 상시 수련 완수, 구매/보상 획득)
 */
export const triggerSuccess = async (enabled = true): Promise<void> => {
  if (!enabled) return;

  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.notification({ type: NotificationType.Success });
    } catch {
      // 기기 진동 미지원/오류 시 무시
    }
    return;
  }

  vibrateWeb([20, 40, 35]);
};

/**
 * 경고 피드백 (재화 부족, 광고 로드 실패)
 */
export const triggerWarning = async (enabled = true): Promise<void> => {
  if (!enabled) return;

  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.notification({ type: NotificationType.Warning });
    } catch {
      // 기기 진동 미지원/오류 시 무시
    }
    return;
  }

  vibrateWeb([30, 40, 30]);
};

/**
 * 파경(Breakthrough) 경지 상승 시 3단 진동 패턴
 */
export const triggerBreakthrough = async (enabled = true): Promise<void> => {
  if (!enabled) return;

  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.impact({ style: ImpactStyle.Heavy });
      await sleep(110);
      await Haptics.impact({ style: ImpactStyle.Medium });
      await sleep(90);
      await Haptics.notification({ type: NotificationType.Success });
    } catch {
      // 기기 진동 미지원/오류 시 무시
    }
    return;
  }

  vibrateWeb([50, 70, 35, 60, 80]);
};
