import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CheckboxCheckIcon } from './icons';
import { colors, fonts } from './theme';

type Props = {
  checked: boolean;
  onToggle: () => void;
  label?: string;
};

export function IntroCheckbox({
  checked,
  onToggle,
  label = 'Більше не показувати',
}: Props) {
  return (
    <Pressable style={styles.row} onPress={onToggle}>
      <View style={[styles.box, checked && styles.boxOn]}>
        {checked ? <CheckboxCheckIcon color={colors.text} size={22} /> : null}
      </View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    alignSelf: 'center',
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DAD9C3',
  },
  boxOn: {
    backgroundColor: colors.orange,
    borderColor: colors.orange,
  },
  label: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
  },
});
