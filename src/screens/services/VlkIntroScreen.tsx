import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackArrow } from '../../icons';
import type { ServicesStackParamList } from '../../navigation/types';
import { showStrangeError } from '../../navigation/ref';
import { colors, layout, radius, type } from '../../theme';

const QUESTION_ICON = require('../../assets/vacancies-question-icon.png');

export function VlkIntroScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<ServicesStackParamList>>();

  return (
    <View
      style={[styles.root, { paddingTop: insets.top + layout.screenTopInset }]}
    >
      <View style={styles.navRow}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.back}
          hitSlop={12}
        >
          <BackArrow />
        </Pressable>
        <Pressable
          style={styles.helpBtn}
          hitSlop={8}
          onPress={() => showStrangeError()}
        >
          <Image
            source={QUESTION_ICON}
            style={styles.helpIcon}
            resizeMode="contain"
          />
        </Pressable>
      </View>

      <Text style={styles.title}>Отримати{'\n'}направлення на ВЛК</Text>

      <View style={styles.body}>
        <Text style={styles.paragraph}>
          Можна отримати направлення без візиту до ТЦК та СП. Дані підтягнуться
          автоматично. У призначений день візьміть із собою паспорт і фото 3х4.
        </Text>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          style={styles.primaryBtn}
          onPress={() =>
            navigation.navigate('ServiceResult', { serviceId: 'vlk' })
          }
        >
          <Text style={styles.primaryBtnText}>Розпочати</Text>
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
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpIcon: {
    width: 24,
    height: 24,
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
    width: '100%',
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
