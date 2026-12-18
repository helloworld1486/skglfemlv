import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackArrow } from './icons';
import { colors, layout, type } from './theme';

export function ScreenHeader({
  title,
  subtitle,
}: {
  title?: string;
  subtitle?: string;
}) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  return (
    <View
      style={{
        paddingTop: insets.top + layout.screenTopInset,
        paddingHorizontal: 24,
        paddingBottom: 32,
      }}
    >
      <Pressable
        onPress={() => navigation.goBack()}
        style={styles.back}
        hitSlop={12}
      >
        <BackArrow />
      </Pressable>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: {
    ...type.screenTitle,
    color: colors.text,
  },
  subtitle: {
    ...type.caption,
    marginTop: 8,
    lineHeight: 20,
    color: colors.text,
  },
});
