import React, { useCallback, useState, useSyncExternalStore } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { useFocusEffect } from '@react-navigation/native';
import { CheckCircle, ChevronRight, CopyIcon, ViberIcon } from '../icons';
import { showStrangeError } from '../navigation/ref';
import {
  formatNotifyWhen,
  getNotifications,
  subscribeNotifications,
} from '../notifications';
import { ScreenHeader } from '../ScreenHeader';
import { colors, fonts, radius, type } from '../theme';

function formatLastActivity(date: Date) {
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');

  if (isToday) {
    return `сьогодні, ${hh}:${min}`;
  }

  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yy = String(date.getFullYear()).slice(-2);
  return `${dd}.${mm}.${yy}, ${hh}:${min}`;
}

export function SessionsScreen() {
  const [lastActivity, setLastActivity] = useState(() => new Date());

  useFocusEffect(
    useCallback(() => {
      setLastActivity(new Date());
      const timer = setInterval(() => setLastActivity(new Date()), 60_000);
      return () => clearInterval(timer);
    }, []),
  );

  return (
    <View style={styles.root}>
      <ScreenHeader title="Активні сесії" />
      <View style={styles.pad}>
        <Pressable style={styles.card} onPress={() => showStrangeError()}>
          <View style={styles.sessionLeft}>
            <View style={styles.liveRow}>
              <View style={styles.dot} />
              <Text style={styles.live}>Поточна сесія</Text>
            </View>
            <Text style={styles.device}>iOS 18.7.10</Text>
            <Text style={styles.meta}>Дата підключення: 07.07.26, 08:36</Text>
            <Text style={styles.meta}>
              Остання активність: {formatLastActivity(lastActivity)}
            </Text>
          </View>
          <ChevronRight />
        </Pressable>
      </View>
    </View>
  );
}

export function SettingsScreen() {
  const [faceId, setFaceId] = useState(true);
  const [alerts, setAlerts] = useState(false);
  const [offlineQr, setOfflineQr] = useState(false);

  const switchProps = React.useMemo(
    () =>
      ({
        trackColor: { false: '#C7C7CC', true: colors.orange },
        thumbColor: '#FFFFFF',
        ios_backgroundColor: '#C7C7CC',
      }) as const,
    [],
  );

  return (
    <View style={styles.root}>
      <ScreenHeader title="Налаштування" />
      <View style={styles.pad}>
        <View style={styles.cardBlock}>
          <Pressable
            style={styles.settingRow}
            onPress={() => showStrangeError()}
          >
            <Text style={styles.settingLabel}>Змінити код для входу</Text>
          </Pressable>
          <View style={styles.divider} />
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Використовувати Face ID</Text>
            <View style={styles.switchWrap}>
              <Switch
                value={faceId}
                onValueChange={setFaceId}
                {...switchProps}
              />
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, styles.settingLabelWrap]}>
              Отримувати сповіщення про повістки, надіслані Укрпоштою
            </Text>
            <View style={styles.switchWrap}>
              <Switch
                value={alerts}
                onValueChange={setAlerts}
                {...switchProps}
              />
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Перевіряти QR офлайн</Text>
            <View style={styles.switchWrap}>
              <Switch
                value={offlineQr}
                onValueChange={setOfflineQr}
                {...switchProps}
              />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const FAQ = [
  'Електронна черга',
  'Дані про інвалідність',
  'Категорії обліку',
  'Відстрочка',
  'Загальні',
  'Направлення на ВЛК',
  'Порушення правил військового обліку',
  'Вакансії',
  'Виправити дані онлайн',
];

