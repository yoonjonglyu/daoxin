import React, { useEffect } from 'react';
import {
  AdMob,
  BannerAdPluginEvents,
  BannerAdPosition,
  BannerAdSize,
} from '@capacitor-community/admob';
import type { PluginListenerHandle } from '@capacitor/core';
import { useAds } from './AdsProvider';

const getSafeAreaBottomPx = (): number => {
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;bottom:0;height:var(--safe-bottom, 0px);visibility:hidden;pointer-events:none;';
  document.body.appendChild(probe);
  const height = Math.round(probe.getBoundingClientRect().height);
  document.body.removeChild(probe);
  return Number.isFinite(height) ? Math.max(0, height) : 0;
};

const AdMobBanner: React.FC = () => {
  const { config, isAdMobReady, setBannerHeight } = useAds();

  useEffect(() => {
    // UMP 동의 및 AdMob SDK 초기화가 완료될 때까지 대기
    if (!isAdMobReady) return;

    let isMounted = true;
    const handles: PluginListenerHandle[] = [];

    const initializeAndShowBanner = async () => {
      try {
        const sizeListener = await AdMob.addListener(
          BannerAdPluginEvents.SizeChanged,
          (info) => {
            if (isMounted) {
              setBannerHeight(info.height || 0);
            }
          },
        );
        const failListener = await AdMob.addListener(
          BannerAdPluginEvents.FailedToLoad,
          () => {
            if (isMounted) {
              setBannerHeight(0);
            }
          },
        );

        if (!isMounted) {
          sizeListener.remove().catch(() => {});
          failListener.remove().catch(() => {});
          return;
        }

        handles.push(sizeListener, failListener);

        await AdMob.showBanner({
          adId: config.admob.bannerUnitId,
          adSize: BannerAdSize.BANNER,
          position: BannerAdPosition.BOTTOM_CENTER,
          margin: getSafeAreaBottomPx(),
        });
      } catch (err) {
        if (isMounted) {
          setBannerHeight(0);
          console.error('AdMob showBanner Error:', err);
        }
      }
    };

    initializeAndShowBanner();

    // 컴포넌트 언마운트 시 광고 및 리스너 제거
    return () => {
      isMounted = false;
      handles.forEach((h) => h.remove().catch(() => {}));
      setBannerHeight(0);
      AdMob.removeBanner().catch(() => {});
    };
  }, [config.admob.bannerUnitId, isAdMobReady, setBannerHeight]);

  // AdMob 배너는 앱 위에 오버레이로 뜨므로 DOM 요소를 반환할 필요가 없습니다.
  return null;
};

export default AdMobBanner;