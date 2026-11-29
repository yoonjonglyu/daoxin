import React, {
  createContext,
  useContext,
  useMemo,
  ReactNode,
  useEffect,
  useCallback,
  useState,
  useRef,
} from 'react';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import {
  AdMob,
  AdmobConsentStatus,
  InterstitialAdPluginEvents,
  RewardAdPluginEvents,
  type AdmobConsentInfo,
} from '@capacitor-community/admob';
import {
  IS_AD_ENABLED,
  INTERSTITIAL_COOLDOWN_MS,
  getAdConfig,
  type AdConfig,
  type AdEnvironment,
} from './adConfig';

interface AdsContextValue {
  environment: AdEnvironment;
  config: AdConfig;
  isAdEnabled: boolean;
  isAdMobReady: boolean;
  bannerHeight: number;
  setBannerHeight: (height: number) => void;
  consentInfo: AdmobConsentInfo | null;
  showInterstitial: () => Promise<void>;
  showRewardedAd: () => Promise<boolean>;
  showPrivacyConsentForm: () => Promise<boolean>;
  resetConsentInfo: () => Promise<void>;
}

const AdsContext = createContext<AdsContextValue | undefined>(undefined);

/**
 * 광고 설정을 제공하는 Provider (AdMob + UMP 동의 관리)
 */
