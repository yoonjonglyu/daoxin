/**
 * 광고 플랫폼, 단위 ID 및 전역 광고 설정을 중앙에서 관리하는 설정 파일
 */

export type AdEnvironment = 'web' | 'ios' | 'android';

export interface AdConfig {
  adsense: { clientId: string; slotId: string };
  admob: { bannerUnitId: string; interstitialUnitId: string };
  rewarded: { unitId: string };
  coupang: { widgetId: string; trackingCode: string };
}

/**
 * 전역 광고 활성화 여부
 */
export const IS_AD_ENABLED = true;

/**
 * 테스트 광고 강제 사용 여부 (VITE_USE_TEST_ADS=true 시 모든 AdMob 단위에 테스트 ID 사용)
 */
export const USE_TEST_ADS = import.meta.env.VITE_USE_TEST_ADS === 'true';

/**
 * 전면 광고 최소 노출 간격 (ms) - 연속 뒤로가기 시 광고 도배 방지
 */
export const INTERSTITIAL_COOLDOWN_MS = 60_000;

/**
 * AdMob 앱 ID 참조용 (네이티브 AndroidManifest.xml / Info.plist 설정과 일치해야 함)
 */
export const ADMOB_APP_IDS = {
  android: 'ca-app-pub-2309708500958644~8365201052',
  ios: '', // TODO: iOS AdMob 앱 발급 시 입력
} as const;

/**
 * Google 공식 AdMob 테스트 광고 단위 ID
 */
export const ADMOB_TEST_UNIT_IDS = {
  android: {
    banner: 'ca-app-pub-3940256099942544/6300978111',
    interstitial: 'ca-app-pub-3940256099942544/1033173712',
    rewarded: 'ca-app-pub-3940256099942544/5224354917',
  },
  ios: {
    banner: 'ca-app-pub-3940256099942544/2934735716',
    interstitial: 'ca-app-pub-3940256099942544/4411468910',
    rewarded: 'ca-app-pub-3940256099942544/1712485313',
  },
} as const;

/**
 * 실서비스 AdMob 광고 단위 ID
 */
export const ADMOB_PROD_UNIT_IDS = {
  android: {
    banner: 'ca-app-pub-2309708500958644/2710641005',
    interstitial: 'ca-app-pub-2309708500958644/5945145178',
    rewarded: 'ca-app-pub-2309708500958644/5407266463', // 안드로이드 실서비스 보상형 광고 단위 ID
  },
  ios: {
    // TODO: iOS 실서비스 AdMob 광고 단위 ID 발급 후 교체
    banner: ADMOB_TEST_UNIT_IDS.ios.banner,
    interstitial: ADMOB_TEST_UNIT_IDS.ios.interstitial,
    rewarded: ADMOB_TEST_UNIT_IDS.ios.rewarded,
  },
} as const;

/**
 * 웹 AdSense 설정
 */
export const ADSENSE_CONFIG = {
  clientId: 'ca-pub-XXXXXXXXXXXXXXXX', // TODO: 실제 애드센스 퍼블리셔 ID로 교체
  slotId: 'XXXXXXXXXX', // TODO: 실제 애드센스 슬롯 ID로 교체
} as const;

/**
 * 쿠팡 파트너스 배너 설정
 */
export const COUPANG_CONFIG = {
  widgetId: 'XXXXXX',
  trackingCode: 'AFXXXXXXX',
} as const;

/**
 * 현재 실행 환경(web / ios / android)에 맞는 광고 설정 객체 반환
 */
export const getAdConfig = (environment: AdEnvironment): AdConfig => {
  const admobUnits = USE_TEST_ADS ? ADMOB_TEST_UNIT_IDS : ADMOB_PROD_UNIT_IDS;
  const platformUnits =
    environment === 'ios' ? admobUnits.ios : admobUnits.android;

  return {
    adsense: {
      clientId: ADSENSE_CONFIG.clientId,
      slotId: ADSENSE_CONFIG.slotId,
    },
    admob: {
      bannerUnitId: platformUnits.banner,
      interstitialUnitId: platformUnits.interstitial,
    },
    rewarded: {
      unitId: platformUnits.rewarded,
    },
    coupang: {
      widgetId: COUPANG_CONFIG.widgetId,
      trackingCode: COUPANG_CONFIG.trackingCode,
    },
  };
};

/**
 * 웹 AdSense가 실제 ID로 설정되었는지 확인
 */
export const isAdSenseConfigured = (config: AdConfig): boolean =>
  Boolean(
    config.adsense.clientId &&
      !config.adsense.clientId.includes('XXXX') &&
      config.adsense.slotId &&
      !config.adsense.slotId.includes('XXXX'),
  );
