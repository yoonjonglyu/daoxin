import { atom } from 'jotai';

import type { Config, NotificationSettings } from '../types/config';

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: false,
  morningEnabled: true,
  morningTime: '07:30',
  eveningEnabled: true,
  eveningTime: '21:00',
  boostExpiryEnabled: true,
};

const defaultConfig: Config = {
  initialized: false,
  adsEnabled: true,
  language: 'ko',
  hapticsEnabled: true,
  notifications: DEFAULT_NOTIFICATION_SETTINGS,
};

export const ConfigAtom = atom<Config>(defaultConfig);