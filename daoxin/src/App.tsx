import { useEffect, useMemo, useState } from 'react';
import { RouterProvider } from 'react-router';

import './App.css';

import router from './pages/index';

import SettingsModal from './features/settings/SettingsModal';
import RecoveryRitualModal from './components/recovery/RecoveryRitualModal';

import useConfig from './hooks/useConfig';
import useDaoxin from './hooks/useDaoxin';
import useSchedule from './hooks/useSchedule';
import useCategory from './hooks/useCategory';
import useActivityLog from './hooks/useActivityLog';
import useInventory from './hooks/useInventory';
import useReflection from './hooks/useReflection';
import { DEFAULT_NOTIFICATION_SETTINGS } from './store/config';
import { syncDailyNotifications } from './services/notificationService';

function App() {
  const { initDaoxin } = useDaoxin();
  const { initSchedules } = useSchedule();
  const { initCategories } = useCategory();
  const { initLogs } = useActivityLog();
  const { initInventory } = useInventory();
  const { initReflections } = useReflection();
  const { initialized, config, initConfig } = useConfig();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const appRouter = useMemo(
    () => router({ onSettingsClick: () => setIsSettingsOpen(true) }),
    [],
  );

const handleinit = async () => {  
  await initConfig();
  await initDaoxin();
  await initSchedules();
  await initCategories();
  await initLogs();
  await initInventory();
  await initReflections();
  await initialized();
}

  useEffect(() => {
    handleinit();

    // 앱이 포그라운드로 복귀하거나 탭이 다시 활성화될 때 날짜 경과 감지 및 스케줄/도심 상태 갱신
    const handleResume = () => {
      if (document.visibilityState === 'visible') {
        initSchedules();
        initDaoxin();
      }
    };

    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('focus', handleResume);

    return () => {
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('focus', handleResume);
    };
  }, []);

  useEffect(() => {
    if (!config.initialized) return;
    // 사용자 설정 변경 시에는 SettingsModal이 직접 동기화하므로
    // config.notifications를 의존성에서 제외해 이중 취소·재예약 레이스를 방지
    void syncDailyNotifications(
      config.notifications || DEFAULT_NOTIFICATION_SETTINGS,
      config.language || 'ko',
      false,
    );
  }, [config.initialized, config.language]);

  if (!config.initialized) {
    return (
      <div className="app-loading-container">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className='wrap'>
      <RouterProvider router={appRouter} />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <RecoveryRitualModal />
    </div>
  );
}

export default App;
