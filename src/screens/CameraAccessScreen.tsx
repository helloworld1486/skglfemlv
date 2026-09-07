import React from 'react';
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ShieldIconCircle } from '../ShieldIconCircle';
import { colors, fonts, layout, radius } from '../theme';

export function CameraAccessView({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <View style={[styles.content, { paddingTop: insets.top + 40 }]}>
        <View style={styles.hero}>
          <ShieldIconCircle />
          <Text style={styles.title}>
            {'Дозвольте Резерв+\nдоступ до вашої\nкамери'}
          </Text>
          <Text style={styles.subtitle}>Так ви зможете сканувати QR код</Text>
        </View>
      </View>

      <View style={[styles.actions, { paddingBottom: insets.bottom + 20 }]}>
        <Pressable
          style={styles.primaryBtn}
          onPress={() => Linking.openSettings()}
        >
          <Text style={styles.btnText}>Відкрити налаштування</Text>
        </Pressable>
        <Pressable style={styles.secondaryBtn} onPress={onClose}>
          <Text style={styles.btnText}>Пропустити</Text>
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    marginTop: -32,
  },
  title: {
    fontFamily: fonts.regular,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.32,
    textAlign: 'center',
    color: colors.text,
  },
  subtitle: {
    fontFamily: fonts.light,
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.41,
    textAlign: 'center',
    color: colors.text,
    marginTop: 14,
  },
  actions: {
    paddingHorizontal: 20,
    gap: 12,
  },
  primaryBtn: {
    height: layout.primaryButtonHeight,
    borderRadius: radius.pill,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtn: {
    height: layout.primaryButtonHeight,
    borderRadius: radius.pill,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontFamily: fonts.light,
    fontSize: 17,
    letterSpacing: -0.41,
    color: colors.text,
  },
});
