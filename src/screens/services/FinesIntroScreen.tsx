import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  hydrateFinesIntroDismissed,
  isFinesIntroDismissed,
  setFinesIntroDismissed,
} from '../../finesIntro';
import type { ServicesStackParamList } from '../../navigation/types';
import { IntroCheckbox } from '../../IntroCheckbox';
import { colors, layout, radius, type } from '../../theme';

export function FinesIntroScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<ServicesStackParamList>>();
  const [skipNextTime, setSkipNextTime] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void hydrateFinesIntroDismissed().then(() => {
      if (!active) {
        return;
      }
      if (isFinesIntroDismissed()) {
        navigation.replace('ServiceResult', { serviceId: 'fines' });
        return;
      }
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, [navigation]);

  const onStart = () => {
    if (skipNextTime) {
      void setFinesIntroDismissed();
    }
    navigation.replace('ServiceResult', { serviceId: 'fines' });
  };

  if (!ready) {
    return <View style={styles.root} />;
  }

  return (
    <View
      style={[styles.root, { paddingTop: insets.top + layout.screenTopInset }]}
    >
      <Text style={styles.title}>Штрафи онлайн</Text>

      <View style={styles.body}>
        <Text style={styles.paragraph}>
          У цьому розділі деталі про штрафи та як їх врегулювати.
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
  title: {
    ...type.screenTitle,
    color: colors.text,
    marginBottom: 24,
  },
  body: {
    flex: 1,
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
