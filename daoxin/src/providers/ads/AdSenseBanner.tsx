import React, { useEffect } from 'react';
import { useAds } from './AdsProvider';

const AdSenseBanner: React.FC = () => {
  const { config } = useAds();

  useEffect(() => {
    try {
      // @ts-expect-error adsbygoogle is injected globally by AdSense script
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.error('AdSense Error:', err);
    }
  }, []);

  return (
    <div 
      className="adsense-container" 
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        margin: 0,
        width: '100%',
        height: '50px',
        minHeight: '50px',
        maxHeight: '50px',
        overflow: 'hidden',
      }}
    >
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={config.adsense.clientId}
        data-ad-slot={config.adsense.slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
};

export default AdSenseBanner;