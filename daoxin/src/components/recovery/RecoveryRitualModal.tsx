import React, { useEffect, useRef, useState } from 'react';
import { useAtom } from 'jotai';
import './RecoveryRitualModal.css';

import { RecoveryRitualAtom } from '../../store/daoxin';
import { useTranslation } from '../../utils/i18n';
import useConfig from '../../hooks/useConfig';
import { triggerSuccess, triggerTap } from '../../services/hapticsService';
import { BreathIcon } from '../icons/InkIcons';

type BreathPhase = 'idle' | 'inhale' | 'exhale' | 'complete';

const RecoveryRitualModal: React.FC = () => {
  const [ritualState, setRitualState] = useAtom(RecoveryRitualAtom);
  const { t } = useTranslation();
  const { config } = useConfig();
  const hapticsEnabled = config.hapticsEnabled !== false;
  const hapticsEnabledRef = useRef(hapticsEnabled);
  hapticsEnabledRef.current = hapticsEnabled;

  const [phase, setPhase] = useState<BreathPhase>('idle');
  const timersRef = useRef<number[]>([]);

  const clearBreathTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    if (!ritualState?.isOpen) {
      clearBreathTimers();
      setPhase('idle');
    }
    return () => {
      clearBreathTimers();
    };
  }, [ritualState?.isOpen]);

  if (!ritualState?.isOpen) return null;

  const startBreathingCycle = () => {
    clearBreathTimers();
    setPhase('inhale');
    void triggerTap(hapticsEnabledRef.current);

    const exhaleTimer = window.setTimeout(() => {
      setPhase('exhale');
      void triggerTap(hapticsEnabledRef.current);
    }, 4000);

    const completeTimer = window.setTimeout(() => {
      setPhase('complete');
      void triggerSuccess(hapticsEnabledRef.current);
    }, 10000);

    timersRef.current = [exhaleTimer, completeTimer];
  };

  const handleClose = () => {
    clearBreathTimers();
    setRitualState(null);
  };

  const isManual = ritualState.missedDays <= 0;
  const titleText = isManual ? t('recoveryManualTitle') : t('recoveryTitle');
  const descText = isManual
    ? t('recoveryDescManual')
    : ritualState.shieldUsed
      ? t('recoveryDescShielded', {
          days: ritualState.missedDays,
          streak: ritualState.previousStreak,
        })
      : t('recoveryDescMissed', { days: ritualState.missedDays });

  const phaseLabelMap: Record<BreathPhase, string> = {
    idle: t('breathIdle'),
    inhale: t('breathInhale'),
    exhale: t('breathExhale'),
    complete: t('breathComplete'),
  };

  const isRunning = phase === 'inhale' || phase === 'exhale';

  return (
    <div className='recovery-modal-overlay'>
      <div
        className='recovery-modal-card'
        role='dialog'
        aria-modal='true'
        aria-labelledby='recovery-modal-title'>
        <div className='recovery-corner tl' />
        <div className='recovery-corner tr' />
        <div className='recovery-corner bl' />
        <div className='recovery-corner br' />

        <div className='recovery-header'>
          <BreathIcon size={22} className='recovery-header-icon' />
          <h2 id='recovery-modal-title' className='recovery-title'>
            {titleText}
          </h2>
        </div>

        <p className='recovery-desc'>{descText}</p>

        <div className='breath-stage'>
          <div className={`breath-circle phase-${phase}`}>
            <div className='breath-inner-ring' />
            <span className='breath-phase-text'>{phaseLabelMap[phase]}</span>
          </div>
        </div>

        <div className='recovery-actions'>
          {phase === 'idle' && (
            <>
              <button
                type='button'
                className='recovery-btn primary'
                onClick={startBreathingCycle}>
                {t('startBreathing')}
              </button>
              <button
                type='button'
                className='recovery-btn secondary'
                onClick={handleClose}>
                {t('skipBreathing')}
              </button>
            </>
          )}

          {isRunning && (
            <button
              type='button'
              className='recovery-btn secondary'
              onClick={handleClose}>
              {t('skipBreathing')}
            </button>
          )}

          {phase === 'complete' && (
            <>
              <button
                type='button'
                className='recovery-btn secondary'
                onClick={startBreathingCycle}>
                {t('breatheAgain')}
              </button>
              <button
                type='button'
                className='recovery-btn primary'
                onClick={handleClose}>
                {t('resumeCultivation')}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecoveryRitualModal;
