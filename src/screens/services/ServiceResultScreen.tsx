import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {RouteProp} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {ServicesStackParamList} from '../../navigation/types';
import {ShieldIconCircle} from '../../ShieldIconCircle';
import {getServiceResult} from '../../services/catalog';
import {colors, fonts, layout, radius} from '../../theme';

type ResultCopy = {
  title: string;
  body: string;
};

function ResultLayout({
  copy,
  onClose,
}: {
  copy: ResultCopy;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <View style={styles.content}>
        <View style={styles.hero}>
          <ShieldIconCircle />
          <Text style={styles.title}>{copy.title}</Text>
          <Text style={styles.body}>{copy.body}</Text>
        </View>
      </View>

      <View style={[styles.footer, {paddingBottom: insets.bottom + 16}]}>
        <Pressable style={styles.ok} onPress={onClose}>
          <Text style={styles.okText}>Зрозуміло</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function ServiceResultScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<ServicesStackParamList>>();
  const route = useRoute<RouteProp<ServicesStackParamList, 'ServiceResult'>>();
  const copy = getServiceResult(route.params.serviceId);

  return (
    <ResultLayout copy={copy} onClose={() => navigation.popToTop()} />
  );
}

export function StrangeErrorScreen() {
  const navigation = useNavigation();

  return (
    <ResultLayout
      copy={{
        title: 'Сталося щось дивне',
        body: 'Будь ласка, повторіть спробу пізніше',
      }}
      onClose={() => {
        if (navigation.canGoBack()) {
          navigation.goBack();
        }
      }}
    />
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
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
  title: {
    fontFamily: fonts.regular,
    fontSize: 32,
    lineHeight: 37,
    letterSpacing: -0.32,
    textAlign: 'center',
    color: colors.text,
  },
  body: {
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
  },
  ok: {
    height: layout.primaryButtonHeight,
    borderRadius: radius.pill,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  okText: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.text,
  },
});
