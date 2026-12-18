import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  AppState,
  Easing,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { DocumentPreviewModal } from './DocumentPreviewModal';
import { PdfQuickLookModal } from './PdfQuickLookModal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BellIcon, CardMark, InfoModalIcon, PlusIcon } from '../icons';
import type { CardStackParamList } from '../navigation/types';
import { useSheetScrim } from '../navigation/sheetScrim';
import {
  beginCardUpdateFlow,
  completePendingCardUpdate,
  getPendingCardUpdateRemainingMs,
  hasPendingCardUpdate,
  peekPlannedReceivedAt,
  subscribeNotifications,
} from '../notifications';
import {
  getDocumentTickerText,
  saveDocumentUpdatedAt,
  subscribeDocumentUpdated,
} from '../documentUpdated';
import { colors, fonts, layout, radius, type } from '../theme';

const QR_IMAGE = require('../assets/qr.png');
const ACTION_INFO = require('../assets/card-action-info.png');
const ACTION_PDF = require('../assets/card-action-pdf.png');
const ACTION_REFRESH = require('../assets/card-action-refresh.png');
const PROFILE_PHOTO = require('../assets/photo_5249113166237605017_x.jpg');
const TICKER_UPDATING = 'Потрібно почекати Оновлюємо документ';
const SHEET_OFFSCREEN = 420;

type SheetAction = {
  key: string;
  label: string;
  icon: number;
  onPress: () => void;
  disabled?: boolean;
};

