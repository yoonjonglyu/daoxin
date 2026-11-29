import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yoonjongryu.daoxin',
  appName: 'ABILITY: DaoXin(道心)',
  webDir: 'dist',
  android: {
    backgroundColor: '#0c0c0e',
  },
  plugins: {
    SystemBars: {
      style: 'DARK',
      insetsHandling: 'css',
    },
    LocalNotifications: {
      iconColor: '#d4af37',
    },
  },
};

export default config;
