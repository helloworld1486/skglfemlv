import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackspaceIcon, FaceIdIcon } from '../icons';
import type { RootStackParamList } from '../navigation/types';
import { colors, type } from '../theme';

const PIN = '1234';
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'face', '0', 'del'];

export function PinScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [value, setValue] = useState('');

  const unlock = useCallback(() => {
    navigation.replace('Main');
  }, [navigation]);

  const onDigit = (digit: string) => {
    if (value.length >= 4) {
      return;
    }
    const next = value + digit;
    setValue(next);
    if (next.length === 4) {
      setTimeout(() => {
        if (next === PIN) {
          unlock();
        } else {
          setValue('');
        }
      }, 120);
    }
  };

  const onKey = (key: string) => {
    if (key === 'face') {
      unlock();
      return;
    }
    if (key === 'del') {
      setValue(v => v.slice(0, -1));
      return;
    }
    onDigit(key);
  };

  return (
    <View style={styles.root}>
      <View style={styles.center}>
        <Text style={styles.title} allowFontScaling={false}>
          Код для входу
        </Text>
        <View style={styles.dots}>
          {[0, 1, 2, 3].map(i => (
            <View
              key={i}
              style={[styles.dot, i < value.length && styles.dotFilled]}
            />
          ))}
        </View>
        <View style={styles.pad}>
          {KEYS.map(key => (
            <Pressable
              key={key}
              onPress={() => onKey(key)}
              style={({ pressed }) => [
                styles.key,
                key !== 'face' && key !== 'del' && styles.keyFill,
                pressed && styles.keyPressed,
              ]}
            >
              {key === 'face' ? (
                <FaceIdIcon color={colors.text} size={65} />
              ) : key === 'del' ? (
                <BackspaceIcon size={38} />
              ) : (
                <Text style={styles.keyText} allowFontScaling={false}>
                  {key}
                </Text>
              )}
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable
        onPress={() => {}}
        style={[styles.forgot, { bottom: Math.max(insets.bottom, 8) + 20 }]}
      >
        <Text style={styles.forgotText} allowFontScaling={false}>
          Не памʼятаю код для входу
        </Text>
      </Pressable>
    </View>
  );
}

const KEY = 76;
const GAP = 22;
const PAD_W = KEY * 3 + GAP * 2;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
  },
  center: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 60,
  },
  title: {
    ...type.pinTitle,
    color: colors.text,
  },
  dots: {
    flexDirection: 'row',
    gap: 22,
    marginBottom: 24,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.key,
  },
  dotFilled: {
    backgroundColor: colors.pinInk,
  },
  pad: {
    width: PAD_W,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
  },
  key: {
    width: KEY,
    height: KEY,
    borderRadius: KEY / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyFill: {
    backgroundColor: colors.key,
  },
  keyPressed: {
    opacity: 0.55,
  },
  keyText: {
    ...type.pinKey,
    color: colors.text,
    textAlign: 'center',
    includeFontPadding: false,
  },
  forgot: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  forgotText: {
    ...type.pinForgot,
    color: colors.text,
  },
});
