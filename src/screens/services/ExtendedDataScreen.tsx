import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackArrow } from '../../icons';
import type { ServicesStackParamList } from '../../navigation/types';
import { showStrangeError } from '../../navigation/ref';
import { shareDocumentPdf } from '../../shareDocumentPdf';
import { colors, fonts, layout, radius, type } from '../../theme';

const EXTENDED_DATA_ICON = require('../../assets/extended-data-icon.png');

export function ExtendedDataScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<ServicesStackParamList>>();

  return (
    <View style={styles.root}>
      <Pressable
        style={[styles.back, { top: insets.top + layout.screenTopInset }]}
        onPress={() => navigation.goBack()}
        hitSlop={12}
      >
        <BackArrow />
      </Pressable>

      <View style={styles.content}>
        <View style={styles.hero}>
          <View style={styles.iconCircle}>
            <Image
              source={EXTENDED_DATA_ICON}
              style={styles.icon}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.title}>Розширені дані з реєстру</Text>
          <Text style={styles.subtitle}>Востаннє завантажено 17.03.2026</Text>
        </View>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          style={styles.primaryBtn}
          onPress={() => {
            void shareDocumentPdf().catch(() => showStrangeError());
          }}
        >
          <Text style={styles.primaryBtnText}>Завантажити в PDF</Text>
        </Pressable>
        <Pressable
          style={styles.secondaryBtn}
          onPress={() => {}}
        >
          <Text style={styles.secondaryBtnText}>Надіслати запит повторно</Text>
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
  back: {
    position: 'absolute',
    left: 24,
    zIndex: 2,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    marginTop: -24,
  },
  iconCircle: {
    width: 138,
    height: 138,
    borderRadius: 69,
    borderWidth: 6.5,
    borderColor: 'rgb(132, 129, 126)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  icon: {
    width: 72,
    height: 72,
  },
  title: {
    fontFamily: fonts.regular,
    fontSize: 32,
    lineHeight: 37,
    letterSpacing: -0.32,
    textAlign: 'center',
    color: colors.text,
  },
  subtitle: {
    marginTop: 12,
    fontFamily: fonts.light,
    fontSize: 17,
    lineHeight: 24,
    letterSpacing: -0.41,
    textAlign: 'center',
    color: colors.text,
  },
  footer: {
    paddingHorizontal: 24,
    gap: 12,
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
  secondaryBtn: {
    height: layout.primaryButtonHeight,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.text,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    ...type.button,
    color: colors.text,
  },
});
