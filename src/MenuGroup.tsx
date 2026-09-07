import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CheckCircle, ChevronRight } from './icons';
import { colors, type } from './theme';

export type MenuRow = {
  key: string;
  label: string;
  icon: React.ReactNode;
  onPress?: () => void;
  chevron?: boolean;
  copied?: boolean;
};

export function MenuGroup({ rows }: { rows: MenuRow[] }) {
  return (
    <View style={styles.group}>
      {rows.map((row, index) => (
        <View key={row.key}>
          <Pressable style={styles.row} onPress={row.onPress}>
            <View style={styles.iconSlot}>
              {row.copied ? <CheckCircle size={32} /> : row.icon}
            </View>
            <Text style={styles.label}>{row.label}</Text>
            {!row.copied && row.chevron !== false && row.onPress ? (
              <ChevronRight />
            ) : null}
          </Pressable>
          {index < rows.length - 1 ? <View style={styles.divider} /> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    overflow: 'hidden',
  },
  row: {
    minHeight: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  divider: {
    height: 1.5,
    backgroundColor: colors.divider,
    marginHorizontal: 16,
  },
  iconSlot: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...type.body,
    flex: 1,
    color: colors.text,
  },
});
