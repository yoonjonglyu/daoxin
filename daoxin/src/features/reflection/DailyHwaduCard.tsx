import React, { useMemo } from 'react';
import './DailyHwaduCard.css';

import { useTranslation } from '../../utils/i18n';
import { getTodayString } from '../../value';
import { getDailyHwadu } from '../../services/hwaduService';
import useDaoxin from '../../hooks/useDaoxin';
import { BreathIcon, IncenseIcon } from '../../components/icons/InkIcons';

const DailyHwaduCard: React.FC = () => {
  const { t, lang } = useTranslation();
  const { openBreathingRitual } = useDaoxin();

  const hwadu = useMemo(() => getDailyHwadu(getTodayString(), lang), [lang]);

  return (
    <section className='daily-hwadu-card' aria-label={t('dailyHwaduLabel')}>
      <div className='hwadu-header'>
        <div className='hwadu-label-wrap'>
          <IncenseIcon size={15} className='hwadu-icon' />
          <span className='hwadu-label'>{t('dailyHwaduLabel')}</span>
        </div>

        <button
          type='button'
          className='hwadu-breath-btn'
          onClick={openBreathingRitual}
          title={t('breathingShortcut')}>
          <BreathIcon size={14} />
          <span>{t('breathingShortcut')}</span>
        </button>
      </div>

      <blockquote className='hwadu-quote'>“{hwadu.text}”</blockquote>
      <div className='hwadu-source'>— {hwadu.source}</div>
    </section>
  );
};

export default DailyHwaduCard;
