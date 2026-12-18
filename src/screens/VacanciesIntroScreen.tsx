import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IntroCheckbox } from '../IntroCheckbox';
import { colors, layout, radius, type } from '../theme';
import {
  hydrateVacanciesIntroDismissed,
  isVacanciesIntroDismissed,
  setVacanciesIntroDismissed,
} from '../vacanciesIntro';

const QUESTION_ICON = require('../assets/vacancies-question-icon.png');

type Props = {
  onFinished: () => void;
};

export function VacanciesIntroScreen({ onFinished }: Props) {
  const insets = useSafeAreaInsets();
  const [skipNextTime, setSkipNextTime] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void hydrateVacanciesIntroDismissed().then(() => {
      if (!active) {
        return;
      }
      if (isVacanciesIntroDismissed()) {
        onFinished();
        return;
      }
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, [onFinished]);

  const onStart = () => {
    if (skipNextTime) {
      void setVacanciesIntroDismissed();
    }
    onFinished();
  };

  if (!ready) {
    return <View style={styles.root} />;
  }

  return (
    <View
      style={[styles.root, { paddingTop: insets.top + layout.screenTopInset }]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Вакансії</Text>
        <Pressable style={styles.helpBtn} hitSlop={8} onPress={() => {}}>
          <Image
            source={QUESTION_ICON}
            style={styles.helpIcon}
            resizeMode="contain"
          />
        </Pressable>
      </View>

      <View style={styles.body}>
        <Text style={styles.paragraph}>
          Тут знаходяться актуальні посади для служби в українському війську,
          надані у співпраці з платформою Lobby X.
        </Text>
        <Text style={styles.paragraph}>
          Це найбільший перелік пропозицій, який допоможе знайти ту, що
          підходить саме вам. Обирайте варіанти, подавайте заявки у кілька
          кліків і очікуйте відповіді від бригади.
        </Text>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <IntroCheckbox
          checked={skipNextTime}
          onToggle={() => setSkipNextTime(value => !value)}
        />

        <Pressable style={styles.primaryBtn} onPress={onStart}>
          <Text style={styles.primaryBtnText}>Почати</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  title: {
    ...type.screenTitle,
    color: colors.text,
    flex: 1,
  },
  helpBtn: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -25,
  },
  helpIcon: {
    width: 24,
    height: 24,
  },
  body: {
    flex: 1,
    gap: 16,
  },
  paragraph: {
    ...type.body,
    lineHeight: 22,
    color: colors.text,
  },
  footer: {
    gap: 20,
    alignItems: 'center',
  },
  primaryBtn: {
    height: layout.primaryButtonHeight,
    width: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    ...type.button,
    color: colors.text,
  },
});
