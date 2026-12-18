import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackArrow, ChevronRight } from '../../icons';
import type { ServicesStackParamList } from '../../navigation/types';
import { colors, layout, type } from '../../theme';

const QUESTION_ICON = require('../../assets/vacancies-question-icon.png');

const FIELDS = [
  {
    label: 'Номер телефону',
    value: '+380 68 807 9133',
  },
  {
    label: 'Адреса проживання',
    value:
      'Україна, Київська область, СВЯТОПЕТРІВСЬКЕ, ВУЛ. ШЕВЧЕНКА, Б. 14, кв.',
  },
  {
    label: 'Email адреса',
    value: 'maksym.tykhonenko88@gmail.com',
  },
] as const;

export function UpdateContactsScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<ServicesStackParamList>>();

  return (
    <View
      style={[styles.root, { paddingTop: insets.top + layout.screenTopInset }]}
    >
      <View style={styles.navRow}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.circleBtn}
          hitSlop={12}
        >
          <BackArrow />
        </Pressable>
        <Pressable hitSlop={8} onPress={() => {}}>
          <Image
            source={QUESTION_ICON}
            style={styles.helpIcon}
            resizeMode="contain"
          />
        </Pressable>
      </View>

      <Text style={styles.title}>Уточнення{'\n'}контактних даних</Text>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {FIELDS.map(field => (
          <View key={field.label} style={styles.field}>
            <Text style={styles.label}>{field.label}</Text>
            <Pressable style={styles.input} onPress={() => {}}>
              <Text style={styles.value}>{field.value}</Text>
              <View style={styles.chevron}>
                <ChevronRight size={13} color="#1A1A1A" />
              </View>
            </Pressable>
          </View>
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
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpIcon: {
    width: 25,
    height: 25,
  },
  title: {
    ...type.screenTitle,
    color: colors.text,
    marginBottom: 28,
  },
  content: {
    paddingBottom: 32,
    gap: 20,
  },
  field: {
    gap: 8,
  },
  label: {
    ...type.caption,
    color: colors.textMuted,
  },
  input: {
    minHeight: 56,
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    paddingLeft: 24,
    paddingRight: 20,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  value: {
    ...type.body,
    color: colors.text,
    flex: 1,
  },
  chevron: {
    marginRight: -2,
  },
});
