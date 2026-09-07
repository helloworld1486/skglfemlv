import React, { useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { BlurView } from '@react-native-community/blur';
import Clipboard from '@react-native-clipboard/clipboard';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CopyIcon,
  FaqIcon,
  GearIcon,
  PhoneIcon,
  ScanIcon,
  SupportIcon,
} from '../icons';
import { MenuGroup } from '../MenuGroup';
import { resetToPin } from '../navigation/ref';
import type { MenuStackParamList } from '../navigation/types';
import { colors, fonts, layout, radius, type } from '../theme';

import { CameraAccessView } from './CameraAccessScreen';

const DEVICE_ID = 'PL-8F2A-19C4-77DE';
const CAMERA_PERMISSION_ICON = require('../assets/camera-permission.png');

type CameraFlowStep = 'permission' | 'access';

function CameraFlowModal({
  step,
  onClose,
  onPermissionDismiss,
}: {
  step: CameraFlowStep | null;
  onClose: () => void;
  onPermissionDismiss: () => void;
}) {
  const { width, height } = useWindowDimensions();

  if (!step) {
    return null;
  }

  return (
    <Modal
      transparent={step === 'permission'}
      animationType="none"
      visible
      statusBarTranslucent
      presentationStyle="overFullScreen"
      onRequestClose={onClose}
    >
      {step === 'permission' ? (
        <View style={[styles.modalRoot, { width, height }]}>
          <BlurView
            style={StyleSheet.absoluteFill}
            blurType={Platform.OS === 'ios' ? 'light' : 'light'}
            blurAmount={Platform.OS === 'ios' ? 28 : 16}
            reducedTransparencyFallbackColor="#ADADA5"
          />
          <View style={styles.modalDim} />
          <View style={styles.permissionCard}>
            <Image
              source={CAMERA_PERMISSION_ICON}
              style={styles.permissionIcon}
              resizeMode="contain"
            />
            <Text style={styles.permissionTitle}>
              «Резерв+» хоче отримати доступ до Камери.
            </Text>
            <Text style={styles.permissionBody}>
              Застосунку для сканування QR-кодів потрібен доступ до камери
              пристрою
            </Text>
            <View style={styles.permissionActions}>
              <Pressable
                style={styles.permissionBtn}
                onPress={onClose}
              >
                <Text style={styles.permissionBtnText}>Заборонити</Text>
              </Pressable>
              <Pressable
                style={styles.permissionBtn}
                onPress={onPermissionDismiss}
              >
                <Text style={styles.permissionBtnText}>Дозволити</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ) : (
        <CameraAccessView onClose={onClose} />
      )}
    </Modal>
  );
}

export function MenuScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<MenuStackParamList>>();
  const [copied, setCopied] = useState(false);
  const [cameraStep, setCameraStep] = useState<CameraFlowStep | null>(null);

  const closeCameraFlow = () => setCameraStep(null);

  const copyDevice = () => {
    Clipboard.setString(DEVICE_ID);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <>
      <ScrollView
        style={styles.root}
        contentContainerStyle={{
          paddingTop: insets.top + layout.screenTopInset,
          paddingBottom: 28,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Меню</Text>
        <Text style={styles.version}>Версія 2.0.1</Text>

        <View style={styles.block}>
          <MenuGroup
            rows={[
              {
                key: 'sessions',
                label: 'Активні сесії',
                icon: <PhoneIcon />,
                onPress: () => navigation.navigate('Sessions'),
              },
              {
                key: 'settings',
                label: 'Налаштування',
                icon: <GearIcon />,
                onPress: () => navigation.navigate('Settings'),
              },
            ]}
          />
        </View>

        <View style={styles.block}>
          <MenuGroup
            rows={[
              {
                key: 'faq',
                label: 'Питання та відповіді',
                icon: <FaqIcon />,
                onPress: () => navigation.navigate('Faq'),
              },
              {
                key: 'support',
                label: 'Служба підтримки',
                icon: <SupportIcon />,
                onPress: () => navigation.navigate('Support'),
              },
              {
                key: 'copy',
                label: 'Копіювати номер пристрою',
                icon: <CopyIcon />,
                onPress: copyDevice,
                chevron: false,
                copied,
              },
            ]}
          />
        </View>

        <View style={styles.block}>
          <MenuGroup
            rows={[
              {
                key: 'scan',
                label: 'Сканувати документ',
                icon: <ScanIcon />,
                onPress: () => setCameraStep('permission'),
                chevron: false,
              },
            ]}
          />
        </View>

        <Pressable style={styles.logout} onPress={resetToPin}>
          <Text style={styles.logoutText}>Вийти</Text>
        </Pressable>
        <Pressable onPress={() => navigation.navigate('Privacy')}>
          <Text style={styles.privacy}>
            {`Повідомлення про обробку\n персональних даних`}
          </Text>
        </Pressable>
      </ScrollView>

      <CameraFlowModal
        step={cameraStep}
        onClose={closeCameraFlow}
        onPermissionDismiss={() => setCameraStep('access')}
      />
    </>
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
    right: 2,
  },
  version: {
    ...type.version,
    marginTop: 9,
    marginBottom: 38,
    color: colors.textSoft,
  },
  block: {
    marginBottom: 12,
  },
  logout: {
    alignSelf: 'center',
    marginTop: 22,
    backgroundColor: colors.black,
    paddingHorizontal: 36,
    height: layout.primaryButtonHeight,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    ...type.button,
    color: '#fff',
  },
  privacy: {
    ...type.label,
    marginTop: 16,
    textAlign: 'center',
    color: colors.text,
    textDecorationLine: 'underline',
  },
  modalRoot: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 42,
  },
  modalDim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(120, 118, 110, 0.28)',
  },
  permissionCard: {
    width: '100%',

    backgroundColor: '#FFFFFF',
    borderRadius: 34,
    paddingTop: 22,
    paddingBottom: 16,
    paddingHorizontal: 20,
    shadowColor: '#000000',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  permissionIcon: {
    width: 75,
    height: 75,
    alignSelf: 'flex-start',
    marginBottom: 14,
  },
  permissionTitle: {
    fontFamily: fonts.medium,
    fontSize: 17.5,
    lineHeight: 22,
    letterSpacing: -0.41,
    color: '#000000',
    textAlign: 'left',
  },
  permissionBody: {
    marginTop: 7,
    marginBottom: 18,
    fontFamily: fonts.light,
    fontSize: 14,
    lineHeight: 21,
    letterSpacing: -0.08,
    color: '#3C3C43',
    textAlign: 'left',
    opacity: 0.6,
  },
  permissionActions: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    gap: 8,
  },
  permissionBtn: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#D1D1D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionBtnText: {
    fontFamily: fonts.regular,
    fontSize: 16,
    letterSpacing: -0.41,
    color: '#000000',
  },
});
