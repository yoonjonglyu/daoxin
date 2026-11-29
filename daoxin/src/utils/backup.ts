import { loadEncryptedData, saveEncryptedData } from './storage';
import { DAOXIN, SCHEDULE_STORAGE_KEY, CATEGORY_STORAGE_KEY, LOG_STORAGE_KEY, INVENTORY_STORAGE_KEY, REFLECTION_STORAGE_KEY } from '../value';

export interface DaoxinBackupData {
  daoxin: any;
  schedules: any[];
  categories: any[];
  logs: any[];
  inventory?: any;
  reflections?: any[];
  version: string;
  exportedAt: string;
}

export const exportAllData = async (): Promise<DaoxinBackupData> => {
  const daoxin = await loadEncryptedData<any>(DAOXIN);
  const schedules = await loadEncryptedData<any[]>(SCHEDULE_STORAGE_KEY);
  const categories = await loadEncryptedData<any[]>(CATEGORY_STORAGE_KEY);
  const logs = await loadEncryptedData<any[]>(LOG_STORAGE_KEY);
  const inventory = await loadEncryptedData<any>(INVENTORY_STORAGE_KEY);
  const reflections = await loadEncryptedData<any[]>(REFLECTION_STORAGE_KEY);
  
  return {
    daoxin,
    schedules: schedules || [],
    categories: categories || [],
    logs: logs || [],
    inventory: inventory || null,
    reflections: reflections || [],
    version: '2.2.0',
    exportedAt: new Date().toISOString()
  };
};

export const importAllData = async (backup: DaoxinBackupData): Promise<boolean> => {
  if (
    !backup || 
    !backup.daoxin || 
    !Array.isArray(backup.schedules) || 
    !Array.isArray(backup.categories)
  ) {
    return false;
  }
  
  try {
    await saveEncryptedData(DAOXIN, backup.daoxin);
    await saveEncryptedData(SCHEDULE_STORAGE_KEY, backup.schedules);
    await saveEncryptedData(CATEGORY_STORAGE_KEY, backup.categories);
    await saveEncryptedData(LOG_STORAGE_KEY, backup.logs || []);
    if (backup.inventory) {
      await saveEncryptedData(INVENTORY_STORAGE_KEY, backup.inventory);
    }
    if (Array.isArray(backup.reflections)) {
      await saveEncryptedData(REFLECTION_STORAGE_KEY, backup.reflections);
    }
    return true;
  } catch (err) {
    console.error('Import failed:', err);
    return false;
  }
};
