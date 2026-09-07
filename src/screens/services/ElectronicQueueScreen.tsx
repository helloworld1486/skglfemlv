import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ServicesStackParamList } from '../../navigation/types';
import { ScreenHeader } from '../../ScreenHeader';
import { colors, fonts, layout, radius, type } from '../../theme';

const INFO_ICON = require('../../assets/queue-info-icon.png');

const BULLETS = [
  'ТЦК та СП, де ви перебуваєте на обліку чи за місцем реєстрації',
  'Вашу категорію',
  'Потрібну послугу',
  'Дату та час для відвідування',
];

export function ElectronicQueueScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<ServicesStackParamList>>();

  return (
    <View style={styles.root}>
      <ScreenHeader title="Електронна черга" />
      <View style={styles.body}>
        <Text style={styles.intro}>
          Щоб записатись в чергу, заповніть анкету і вкажіть:
        </Text>
        {BULLETS.map(item => (
          <View key={item} style={styles.bulletRow}>
            <Text style={styles.bulletMark}>•</Text>
            <Text style={styles.bulletText}>{item}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.infoBox}>
          <Image
            source={INFO_ICON}
            style={styles.infoIcon}
            resizeMode="contain"
          />
          <Text style={styles.infoText}>
            Протягом 30 днів у чергу можна записатися лише 4 рази
          </Text>
        </View>
        <Pressable
          style={styles.primaryBtn}
          onPress={() =>
            navigation.navigate('ServiceResult', { serviceId: 'queue' })
          }
        >
          <Text style={styles.primaryBtnText}>Записатися у чергу</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  body: {
    flex: 1,
    paddingHorizontal: 24,
  },
  intro: {
    ...type.body,
    color: colors.text,
    marginBottom: 20,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 4,
    paddingLeft: 14,
  },
  bulletMark: {
    fontFamily: fonts.regular,
    fontSize: 17,
    lineHeight: 20,
    color: colors.text,
  },
  bulletText: {
    flex: 1,
    ...type.body,
    color: colors.text,
    lineHeight: 18,
  },
  footer: {
    paddingHorizontal: 24,
    gap: 12,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderWidth: 1,
    borderColor: '#2B2B2B',
    borderRadius: 10,
    backgroundColor: '#CED1C0',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  infoIcon: {
    width: 26,
    height: 26,
    marginTop: 0,
  },
  infoText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
  },
  primaryBtn: {
    height: layout.primaryButtonHeight,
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