export const AdsProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  // 1. 환경 감지 로직 (Web vs App/WebView)
  const environment = useMemo((): AdEnvironment => {
    // Capacitor 환경 확인
    if (Capacitor.isNativePlatform()) {
      return Capacitor.getPlatform() === 'ios' ? 'ios' : 'android';
    }

    return 'web';
  }, []);

  const [isAdMobReady, setIsAdMobReady] = useState<boolean>(
    !Capacitor.isNativePlatform(),
  );
  const [bannerHeight, setBannerHeight] = useState<number>(0);
  const [consentInfo, setConsentInfo] = useState<AdmobConsentInfo | null>(null);

  const isInterstitialReadyRef = useRef(false);
  const isInterstitialShowingRef = useRef(false);
  const lastInterstitialShownAtRef = useRef(0);
  const isRewardedReadyRef = useRef(false);
  const isRewardedShowingRef = useRef(false);

  // 2. 플랫폼별 광고 ID 설정 (adConfig.ts에서 중앙 관리)
  const config = useMemo(() => getAdConfig(environment), [environment]);

  // 3. 광고 활성화 여부
  const isAdEnabled = IS_AD_ENABLED;

  const prepareInterstitialAd = useCallback(async (): Promise<boolean> => {
    if (!isAdEnabled || (environment !== 'ios' && environment !== 'android')) {
      return false;
    }

    try {
      await AdMob.prepareInterstitial({
        adId: config.admob.interstitialUnitId,
      });
      isInterstitialReadyRef.current = true;
      return true;
    } catch (err) {
      isInterstitialReadyRef.current = false;
      console.error('prepareInterstitial Error:', err);
      return false;
    }
  }, [config.admob.interstitialUnitId, environment, isAdEnabled]);

  const prepareRewardedAd = useCallback(async (): Promise<boolean> => {
    if (!isAdEnabled || (environment !== 'ios' && environment !== 'android')) {
      return false;
    }

    try {
      await AdMob.prepareRewardVideoAd({
        adId: config.rewarded.unitId,
      });
      isRewardedReadyRef.current = true;
      return true;
    } catch (err) {
      isRewardedReadyRef.current = false;
      console.error('prepareRewardVideoAd Error:', err);
      return false;
    }
  }, [config.rewarded.unitId, environment, isAdEnabled]);

  // 4. 플랫폼 초기화 및 UMP (User Messaging Platform) 동의 처리
  useEffect(() => {
    let isMounted = true;

    const initializeAdsAndConsent = async () => {
      if (environment !== 'ios' && environment !== 'android') {
        if (isMounted) setIsAdMobReady(true);
        return;
      }

      try {
        // 1단계: AdMob SDK 초기화
        await AdMob.initialize().catch((err) =>
          console.error('AdMob Init Error:', err),
        );

        // 2단계: iOS 환경일 경우 앱 추적 투명성(ATT) 요청
        if (environment === 'ios') {
          try {
            const tracking = await AdMob.trackingAuthorizationStatus();
            if (tracking.status === 'notDetermined') {
              await AdMob.requestTrackingAuthorization();
            }
          } catch (attErr) {
            console.warn('iOS Tracking Authorization Error:', attErr);
          }
        }

        // 3단계: UMP 동의 정보 요청 (User Messaging Platform)
        try {
          const info = await AdMob.requestConsentInfo();
          if (isMounted) setConsentInfo(info);

          // 동의 양식이 필요하고 사용 가능한 경우 UMP 동의 폼 노출
          if (
            info.isConsentFormAvailable &&
            info.status === AdmobConsentStatus.REQUIRED
          ) {
            const consentResult = await AdMob.showConsentForm();
            if (isMounted) setConsentInfo(consentResult);
          }
        } catch (consentErr) {
          console.warn('AdMob UMP Consent Request Error:', consentErr);
        }

        if (!isMounted) return;
        setIsAdMobReady(true);

        // 4단계: UMP 동의 완료 후 전면 / 보상형 광고 미리 로드 (Preload)
        if (isAdEnabled) {
          await Promise.allSettled([
            prepareInterstitialAd(),
            prepareRewardedAd(),
          ]);
        }
      } catch (err) {
        console.error('AdMob & UMP Setup Error:', err);
        if (isMounted) setIsAdMobReady(true);
      }
    };

    initializeAdsAndConsent();

    return () => {
      isMounted = false;
    };
  }, [environment, isAdEnabled, prepareInterstitialAd, prepareRewardedAd]);

  /**
   * 전면 광고 표시 함수 (앱 환경 전용, 쿨다운 및 닫힘 후 재로드 포함)
   */
  const showInterstitial = useCallback(async () => {
    if (
      !isAdEnabled ||
      !isAdMobReady ||
      (environment !== 'ios' && environment !== 'android') ||
      isInterstitialShowingRef.current
    ) {
      return;
    }

    if (
      Date.now() - lastInterstitialShownAtRef.current <
      INTERSTITIAL_COOLDOWN_MS
    ) {
      return;
    }

    if (!isInterstitialReadyRef.current) {
      const ready = await prepareInterstitialAd();
      if (!ready) return;
    }

    isInterstitialShowingRef.current = true;
    const handles: PluginListenerHandle[] = [];
    let cleanedUp = false;

    const cleanupAndReload = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      handles.forEach((h) => h.remove().catch(() => {}));
      isInterstitialShowingRef.current = false;
      isInterstitialReadyRef.current = false;
      void prepareInterstitialAd();
    };

    try {
      const dismissedHandle = await AdMob.addListener(
        InterstitialAdPluginEvents.Dismissed,
        cleanupAndReload,
      );
      const failedHandle = await AdMob.addListener(
        InterstitialAdPluginEvents.FailedToShow,
        cleanupAndReload,
      );
      handles.push(dismissedHandle, failedHandle);

      await AdMob.showInterstitial();
      lastInterstitialShownAtRef.current = Date.now();
      isInterstitialReadyRef.current = false;
    } catch (err) {
      console.warn('Ad not ready or failed to show, retrying load:', err);
      cleanupAndReload();
    }
  }, [environment, isAdEnabled, isAdMobReady, prepareInterstitialAd]);

  /**
   * 보상형 광고 (영약 및 영석 충전 시스템)
   * 조기 종료 시에도 Dismissed/FailedToShow 이벤트를 통해 Promise가 안전하게 종료됨
   */
  const showRewardedAd = useCallback(async (): Promise<boolean> => {
    if (!isAdEnabled) return false;

    // 웹 환경 Fallback: 1.5초 시뮬레이션 후 보상 지급
    if (environment !== 'ios' && environment !== 'android') {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(true);
        }, 1500);
      });
    }

    if (!isAdMobReady || isRewardedShowingRef.current) {
      return false;
    }

    isRewardedShowingRef.current = true;

    if (!isRewardedReadyRef.current) {
      const ready = await prepareRewardedAd();
      if (!ready) {
        isRewardedShowingRef.current = false;
        return false;
      }
    }

    return new Promise<boolean>((resolve) => {
      let earnedReward = false;
      let settled = false;
      const handles: PluginListenerHandle[] = [];

      const finish = (result: boolean) => {
        if (settled) return;
        settled = true;
        handles.forEach((h) => h.remove().catch(() => {}));
        isRewardedShowingRef.current = false;
        isRewardedReadyRef.current = false;
        void prepareRewardedAd();
        resolve(result);
      };

      const startRewarded = async () => {
        try {
          const rewardedHandle = await AdMob.addListener(
            RewardAdPluginEvents.Rewarded,
            () => {
              earnedReward = true;
            },
          );
          const dismissedHandle = await AdMob.addListener(
            RewardAdPluginEvents.Dismissed,
            () => finish(earnedReward),
          );
          const failedHandle = await AdMob.addListener(
            RewardAdPluginEvents.FailedToShow,
            () => finish(false),
          );

          handles.push(rewardedHandle, dismissedHandle, failedHandle);

          AdMob.showRewardVideoAd()
            .then((reward) => {
              if (reward) {
                earnedReward = true;
              }
            })
            .catch((err) => {
              console.error('Rewarded Ad Error:', err);
              finish(false);
            });
        } catch (err) {
          console.error('Rewarded Ad Listener Setup Error:', err);
          finish(false);
        }
      };

      void startRewarded();
    });
  }, [environment, isAdEnabled, isAdMobReady, prepareRewardedAd]);

  /**
   * 개인정보 보호 동의 설정 양식 호출 (GDPR / UMP 재동의 및 옵션 변경)
   * Google EU 사용자 동의 정책 요구사항: 사용자가 언제든지 동의 철회/변경 가능하도록 제공
   */
  const showPrivacyConsentForm = useCallback(async (): Promise<boolean> => {
    if (environment !== 'ios' && environment !== 'android') return false;

    try {
      const info = await AdMob.requestConsentInfo();
      setConsentInfo(info);

      if (info.isConsentFormAvailable) {
        const result = await AdMob.showConsentForm();
        setConsentInfo(result);
        return true;
      }

      // 동의 폼이 준비되지 않은 경우 UMP 정보 리셋 후 재시도
      await AdMob.resetConsentInfo();
      const refreshedInfo = await AdMob.requestConsentInfo();
      setConsentInfo(refreshedInfo);

      if (refreshedInfo.isConsentFormAvailable) {
        const result = await AdMob.showConsentForm();
        setConsentInfo(result);
        return true;
      }

      return false;
    } catch (err) {
      console.warn('showPrivacyConsentForm Error:', err);
      return false;
    }
  }, [environment]);

  /**
   * UMP 동의 정보 초기화 함수
   */
  const resetConsentInfo = useCallback(async (): Promise<void> => {
    if (environment !== 'ios' && environment !== 'android') return;
    try {
      await AdMob.resetConsentInfo();
      const refreshed = await AdMob.requestConsentInfo();
      setConsentInfo(refreshed);
    } catch (err) {
      console.warn('resetConsentInfo Error:', err);
    }
  }, [environment]);

  const value = useMemo(
    () => ({
      environment,
      config,
      isAdEnabled,
      isAdMobReady,
      bannerHeight,
      setBannerHeight,
      consentInfo,
      showInterstitial,
      showRewardedAd,
      showPrivacyConsentForm,
      resetConsentInfo,
    }),
    [
      environment,
      config,
      isAdEnabled,
      isAdMobReady,
      bannerHeight,
      consentInfo,
      showInterstitial,
      showRewardedAd,
      showPrivacyConsentForm,
      resetConsentInfo,
    ],
  );

  return <AdsContext.Provider value={value}>{children}</AdsContext.Provider>;
};

/**
 * 광고 정보 사용을 위한 커스텀 훅
 */
export const useAds = () => {
  const context = useContext(AdsContext);
  if (!context) {
    throw new Error('useAds must be used within an AdsProvider');
  }
  return context;
};

export default AdsProvider;
