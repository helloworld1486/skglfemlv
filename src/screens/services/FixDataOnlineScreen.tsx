import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronRight } from '../../icons';
import type { ServicesStackParamList } from '../../navigation/types';
import { FIX_DATA_ITEMS } from '../../services/catalog';
import { ScreenHeader } from '../../ScreenHeader';
import { colors, fonts, type } from '../../theme';

export function FixDataOnlineScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<ServicesStackParamList>>();

  return (
    <View style={styles.root}>
      <ScreenHeader title="Виправити дані онлайн" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          {FIX_DATA_ITEMS.map((item, index) => (
            <View key={item.id}>
              <Pressable
                style={styles.row}
                onPress={() =>
                  navigation.navigate('ServiceResult', {
                    serviceId: `fix-data-${item.id}`,
                  })
                }
              >
                <View style={styles.copy}>
                  <Text style={styles.rowTitle}>{item.title}</Text>
                  <Text style={styles.rowSubtitle}>{item.subtitle}</Text>
                </View>
                <ChevronRight />
              </Pressable>
              {index < FIX_DATA_ITEMS.length - 1 ? (
                <View style={styles.divider} />
              ) : null}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 28,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    overflow: 'hidden',
  },
  row: {
    minHeight: 72,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  copy: {
    flex: 1,
    paddingRight: 8,
  },
  rowTitle: {
    ...type.body,
    color: colors.text,
  },
  rowSubtitle: {
    marginTop: 6,
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginHorizontal: 16,
  },
});
