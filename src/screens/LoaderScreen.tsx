import React, { useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { fonts } from '../theme';

const LOADER_ICON = require('../assets/loader-icon.png');
const BG = '#201E1C';
const FG = '#DAD9C3';

export function LoaderScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Pin');
    }, 700);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.root}>
      <Image source={LOADER_ICON} style={styles.icon} resizeMode="contain" />
      <Text style={styles.title}>
        Міністерство{'\n'}оборони{'\n'}України
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  icon: {
    width: 54,
    height: 59,
    marginBottom: 24,
  },
  title: {
    fontFamily: fonts.medium,
    fontSize: 28,
    lineHeight: 34,
    textAlign: 'center',
    color: FG,
  },
});
