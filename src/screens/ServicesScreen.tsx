import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronRight } from '../icons';
import type { ServicesStackParamList } from '../navigation/types';
import { SERVICES } from '../services/catalog';
import { colors, layout, type } from '../theme';

export function ServicesScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<ServicesStackParamList>>();

  return (
    <View
      style={[styles.root, { paddingTop: insets.top + layout.screenTopInset }]}
    >
      <Text style={styles.title}>Сервіси</Text>
      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {SERVICES.map((item, index) => (
          <Pressable
            key={item.id}
            onPress={() => {
              if (item.kind === 'fix-data') {
                navigation.navigate('FixDataOnline');
                return;
              }
              if (item.kind === 'queue') {
                navigation.navigate('ElectronicQueue');
                return;
              }
              if (
                item.id === 'deferment' ||
                item.id === 'register' ||
                item.id === 'fines'
              ) {
                navigation.navigate('ServiceResult', { serviceId: item.id });
                return;
              }
              if (item.id === 'vlk') {
                navigation.navigate('VlkIntro');
                return;
              }
              if (item.id === 'extended') {
                navigation.navigate('ExtendedData');
                return;
              }
              if (item.id === 'contacts') {
                navigation.navigate('UpdateContacts');
                return;
              }
              navigation.navigate('ServiceResult', { serviceId: item.id });
            }}
            style={[
              styles.row,
              index < SERVICES.length - 1 && styles.rowBorder,
            ]}
          >
            <Text style={styles.rowText}>{item.title}</Text>
            <ChevronRight />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 24,
  },
  title: {
    ...type.screenTitle,
    color: colors.text,
    marginBottom: 24,
  },
  list: {
    paddingBottom: 24,
  },
  row: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowBorder: {
    borderBottomWidth: 1.2,
    borderBottomColor: '#C9C8B8',
  },
  rowText: {
    ...type.body,
    color: colors.text,
    flex: 1,
    paddingRight: 12,
  },
});
