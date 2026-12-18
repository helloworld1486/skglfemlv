import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackArrow, CardMark } from '../../icons';
import type { ServicesStackParamList } from '../../navigation/types';
import { ServiceSpinnerBox } from '../../ServiceSpinnerBox';
import { usesCardLoading } from '../../services/catalog';
import { colors, layout, type } from '../../theme';

export function ServiceLoadingScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<ServicesStackParamList>>();
  const route = useRoute<RouteProp<ServicesStackParamList, 'ServiceLoading'>>();
  const cardLoading = usesCardLoading(route.params.serviceId);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (route.params.serviceId === 'extended') {
        navigation.replace('ExtendedData');
        return;
      }
      navigation.replace('ServiceResult', {
        serviceId: route.params.serviceId,
      });
    }, cardLoading ? 1100 : 900);
    return () => clearTimeout(timer);
  }, [cardLoading, navigation, route.params.serviceId]);

  return (
    <View style={styles.root}>
      <Pressable
        style={[styles.back, { top: insets.top + layout.screenTopInset }]}
        onPress={() => navigation.goBack()}
        hitSlop={12}
      >
        <BackArrow />
      </Pressable>

      {cardLoading ? (
        <View style={styles.cardWrap}>
          <View style={styles.card}>
            <CardMark size={72} />
            <Text style={styles.waitTitle}>Зачекайте</Text>
            <Text style={styles.waitBody}>Перевіряємо інформацію</Text>
          </View>
        </View>
      ) : (
        <View style={styles.spinnerWrap}>
          <ServiceSpinnerBox />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  back: {
    position: 'absolute',
    left: 24,
    zIndex: 2,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinnerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
  card: {
    minHeight: 520,
    borderRadius: 28,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  waitTitle: {
    ...type.unavailable,
    marginTop: 28,
    color: colors.text,
  },
  waitBody: {
    ...type.body,
    marginTop: 10,
    color: colors.text,
  },
});
