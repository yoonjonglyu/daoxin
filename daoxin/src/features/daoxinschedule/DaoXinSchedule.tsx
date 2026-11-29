import { type FC, useEffect, useMemo } from 'react';
import type {
  GoalConfig,
  IntervalConfig,
  PeriodicConfig,
} from '../../types/schedule';

import useSchedule from '../../hooks/useSchedule';

import { getIntervalRemainingDays } from '../../utils/date';
import { useTranslation } from '../../utils/i18n';
import { CalendarInkIcon } from '../../components/icons/InkIcons';

const DaoXinSchedule: FC = () => {
  const { schedules, completeSchedule, initSchedules } = useSchedule();
  const { t } = useTranslation();

  useEffect(() => {
    initSchedules();
  }, []);

  // 스케줄을 타입별로 그룹화 (habit 제외, 빈 그룹 제외)
  const sections = useMemo(
    () =>
      [
        {
          name: 'goal',
          title: '🎯 ' + t('goal'),
          items: schedules.filter((s) => s.scheduleCategory === 'goal'),
        },
        {
          name: 'interval',
          title: '⏳ ' + t('interval'),
          items: schedules.filter((s) => s.scheduleCategory === 'interval'),
        },
        {
          name: 'periodic',
          title: '🔄 ' + t('periodic'),
          items: schedules.filter((s) => s.scheduleCategory === 'periodic'),
        },
      ].filter((section) => section.items.length > 0),
    [schedules, t],
  );

  if (sections.length === 0) {
    return (
      <div className='empty-state'>
        <span className='empty-icon'>
          <CalendarInkIcon size={32} />
        </span>
        <p className='empty-text'>{t('empty')}</p>
        <p className='empty-subtext'>
          {t('emptySubtext')}
        </p>
      </div>
    );
  }

  return (
    <div className='schedule-groups'>
      {sections.map((section) => (
        <div key={section.name} className='schedule-group'>
          <h4 className='group-title'>{section.title}</h4>
          <div className='item-list'>
            {section.items.map((item) => {
              const isGoal = item.scheduleCategory === 'goal';
              const isInterval = item.scheduleCategory === 'interval';
              const isPeriodic = item.scheduleCategory === 'periodic';

              return (
                <div
                  key={item.id}
                  className={`item-card cat-${item.scheduleCategory} ${item.completed ? 'completed' : ''}`}>
                  {/* 수행 완료 시 나타나는 붉은 낙관 */}
                  {item.completed && <div className='stamp-seal'>수행완료</div>}

                  <div className='item-info'>
                    <span className='item-name'>{item.config.name}</span>

                    {/* 타입별 상세 상태 표시 */}
                    {isGoal && (
                      <span className='item-desc'>
                        {(item.config as GoalConfig).currentCount} /{' '}
                        {(item.config as GoalConfig).targetCount}
                      </span>
                    )}
                    {isPeriodic && (
                      <span className='item-desc'>
                        {t('currentperiodic')}: {(item.config as PeriodicConfig).periodCount}
                        {t('periodiccount')}
                      </span>
                    )}
                    {isInterval &&
                      item.completed &&
                      (item.config as IntervalConfig).lastExecutedAt && (
                        <span className='item-desc'>
                          D-
                          {getIntervalRemainingDays(
                            (item.config as IntervalConfig).lastExecutedAt!,
                            (item.config as IntervalConfig).intervalDays,
                          )}
                          {t('intervalTime')}
                        </span>
                      )}
                  </div>

                  <button
                    className='complete-btn'
                    onClick={() => completeSchedule(item.id)}
                    disabled={
                      item.completed &&
                      (isInterval ||
                        (isGoal && (item.config as GoalConfig).isCompleted))
                    }>
                    {isPeriodic
                      ? '정진'
                      : item.completed
                        ? '완료'
                        : isGoal
                          ? '수행'
                          : '수행'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default DaoXinSchedule;
