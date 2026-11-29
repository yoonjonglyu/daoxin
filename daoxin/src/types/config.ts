export interface NotificationSettings {
  enabled: boolean;
  morningEnabled: boolean;
  morningTime: string; // 'HH:mm'
  eveningEnabled: boolean;
  eveningTime: string; // 'HH:mm'
  boostExpiryEnabled: boolean;
}

export interface Config {
  initialized: boolean;
  adsEnabled: boolean;
  language: 'ko' | 'en';
  googleClientId?: string;
  lastSyncTime?: string;
  hapticsEnabled?: boolean;
  notifications?: NotificationSettings;
}