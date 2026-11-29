import React, { useEffect, useMemo, useState } from 'react';
import './DailyReflectionCard.css';

import { useTranslation } from '../../utils/i18n';
import { getTodayString } from '../../value';
import { getDailyHwadu } from '../../services/hwaduService';
import useReflection from '../../hooks/useReflection';
import useSchedule from '../../hooks/useSchedule';
import useConfig from '../../hooks/useConfig';
import { triggerStamp } from '../../services/hapticsService';
import { BrushIcon } from '../../components/icons/InkIcons';

const DailyReflectionCard: React.FC = () => {
  const { t, lang } = useTranslation();
  const { todayReflection, saveReflection } = useReflection();
  const { habitSchedules } = useSchedule();
  const { config } = useConfig();
  const hapticsEnabled = config.hapticsEnabled !== false;

  const hwadu = useMemo(() => getDailyHwadu(getTodayString(), lang), [lang]);
  const allHabitsCompleted =
    habitSchedules.length > 0 && habitSchedules.every((h) => h.completed);

  const [draft, setDraft] = useState(todayReflection?.text || '');
  const [isEditing, setIsEditing] = useState(!todayReflection?.text);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraft(todayReflection?.text || '');
    setIsEditing(!todayReflection?.text);
  }, [todayReflection?.text]);

  const handleSave = async () => {
    await saveReflection(draft, hwadu.id);
    if (draft.trim()) {
      void triggerStamp(hapticsEnabled);
      setIsEditing(false);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } else {
      setIsEditing(true);
    }
  };

  return (
    <section
      className={`daily-reflection-card ${allHabitsCompleted ? 'habits-completed' : ''}`}>
      <div className='reflection-header'>
        <div className='reflection-title-wrap'>
          <BrushIcon size={16} className='reflection-icon' />
          <h3 className='reflection-title'>{t('dailyReflectionTitle')}</h3>
        </div>
        {todayReflection && !isEditing && (
          <button
            type='button'
            className='reflection-edit-btn'
            onClick={() => setIsEditing(true)}>
            {t('editReflection')}
          </button>
        )}
      </div>

      <p className='reflection-subtitle'>
        {allHabitsCompleted
          ? t('dailyReflectionCompletedPrompt')
          : t('dailyReflectionPrompt')}
      </p>

      {!isEditing && todayReflection ? (
        <div className='reflection-sealed-box'>
          <p className='reflection-sealed-text'>{todayReflection.text}</p>
        </div>
      ) : (
        <div className='reflection-editor'>
          <textarea
            className='reflection-textarea'
            rows={2}
            maxLength={140}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t('reflectionPlaceholder')}
          />
          <div className='reflection-editor-footer'>
            <span className='reflection-char-count'>{draft.length} / 140</span>
            <button
              type='button'
              className='reflection-seal-btn'
              onClick={() => void handleSave()}>
              {t('sealReflection')}
            </button>
          </div>
        </div>
      )}

      {savedNotice && (
        <div className='reflection-saved-toast'>{t('reflectionSealed')}</div>
      )}
    </section>
  );
};

export default DailyReflectionCard;
