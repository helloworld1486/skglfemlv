import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  initialWindowMetrics,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { CardMark } from '../icons';
import { getDocumentTickerText } from '../documentUpdated';
import { colors, fonts, radius, type } from '../theme';

const TICKER_UPDATING = 'Потрібно почекати Оновлюємо документ';
const PROFILE_PHOTO = require('../assets/photo_5249113166237605017_x.jpg');
const TOP_GAP = 20;
const SHEET_RADIUS = 12;
const DISMISS_DY = 110;
const DISMISS_VY = 1.05;

function CheckIcon({ size = 18 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={11} fill={colors.green} />
      <Path
        d="M7.5 12.5 10.5 15.5 16.5 9"
        stroke="#FFFFFF"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function DocTicker({
  text,
  updating = false,
}: {
  text: string;
  updating?: boolean;
}) {
  const translateX = useRef(new Animated.Value(0)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);
  const chunk = `${text} •  `;

  const startLoop = useCallback(
    (w: number) => {
      loopRef.current?.stop();
      translateX.setValue(0);
      if (w <= 0) {
        return;
      }
      loopRef.current = Animated.loop(
        Animated.timing(translateX, {
          toValue: -w,
          duration: Math.max(6800, w * 16),
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );
      loopRef.current.start();
    },
    [translateX],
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
          onLayout={e => startLoop(e.nativeEvent.layout.width)}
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

function Row({
  label,
  value,
  stacked,
  last,
}: {
  label: string;
  value: string;
  stacked?: boolean;
  last?: boolean;
}) {
  if (stacked) {
    return (
      <View style={[styles.row, !last && styles.rowBorder]}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValueStacked}>{value}</Text>
      </View>
    );
  }
  return (
    <View style={[styles.rowInline, !last && styles.rowBorder]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValueInline}>{value}</Text>
    </View>
  );
}

export function DocumentPreviewModal({
  visible,
  onClose,
  updating = false,
}: {
  visible: boolean;
  onClose: () => void;
  updating?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const translateY = useRef(new Animated.Value(height)).current;
  const dim = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = React.useState(false);
  const [sheetDragging, setSheetDragging] = React.useState(false);
  const closing = useRef(false);
  const scrollY = useRef(0);

  const cardWidth = width - 48;
  const photoW = Math.round(cardWidth * 0.42);
  const photoH = Math.round(photoW * 1.28);
  const topSafe = Math.max(insets.top, initialWindowMetrics?.insets.top ?? 47);
  const topInset = topSafe + TOP_GAP;
  const bottomPad = Math.max(insets.bottom, 20) + 28;
  const tickerText = updating ? TICKER_UPDATING : getDocumentTickerText();

  const animateIn = useCallback(() => {
    closing.current = false;
    translateY.setValue(height);
    dim.setValue(0);
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 380,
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
  }, [dim, height, translateY]);

  const animateOut = useCallback(() => {
    if (closing.current) {
      return;
    }
    closing.current = true;
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: height,
        duration: 280,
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
      setSheetDragging(false);
      if (finished) {
        setMounted(false);
        onClose();
      }
    });
  }, [dim, height, onClose, translateY]);

  const snapBack = useCallback(() => {
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        bounciness: 0,
        speed: 18,
      }),
      Animated.timing(dim, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }),
    ]).start();
  }, [dim, translateY]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => {
          if (closing.current) {
            return false;
          }
          const pullingDown = g.dy > 6 && Math.abs(g.dy) > Math.abs(g.dx);
          return pullingDown && scrollY.current <= 1;
        },
        onPanResponderGrant: () => setSheetDragging(true),
        onPanResponderMove: (_, g) => {
          if (g.dy <= 0) {
            translateY.setValue(0);
            dim.setValue(1);
            return;
          }
          translateY.setValue(g.dy);
          dim.setValue(Math.max(0.2, 1 - g.dy / (height * 0.55)));
        },
        onPanResponderRelease: (_, g) => {
          setSheetDragging(false);
          if (g.dy > DISMISS_DY || g.vy > DISMISS_VY) {
            animateOut();
          } else {
            snapBack();
          }
        },
        onPanResponderTerminate: () => {
          setSheetDragging(false);
          snapBack();
        },
      }),
    [animateOut, dim, height, snapBack, translateY],
  );

  const handlePanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, g) =>
          Math.abs(g.dy) > 2 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderGrant: () => setSheetDragging(true),
        onPanResponderMove: (_, g) => {
          const dy = Math.max(0, g.dy);
          translateY.setValue(dy);
          dim.setValue(Math.max(0.2, 1 - dy / (height * 0.55)));
        },
        onPanResponderRelease: (_, g) => {
          setSheetDragging(false);
          if (g.dy > DISMISS_DY || g.vy > DISMISS_VY) {
            animateOut();
          } else {
            snapBack();
          }
        },
        onPanResponderTerminate: () => {
          setSheetDragging(false);
          snapBack();
        },
      }),
    [animateOut, dim, height, snapBack, translateY],
  );

  useEffect(() => {
    if (visible) {
      setMounted(true);
    }
  }, [visible]);

  useEffect(() => {
    if (mounted && visible) {
      requestAnimationFrame(() => animateIn());
    }
  }, [mounted, visible, animateIn]);

  if (!mounted) {
    return null;
  }

  return (
    <Modal
      transparent
      animationType="none"
      visible
      statusBarTranslucent
      onRequestClose={animateOut}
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
            backgroundColor: 'rgba(0,0,0,0.7)',
            opacity: dim,
          }}
        />
        <Pressable
          onPress={animateOut}
          style={{ position: 'absolute', top: 0, left: 0, width, height }}
        />

        <Animated.View
          style={[styles.sheet, { top: topInset, transform: [{ translateY }] }]}
          {...panResponder.panHandlers}
        >
          <View style={styles.handleHit} {...handlePanResponder.panHandlers}>
            <View style={styles.handle} />
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: bottomPad },
            ]}
            showsVerticalScrollIndicator={false}
            bounces
            scrollEventThrottle={16}
            onScroll={e => {
              scrollY.current = e.nativeEvent.contentOffset.y;
            }}
            scrollEnabled={!sheetDragging}
          >
            <View style={styles.headerBlock}>
              <View style={styles.header}>
                <Text style={styles.title}>Резерв ID</Text>
                <CardMark size={45} />
              </View>
              <DocTicker text={tickerText} updating={updating} />
            </View>

            <View style={styles.cards}>
              <View style={[styles.card, styles.profileCard]}>
                <Text style={styles.name}>
                  ТИХОНЕНКО{'\n'}МАКСИМ{'\n'}Миколайович
                </Text>
                <Text style={styles.role}>Військовозобов'язаний</Text>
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
                  <View style={styles.profileFields}>
                    <Text style={styles.fieldLabel}>Дата народження:</Text>
                    <Text style={styles.fieldValue}>06.02.1988</Text>
                    <Text style={[styles.fieldLabel, { marginTop: 14 }]}>
                      РНОКПП:
                    </Text>
                    <Text style={styles.fieldValue}>3217120212</Text>
                  </View>
                </View>
              </View>

              <View style={styles.card}>
                <Row label="Відстрочка до:" value="28.12.2026" />
                <Row
                  label="Тип відстрочки:"
                  value="П.2 ч.1 ст.25"
                  stacked
                  last
                />
              </View>

              <View style={styles.card}>
                <Row label="Постанова ВЛК:" value="Придатний" stacked />
                <Row label="Дата ВЛК:" value="24.07.2025" last />
              </View>

              <View style={styles.card}>
                <Row
                  label="ТЦК та СП:"
                  value="4 відділ Івано-Франківського РТЦК та СП (Рогатин)"
                  stacked
                />
                <Row label="Звання:" value="Солдат" />
                <Row label="ВОС:" value="969087" />
                <Row
                  label="Категорія обліку:"
                  value="Військовозобов'язаний"
                  stacked
                />
                <Text style={[styles.note, styles.rowBorder]}>
                  Потребує проходження базової загальновійськової підготовки,
                  Солдат резерву
                </Text>
                <Row
                  label="Номер в реєстрі Оберіг:"
                  value="300АД20362896II3200043"
                  stacked
                  last
                />
              </View>

              <View style={styles.card}>
                <Row label="Телефон:" value="+380 68 070 9153" stacked />
                <Row
                  label="Email:"
                  value="maksym.tykhonenko88@gmail.com"
                  stacked
                />
                <Row
                  label="Адреса проживання:"
                  value="Україна, Київська область, СВЯТОПЕТРІВСЬКЕ, ВУЛ.ШЕВЧЕНКА, Б. 14, кв."
                  stacked
                  last
                />
              </View>

              <View style={styles.card}>
                <View style={[styles.statusRow, styles.rowBorder]}>
                  <CheckIcon />
                  <Text style={styles.statusText}>Дані оновлено вчасно</Text>
                </View>
                <Row
                  label="Дата останнього уточнення даних:"
                  value="04.09.2026"
                  last
                />
              </View>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.bg,
    borderTopLeftRadius: SHEET_RADIUS,
    borderTopRightRadius: SHEET_RADIUS,
    overflow: 'hidden',
  },
  handleHit: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 36,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#111111',
  },
  headerBlock: {
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  title: {
    ...type.cardTitle,
    color: colors.text,
  },
  ticker: {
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  cards: {
    paddingHorizontal: 16,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
  },
  profileCard: {
    paddingTop: 16,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  name: {
    ...type.name,
    color: colors.text,
    marginBottom: 14,
  },
  role: {
    fontFamily: fonts.regular,
    fontSize: 15.4,
    color: '#000',
    marginBottom: 16,
  },
  profileRow: {
    flexDirection: 'row',
    gap: 14,
  },
  photo: {
    borderRadius: radius.photo,
    backgroundColor: '#B7B6A3',
    overflow: 'hidden',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  profileFields: {
    flex: 1,
    paddingTop: 6,
    justifyContent: 'flex-start',
  },
  fieldLabel: {
    fontFamily: fonts.regular,
    fontSize: 15.4,
    color: '#000',
  },
  fieldValue: {
    fontFamily: fonts.regular,
    fontSize: 15.8,
    color: colors.text,
    marginTop: 6,
  },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowInline: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    paddingLeft: 16,
    paddingRight: 44,
    paddingVertical: 14,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E6E5DA',
  },
  rowLabel: {
    fontFamily: fonts.regular,
    fontSize: 15.4,
    lineHeight: 20,
    color: colors.text,
    flexShrink: 1,
  },
  rowValueInline: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
    textAlign: 'right',
  },
  rowValueStacked: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
    marginTop: 6,
  },
  note: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  statusText: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    bottom: 1,
  },
});
