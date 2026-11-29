import { useAtom } from 'jotai';
import { reflectionsAtom } from '../store/reflection';
import type { ReflectionEntry } from '../types/reflection';
import { loadEncryptedData, saveEncryptedData } from '../utils/storage';
import { getTodayString, REFLECTION_STORAGE_KEY } from '../value';

export const useReflection = () => {
  const [reflections, setReflections] = useAtom(reflectionsAtom);
  const today = getTodayString();

  const initReflections = async () => {
    const saved = await loadEncryptedData<ReflectionEntry[]>(REFLECTION_STORAGE_KEY);
    if (Array.isArray(saved)) {
      const sorted = [...saved].sort((a, b) => b.date.localeCompare(a.date));
      setReflections(sorted);
    } else {
      await saveEncryptedData(REFLECTION_STORAGE_KEY, []);
      setReflections([]);
    }
  };

  const todayReflection = reflections.find((entry) => entry.date === today) || null;

  const saveReflection = async (text: string, hwaduId: string) => {
    const trimmed = text.trim();
    const filtered = reflections.filter((entry) => entry.date !== today);

    const next = trimmed
      ? [
          {
            date: today,
            text: trimmed,
            hwaduId,
            updatedAt: new Date().toISOString(),
          },
          ...filtered,
        ].sort((a, b) => b.date.localeCompare(a.date))
      : filtered;

    setReflections(next);
    await saveEncryptedData(REFLECTION_STORAGE_KEY, next);
  };

  return {
    reflections,
    todayReflection,
    initReflections,
    saveReflection,
  };
};

export default useReflection;