function CardActionSheet({
  visible,
  onClose,
  actions,
}: {
  visible: boolean;
  onClose: () => void;
  actions: SheetAction[];
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(false);
  const sheetY = useRef(new Animated.Value(SHEET_OFFSCREEN)).current;
  const dim = useRef(new Animated.Value(0)).current;
  const closing = useRef(false);

  const animateIn = () => {
    closing.current = false;
    sheetY.setValue(SHEET_OFFSCREEN);
    dim.setValue(0);
    Animated.parallel([
      Animated.timing(sheetY, {
        toValue: 0,
        duration: 340,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver: true,
      }),
      Animated.timing(dim, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const animateOut = (after?: () => void) => {
    if (closing.current) {
      return;
    }
    closing.current = true;
    Animated.parallel([
      Animated.timing(sheetY, {
        toValue: SHEET_OFFSCREEN,
        duration: 260,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(dim, {
        toValue: 0,
        duration: 220,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      closing.current = false;
      if (finished) {
        setMounted(false);
        onClose();
        after?.();
      }
    });
  };

  useEffect(() => {
    if (visible) {
      setMounted(true);
    }
  }, [visible]);

  useEffect(() => {
    if (visible && mounted) {
      requestAnimationFrame(() => animateIn());
    }
  }, [visible, mounted]);

  if (!mounted) {
    return null;
  }

  return (
    <Modal
      transparent
      animationType="none"
      visible
      statusBarTranslucent
      onRequestClose={() => animateOut()}
    >
      <View style={{ width, height }}>
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width,
            height,
            backgroundColor: 'rgba(0, 0, 0, 0.64)',
            opacity: dim,
          }}
        />
        <Pressable
          onPress={() => animateOut()}
          style={{ position: 'absolute', top: 0, left: 0, width, height }}
        />
        <Animated.View
          style={[
            styles.sheet,
            {
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: Math.max(insets.bottom, 8),
              transform: [{ translateY: sheetY }],
            },
          ]}
        >
          <View style={styles.sheetHandle} />
          {actions.map((action, index) => {
            const disabled = !!action.disabled;
            const ink = disabled ? colors.textSoft : colors.text;
            return (
              <Pressable
                key={action.key}
                disabled={disabled}
                style={[
                  styles.sheetRow,
                  index === actions.length - 1 && styles.sheetRowLast,
                ]}
                onPress={() => {
                  if (!disabled) {
                    animateOut(action.onPress);
                  }
                }}
              >
                <Image
                  source={action.icon}
                  style={[
                    styles.sheetIcon,
                    (action.key === 'view' || action.key === 'pdf') &&
                      styles.sheetIconLg,
                    disabled && styles.sheetIconDisabled,
                  ]}
                  resizeMode="contain"
                />
                <Text style={[styles.sheetText, { color: ink }]}>
                  {action.label}
                </Text>
              </Pressable>
            );
          })}
        </Animated.View>
      </View>
    </Modal>
  );
}

function UpdateConfirmDialog({
  visible,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { width, height } = useWindowDimensions();

  if (!visible) {
    return null;
  }

  return (
    <Modal
      transparent
      animationType="none"
      visible
      statusBarTranslucent
      presentationStyle="overFullScreen"
      onRequestClose={onCancel}
    >
      <View style={[styles.confirmRoot, { width, height }]}>
        <View style={styles.confirmDim} />
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View style={styles.confirmCard}>
          <InfoModalIcon size={48} />
          <Text style={styles.confirmText}>
            Поки генеруватиметься нова версія документу, деякі послуги можуть
            бути недоступні
          </Text>
          <Pressable style={styles.confirmPrimary} onPress={onConfirm}>
            <Text style={styles.confirmPrimaryText}>Оновити</Text>
          </Pressable>
          <Pressable
            style={styles.confirmCancel}
            onPress={onCancel}
            hitSlop={8}
          >
            <Text style={styles.confirmCancelText}>Скасувати</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function Ticker({
  text,
  updating = false,
}: {
  text: string;
  updating?: boolean;
}) {
  const translateX = useRef(new Animated.Value(0)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);
  const chunkRef = useRef('');
  const widthRef = useRef(0);
  const chunk = `${text} •  `;

  const startLoop = useCallback(
    (width: number) => {
      loopRef.current?.stop();
      translateX.setValue(0);
      if (width <= 0) {
        return;
      }
      loopRef.current = Animated.loop(
        Animated.timing(translateX, {
          toValue: -width,
          duration: Math.max(6800, width * 16),
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );
      loopRef.current.start();
    },
    [translateX],
  );

  const onChunkLayout = useCallback(
    (width: number) => {
      if (width <= 0) {
        return;
      }
      const chunkChanged = chunkRef.current !== chunk;
      const widthChanged = Math.abs(widthRef.current - width) > 0.5;
      if (!chunkChanged && !widthChanged && loopRef.current) {
        return;
      }
      chunkRef.current = chunk;
      widthRef.current = width;
      startLoop(width);
    },
    [chunk, startLoop],
  );

  useEffect(
    () => () => {
      loopRef.current?.stop();
    },
    [],
  );

  return (
    <View
      style={[styles.ticker, updating && styles.tickerUpdating]}
      pointerEvents="none"
    >
      <Animated.View
        style={[styles.tickerTrack, { transform: [{ translateX }] }]}
      >
        <Text
          key={chunk}
          onLayout={e => onChunkLayout(e.nativeEvent.layout.width)}
          style={[styles.tickerText, updating && styles.tickerTextUpdating]}
        >
          {chunk}
        </Text>
        <Text
          style={[styles.tickerText, updating && styles.tickerTextUpdating]}
        >
          {chunk}
        </Text>
        <Text
          style={[styles.tickerText, updating && styles.tickerTextUpdating]}
        >
          {chunk}
        </Text>
      </Animated.View>
    </View>
  );
}

export function CardScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const navigation =
    useNavigation<NativeStackNavigationProp<CardStackParamList>>();
  const progress = useRef(new Animated.Value(0)).current;
  const [isBack, setIsBack] = useState(false);
  const isBackRef = useRef(false);
  const busy = useRef(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [docPreviewOpen, setDocPreviewOpen] = useState(false);
  const [pdfOpen, setPdfOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [tickerText, setTickerText] = useState(getDocumentTickerText);
  const updateTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const updatingRef = useRef(false);
  const setScrim = useSheetScrim();

  const [cardHeight, setCardHeight] = useState(0);
  const cardWidth = width - 48;
  // Large square QR with ~16pt inset — matches Reserve+ back face.
  const qrSize = cardWidth - 14;
  const photoW = Math.round(cardWidth * 0.42);
  const photoH = Math.round(photoW * 1.28);

  const setUpdatingState = useCallback((value: boolean) => {
    updatingRef.current = value;
    setUpdating(value);
  }, []);

  useEffect(() => {
    setScrim(confirmOpen || docPreviewOpen || pdfOpen);
    return () => setScrim(false);
  }, [confirmOpen, docPreviewOpen, pdfOpen, setScrim]);

  useEffect(() => {
    const refreshTicker = () => setTickerText(getDocumentTickerText());
    const unsubDoc = subscribeDocumentUpdated(refreshTicker);
    const unsubNotify = subscribeNotifications(refreshTicker);
    return () => {
      unsubDoc();
      unsubNotify();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (updateTimer.current) {
        clearTimeout(updateTimer.current);
        updateTimer.current = null;
      }
    };
  }, []);

  const finishCardUpdate = useCallback(() => {
    if (updateTimer.current) {
      clearTimeout(updateTimer.current);
      updateTimer.current = null;
    }
    const updatedAt = peekPlannedReceivedAt() ?? new Date();
    // Drop updating first so notification emits cannot re-enter this path.
    setUpdatingState(false);
    completePendingCardUpdate();
    void saveDocumentUpdatedAt(updatedAt);
    setTickerText(getDocumentTickerText());
  }, [setUpdatingState]);

  const armUpdateTimer = useCallback(
    (delayMs: number) => {
      if (updateTimer.current) {
        clearTimeout(updateTimer.current);
      }
      setUpdatingState(true);
      updateTimer.current = setTimeout(finishCardUpdate, Math.max(0, delayMs));
    },
    [finishCardUpdate, setUpdatingState],
  );

  const startCardUpdate = () => {
    const delayMs = beginCardUpdateFlow();
    armUpdateTimer(delayMs);
  };

  // Resume only on mount / app foreground — not on every notification emit
  // (that race kept the yellow ticker stuck after the update finished).
  useEffect(() => {
    const resumePendingUpdate = () => {
      if (updateTimer.current || updatingRef.current) {
        return;
      }
      const remainingMs = getPendingCardUpdateRemainingMs();
      if (!remainingMs) {
        return;
      }
      armUpdateTimer(remainingMs);
    };

    resumePendingUpdate();
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') {
        resumePendingUpdate();
      }
    });
    return () => sub.remove();
  }, [armUpdateTimer]);

  // Safety net: response already landed (pending cleared) but ticker still yellow.
  useEffect(() => {
    return subscribeNotifications(() => {
      if (!updatingRef.current || hasPendingCardUpdate()) {
        return;
      }
      finishCardUpdate();
    });
  }, [finishCardUpdate]);

  useEffect(() => {
    const id = progress.addListener(({ value }) => {
      const back = value >= 0.5;
      if (back !== isBackRef.current) {
        isBackRef.current = back;
        setIsBack(back);
      }
    });
    return () => progress.removeListener(id);
  }, [progress]);

  const flipCard = () => {
    if (busy.current || menuOpen || confirmOpen || docPreviewOpen || pdfOpen) {
      return;
    }
    busy.current = true;
    Animated.timing(progress, {
      toValue: isBackRef.current ? 0 : 1,
      duration: 540,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      busy.current = false;
    });
  };

  const scaleX = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0.001, 1],
  });

  return (
    <View style={styles.root}>
      <View
        style={[
          styles.topRow,
          { paddingTop: insets.top + layout.screenTopInset },
        ]}
      >
        <Pressable
          style={styles.notify}
          onPress={() => navigation.navigate('Notifications')}
        >
          <Text style={styles.notifyText}>Сповіщення</Text>
          <BellIcon size={18} />
        </Pressable>
      </View>

      <View style={styles.center}>
        <Animated.View
          style={[
            styles.card,
            isBack ? styles.cardBack : styles.cardFront,
            {
              width: cardWidth,
              height: isBack && cardHeight ? cardHeight : undefined,
              borderRadius: isBack ? 16 : 8,
              transform: [{ scaleX }],
            },
          ]}
        >
          <Pressable style={styles.fill} onPress={flipCard}>
            {isBack ? (
              <View style={styles.backInner}>
                <Text style={styles.backKicker}>
                  QR-код дійсний до 10 червня 2027
                </Text>
                <Image
                  source={QR_IMAGE}
                  style={{
                    width: qrSize,
                    height: qrSize,
                    marginTop: 6,
                  }}
                  resizeMode="contain"
                />
              </View>
            ) : (
              <View
                style={styles.frontInner}
                onLayout={e => {
                  const h = Math.round(e.nativeEvent.layout.height);
                  setCardHeight(prev => (prev === h ? prev : h));
                }}
              >
                <View style={styles.cardHead}>
                  <Text style={styles.cardTitle}>Резерв ID</Text>
                  <CardMark size={45} />
                </View>

                <View style={styles.profileRow}>
                  <View
                    style={[styles.photo, { width: photoW, height: photoH }]}
                  >
                    <Image
                      source={PROFILE_PHOTO}
                      style={styles.photoImage}
                      resizeMode="cover"
                    />
                  </View>
                  <View style={styles.fields}>
                    <Text style={styles.fieldLabel}>Дата народження:</Text>
                    <Text style={styles.fieldValue}>20.03.1988</Text>
                    <Text style={[styles.fieldLabel, { marginTop: 14 }]}>
                      Відстрочка до:
                    </Text>
                    <Text style={styles.fieldValue}>10.06.2027</Text>
                  </View>
                </View>

                <Ticker
                  text={updating ? TICKER_UPDATING : tickerText}
                  updating={updating}
                />

                <View style={styles.nameRow}>
                  <View style={styles.nameBlock}>
                    <Text style={styles.role}>Військовозобов'язаний</Text>
                    <Text style={styles.name}>
                      ЧЕСНОКОВ{'\n'}ОЛЕКСІЙ{'\n'}Миколайович
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setMenuOpen(true)}
                    style={styles.fab}
                    hitSlop={8}
                  >
                    <PlusIcon />
                  </Pressable>
                </View>
              </View>
            )}
          </Pressable>
        </Animated.View>
      </View>

      <CardActionSheet
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        actions={[
          {
            key: 'view',
            label: 'Переглянути документ',
            icon: ACTION_INFO,
            onPress: () => {
              // Wait until action-sheet Modal fully unmounts, otherwise iOS
              // often refuses to present the next Modal.
              setTimeout(() => setDocPreviewOpen(true), 320);
            },
          },
          {
            key: 'pdf',
            label: 'Завантажити PDF',
            icon: ACTION_PDF,
            onPress: () => {
              // Wait until action-sheet Modal fully unmounts, otherwise iOS
              // often refuses to present the next Modal.
              setTimeout(() => setPdfOpen(true), 320);
            },
          },
          {
            key: 'refresh',
            label: 'Оновити документ',
            icon: ACTION_REFRESH,
            disabled: updating,
            onPress: () => setConfirmOpen(true),
          },
        ]}
      />

      <DocumentPreviewModal
        visible={docPreviewOpen}
        updating={updating}
        onClose={() => setDocPreviewOpen(false)}
      />

      <PdfQuickLookModal visible={pdfOpen} onClose={() => setPdfOpen(false)} />

      <UpdateConfirmDialog
        visible={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          startCardUpdate();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topRow: {
    paddingHorizontal: 24,
    alignItems: 'flex-end',
  },
  notify: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FFFFFF',
    paddingLeft: 10,
    paddingRight: 10,
    height: 32,
    borderRadius: radius.pill,
  },
  notifyText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    letterSpacing: -0.24,
    color: colors.text,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    width: '100%',
  },
  card: {
    overflow: 'hidden',
  },
  cardFront: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    borderRadius: 8,
  },
  cardBack: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: colors.cardBackBorder,
    borderRadius: 16,
  },
  fill: {
    flexGrow: 1,
  },
  frontInner: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
  },
  backInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  cardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    ...type.cardTitle,
    color: colors.text,
  },
  profileRow: {
    flexDirection: 'row',
    marginTop: 15,
    gap: 14,
  },
  photo: {
    borderRadius: radius.photo,
    backgroundColor: '#B7B6A3',
    overflow: 'hidden',
  },
  photoImage: {
    width: '100%',
    height: '104%',
  },
  fields: {
    flex: 1,
  },
  fieldLabel: {
    ...type.label,
    color: colors.textMuted,
  },
  fieldValue: {
    ...type.value,
    color: colors.text,
    marginTop: 7.2,
  },
  ticker: {
    marginTop: 58,
    marginHorizontal: -16,
    height: 26,
    backgroundColor: colors.marquee,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  tickerUpdating: {
    backgroundColor: colors.marqueeUpdating,
  },
  tickerTrack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tickerText: {
    ...type.ticker,
    color: 'rgb(245, 245, 237)',
  },
  tickerTextUpdating: {
    color: colors.text,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: 16,
    gap: 12,
  },
  nameBlock: {
    flex: 1,
  },
  role: {
    ...type.caption,
    color: colors.textMuted,
    marginTop: 13,
  },
  name: {
    ...type.name,
    marginTop: 8,
    color: colors.text,
  },
  fab: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backKicker: {
    ...type.caption,
    color: colors.text,
    textAlign: 'center',
    letterSpacing: -0.2,
    marginBottom: 2,
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 8,
    borderRadius: 16,
    paddingHorizontal: 22,
    paddingTop: 15,
    paddingBottom: 10,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#111111',
    marginBottom: 14,
  },
  sheetRow: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  sheetRowLast: {
    marginBottom: 4,
  },
  sheetIcon: {
    width: 22,
    height: 22,
  },
  sheetIconLg: {
    width: 24,
    height: 24,
  },
  sheetIconDisabled: {
    opacity: 0.35,
  },
  sheetText: {
    fontFamily: fonts.regular,
    fontSize: 16.4,
    color: colors.text,
    letterSpacing: -0.2,
  },
  confirmRoot: {
    justifyContent: 'center',
  },
  confirmDim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.overlay,
  },
  confirmCard: {
    marginHorizontal: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingTop: 28,
    paddingBottom: 22,
    paddingHorizontal: 22,
    alignItems: 'center',
  },
  confirmText: {
    marginTop: 18,
    marginBottom: 28,
    fontFamily: fonts.regular,
    fontSize: 17,
    lineHeight: 24,
    letterSpacing: -0.2,
    color: colors.text,
    textAlign: 'center',
  },
  confirmPrimary: {
    alignSelf: 'stretch',
    height: layout.primaryButtonHeight,
    borderRadius: 28,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmPrimaryText: {
    fontFamily: fonts.medium,
    fontSize: 17,
    color: colors.text,
  },
  confirmCancel: {
    marginTop: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  confirmCancelText: {
    fontFamily: fonts.medium,
    fontSize: 17,
    color: colors.text,
  },
});
