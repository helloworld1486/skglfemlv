import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { materializeDocumentPdf } from '../shareDocumentPdf';
import { fonts } from '../theme';

const PAGE = require('../assets/military-document-page.png');
const ICON_PAGES = require('../assets/ql-pages.png');
const ICON_SHARE = require('../assets/ql-share.png');
const ICON_SEARCH = require('../assets/ql-search.png');
const ICON_CHEVRON = require('../assets/ql-chevron.png');

/** Same as iOS Quick Look chrome in the reference. */
const BG = 'rgb(249, 251, 250)';
const NAV_CONTENT_H = 44;
const TOOL_CONTENT_H = 44;
const ZOOM_SCALE = 1.55;

type Props = {
  visible: boolean;
  onClose: () => void;
};

/**
 * iOS QuickLook-style preview for the military registration PDF
 * (Done + title + page pill + share/search toolbar).
 */
export function PdfQuickLookModal({ visible, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const opacity = useRef(new Animated.Value(0)).current;
  const [busyShare, setBusyShare] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const pageMeta = Image.resolveAssetSource(PAGE);
  const aspect =
    pageMeta?.width && pageMeta?.height
      ? pageMeta.height / pageMeta.width
      : 1626 / 1160;

  const topChrome = insets.top + 4 + NAV_CONTENT_H;
  const bottomChrome = Math.max(insets.bottom, 10) + TOOL_CONTENT_H;
  const availH = Math.max(120, height - topChrome - bottomChrome);
  const availW = width;

  // Fit inside stage: full width preferred, never crop, keep aspect, center.
  let fitW = availW;
  let fitH = fitW * aspect;
  if (fitH > availH) {
    fitH = availH;
    fitW = fitH / aspect;
  }

  const pageW = zoomed ? fitW * ZOOM_SCALE : fitW;
  const pageH = zoomed ? fitH * ZOOM_SCALE : fitH;

  useEffect(() => {
    if (!visible) {
      opacity.setValue(0);
      setZoomed(false);
      return;
    }
    Animated.timing(opacity, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [opacity, visible]);

  const close = useCallback(() => {
    Animated.timing(opacity, {
      toValue: 0,
      duration: 160,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        onClose();
      }
    });
  }, [onClose, opacity]);

  const onShare = useCallback(async () => {
    if (busyShare) {
      return;
    }
    setBusyShare(true);
    try {
      const path = await materializeDocumentPdf();
      const url = path.startsWith('file://') ? path : `file://${path}`;
      await Share.share({
        url,
        title: 'Військово-обліковий документ.pdf',
      });
    } catch {
      // ignore cancel / missing file
    } finally {
      setBusyShare(false);
    }
  }, [busyShare]);

  const toggleZoom = useCallback(() => {
    setZoomed(z => !z);
  }, []);

  const pageImage = (
    <Image
      source={PAGE}
      style={{ width: pageW, height: pageH }}
      resizeMode="contain"
    />
  );

  return (
    <Modal
      visible={visible}
      animationType="none"
      transparent
      statusBarTranslucent
      onRequestClose={close}
    >
      <Animated.View style={[styles.root, { opacity }]}>
        <View style={[styles.nav, { paddingTop: insets.top + 4 }]}>
          <View style={styles.navBar}>
            <View style={styles.navTitleWrap} pointerEvents="none">
              <Text
                style={styles.navTitle}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                Військово-обліковий документ
              </Text>
              <Image
                source={ICON_CHEVRON}
                style={styles.navChevron}
                resizeMode="contain"
              />
            </View>
            <Pressable onPress={close} hitSlop={12} style={styles.navDone}>
              <Text style={styles.done}>Done</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.stage}>
          <View style={styles.pagePill}>
            <Image
              source={ICON_PAGES}
              style={styles.pagePillIcon}
              resizeMode="contain"
            />
            <Text style={styles.pagePillText}>1 із 1</Text>
          </View>
          {zoomed ? (
            <ScrollView
              style={styles.zoomScroll}
              contentContainerStyle={styles.zoomContent}
              showsVerticalScrollIndicator={false}
              showsHorizontalScrollIndicator={false}
              bounces
            >
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                bounces
                contentContainerStyle={styles.zoomContentH}
              >
                {pageImage}
              </ScrollView>
            </ScrollView>
          ) : (
            <View style={styles.pageCenter}>{pageImage}</View>
          )}
        </View>

        <View
          style={[
            styles.toolbar,
            { paddingBottom: Math.max(insets.bottom, 10) },
          ]}
        >
          <Pressable onPress={onShare} hitSlop={10} style={styles.toolBtn}>
            <Image
              source={ICON_SHARE}
              style={styles.toolIcon}
              resizeMode="contain"
            />
          </Pressable>
          <View style={styles.toolSpacer} />
          <Pressable onPress={toggleZoom} hitSlop={10} style={styles.toolBtn}>
            <Image
              source={ICON_SEARCH}
              style={styles.toolIcon}
              resizeMode="contain"
            />
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
  },
  nav: {
    backgroundColor: BG,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  navBar: {
    height: 36,
    position: 'relative',
    justifyContent: 'center',
  },
  navTitleWrap: {
    position: 'absolute',
    left: -22,
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 52,
    marginRight: 10,
  },
  navTitle: {
    flexShrink: 1,
    fontFamily: fonts.regular,
    fontSize: 20,
    letterSpacing: -0.7,
    color: '#000',
    textAlign: 'center',
  },
  navChevron: {
    width: 20,
    height: 20,
    flexShrink: 0,
  },
  navDone: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    zIndex: 1,
  },
  done: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: '#007AFF',
  },
  stage: {
    flex: 1,
    backgroundColor: BG,
    overflow: 'hidden',
  },
  pageCenter: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
  },
  zoomScroll: {
    flex: 1,
  },
  zoomContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  zoomContentH: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  pagePill: {
    position: 'absolute',
    top: 12,
    left: 14,
    zIndex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: 21,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  pagePillIcon: {
    width: 22,
    height: 22,
  },
  pagePillText: {
    fontFamily: fonts.regular,
    fontSize: 15,
    letterSpacing: -0.2,
    color: '#111',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 8,
    backgroundColor: BG,
  },
  toolBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolIcon: {
    width: 26,
    height: 26,
  },
  toolSpacer: {
    flex: 1,
  },
});