export function FaqScreen() {
  return (
    <View style={styles.root}>
      <ScreenHeader title="Питання та відповіді" />
      <ScrollView contentContainerStyle={styles.pad}>
        <View style={styles.cardBlock}>
          {FAQ.map((item, index) => (
            <Pressable
              key={item}
              onPress={() => showStrangeError()}
              style={[
                styles.faqRow,
                index < FAQ.length - 1 && styles.rowBorder,
              ]}
            >
              <Text style={styles.faqText}>{item}</Text>
              <ChevronRight />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

export function SupportScreen() {
  const [copied, setCopied] = useState(false);

  const copyDevice = () => {
    Clipboard.setString('PL-8F2A-19C4-77DE');
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="Служба підтримки"
        subtitle="Маєте додаткові питання про послуги або виникла проблема із застосунком? Чатбот підкаже, що робити."
      />
      <View style={styles.pad}>
        <Pressable style={styles.chatBtn} onPress={() => showStrangeError()}>
          <ViberIcon size={24} />
          <Text style={styles.chatText}>Viber</Text>
        </Pressable>
        <View style={styles.hairline} />
        <Pressable style={styles.copyRow} onPress={copyDevice}>
          <View style={styles.copyIconSlot}>
            {copied ? <CheckCircle size={32} /> : <CopyIcon size={18} />}
          </View>
          <Text style={styles.copyText}>Копіювати номер пристрою</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function NotificationsScreen() {
  const notifications = useSyncExternalStore(
    subscribeNotifications,
    getNotifications,
    getNotifications,
  );

  return (
    <View style={styles.root}>
      <ScreenHeader title="Сповіщення" />
      <ScrollView
        contentContainerStyle={styles.notifyPad}
        showsVerticalScrollIndicator={false}
      >
        {notifications.length === 0 ? (
          <Text style={styles.notifyEmpty}>Поки немає сповіщень</Text>
        ) : (
          notifications.map(item => {
            return (
              <View key={item.id} style={styles.notifyCard}>
                <Text style={styles.notifyTitle}>{item.title}</Text>
                <Text style={styles.notifyBody}>{item.body}</Text>
                <View style={styles.notifyDivider} />
                <Text style={styles.notifyWhen}>
                  {formatNotifyWhen(item.at)}
                </Text>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

export function PrivacyScreen() {
  return (
    <View style={styles.root}>
      <ScreenHeader title="Повідомлення про обробку персональних даних" />
      <Text style={styles.privacyBody}>
        Це повідомлення пояснює, як обробляються персональні дані у застосунку
        «Резерв+».
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  pad: {
    paddingHorizontal: 24,
    paddingTop: 0,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardBlock: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  sessionLeft: {
    flex: 1,
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.green,
  },
  live: {
    ...type.caption,
    fontFamily: fonts.medium,
    color: colors.text,
  },
  device: {
    ...type.heading,
    color: colors.text,
    marginBottom: 8,
  },
  meta: {
    ...type.label,
    color: colors.textMuted,
    marginTop: 2,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingVertical: 10,
  },
  switchWrap: {
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  settingLabel: {
    ...type.body,
    color: colors.text,
    flex: 1,
    paddingRight: 16,
  },
  settingLabelWrap: {
    flexShrink: 1,
  },
  divider: {
    height: 1.5,
    backgroundColor: colors.divider,
    marginLeft: 0,
  },
  faqRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowBorder: {
    borderBottomWidth: 1.5,
    borderBottomColor: colors.divider,
  },
  faqText: {
    ...type.body,
    color: colors.text,
    flex: 1,
    paddingRight: 12,
  },
  chatBtn: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    height: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  chatText: {
    ...type.body,
    fontFamily: fonts.medium,
    color: colors.text,
  },
  hairline: {
    height: 1.5,
    backgroundColor: '#C9C8B8',
    marginVertical: 22,
  },
  copyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  copyIconSlot: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyText: {
    ...type.body,
    color: colors.text,
  },
  notifyTitle: {
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 22,
    color: colors.text,
  },
  notifyBody: {
    marginTop: 14,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
    width: '80%',
  },
  notifyDivider: {
    height: 1.5,
    backgroundColor: colors.divider,
    marginTop: 16,
    marginBottom: 16,
  },
  notifyWhen: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: '#9A9688',
  },
  notifyCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    marginBottom: 12,
  },
  notifyPad: {
    paddingHorizontal: 24,
    paddingTop: 0,
    paddingBottom: 32,
  },
  notifyEmpty: {
    ...type.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 40,
  },
  privacyBody: {
    ...type.caption,
    marginTop: 0,
    paddingHorizontal: 24,
    lineHeight: 20,
    color: colors.text,
  },
});
