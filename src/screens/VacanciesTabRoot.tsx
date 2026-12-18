import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { colors } from '../theme';
import {
  hydrateVacanciesIntroDismissed,
  isVacanciesIntroDismissed,
} from '../vacanciesIntro';
import { VacanciesIntroScreen } from './VacanciesIntroScreen';
import { VacanciesScreen } from './VacanciesScreen';

/**
 * Vacancies tab root: intro and list switch in-place (no stack push).
 */
export function VacanciesTabRoot() {
  const [phase, setPhase] = useState<'loading' | 'intro' | 'home'>('loading');

  useEffect(() => {
    let active = true;
    void hydrateVacanciesIntroDismissed().then(() => {
      if (!active) {
        return;
      }
      setPhase(isVacanciesIntroDismissed() ? 'home' : 'intro');
    });
    return () => {
      active = false;
    };
  }, []);

  const onIntroFinished = useCallback(() => {
    setPhase('home');
  }, []);

  if (phase === 'loading') {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  if (phase === 'intro') {
    return <VacanciesIntroScreen onFinished={onIntroFinished} />;
  }

  return <VacanciesScreen key="vacancies-home" />;
}
