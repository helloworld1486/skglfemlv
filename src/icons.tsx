import React from 'react';
import { Image, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

const BRAND_LOGO = require('./assets/brand_logo.png');
const BRAND_LOGO_RATIO = 1161 / 1355;
const PLUS_ICON = require('./assets/plus_icon.png');
const CARD_PLUS_BUTTON = require('./assets/card-plus-button.png');
export const CARD_PLUS_ASPECT = 1276 / 1024;
const NOTIFICATION_ICON = require('./assets/notification_icon.png');
const NOTIFICATION_ICON_RATIO = 1312 / 1199;
const TAB1_ICON = require('./assets/tab1.png');
const TAB1_ACTIVE = require('./assets/tab1-active.png');
const TAB2_ICON = require('./assets/tab2.png');
const TAB2_ACTIVE = require('./assets/tab2-active.png');
const TAB3_ICON = require('./assets/tab3.png');
const TAB3_ACTIVE = require('./assets/tab3-active.png');
const TAB4_ICON = require('./assets/tab4.png');
const TAB4_ACTIVE = require('./assets/tab4-active.png');
const FACE_ICON = require('./assets/face.png');
const FACE_RATIO = 1402 / 1122;
const CLEAR_ICON = require('./assets/clear_icon.png');
const CLEAR_RATIO = 1536 / 1024;
const INFO_MODAL_ICON = require('./assets/info-icon-modal.png');
const BACK_ARROW_ICON = require('./assets/back-arrow.png');
const ARROW_RIGHT_ICON = require('./assets/arrow-right.png');
const MENU_FAQ_ICON = require('./assets/menu-faq.png');
const MENU_COPY_ICON = require('./assets/menu-copy.png');
const MENU_PHONE_ICON = require('./assets/menu-phone.png');
const MENU_SUPPORT_ICON = require('./assets/menu-support.png');
const MENU_SCAN_ICON = require('./assets/menu-scan.png');
const MENU_FAQ_RATIO = 699 / 645;
const MENU_COPY_RATIO = 646 / 642;
const MENU_PHONE_RATIO = 503 / 877;
const MENU_SUPPORT_RATIO = 825 / 820;
const MENU_SCAN_RATIO = 585 / 558;
const VIBER_ICON = require('./assets/viber.png');
const VIBER_RATIO = 804 / 846;

export type IconProps = {
  color?: string;
  size?: number;
  active?: boolean;
};

function Canvas({
  size,
  children,
}: {
  size: number;
  children: React.ReactNode;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {children}
    </Svg>
  );
}

function AssetIcon({
  source,
  ratio,
  color,
  size,
  opacity = 1,
}: {
  source: number;
  ratio: number;
  color?: string;
  size: number;
  opacity?: number;
}) {
  return (
    <Image
      source={source}
      style={{ width: size * ratio, height: size, tintColor: color, opacity }}
      resizeMode="contain"
    />
  );
}

export function BellIcon({ color = '#111' }: IconProps) {
  return (
    <AssetIcon
      source={NOTIFICATION_ICON}
      ratio={NOTIFICATION_ICON_RATIO}
      color={color}
      size={19}
    />
  );
}

function TabAsset({
  source,
  size,
  zoom = 1,
}: {
  source: number;
  size: number;
  zoom?: number;
}) {
  const img = size * zoom;
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <Image
        source={source}
        style={{ width: img, height: img }}
        resizeMode="contain"
      />
    </View>
  );
}

export function CardTabIcon({ size = 24, active = true }: IconProps) {
  // Fit height in the slot, then stretch slightly on X for a wider card.
  const img = size * 1.03;
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Image
        source={active ? TAB1_ICON : TAB1_ACTIVE}
        style={{ width: img, height: img, transform: [{ scaleX: 1.1 }] }}
        resizeMode="contain"
      />
    </View>
  );
}

export function GridIcon({ size = 24, active = true }: IconProps) {
  const zoom = active ? 1.61 : 1.6;
  const img = size * zoom;
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <Image
        source={active ? TAB2_ACTIVE : TAB2_ICON}
        style={{ width: img, height: img, transform: [{ scaleX: 1.08 }] }}
        resizeMode="contain"
      />
    </View>
  );
}

export function DiamondIcon({ size = 24, active = true }: IconProps) {
  // Tight-cropped assets; zoom keeps full glyph in the 24px slot.
  return (
    <TabAsset
      source={active ? TAB3_ACTIVE : TAB3_ICON}
      size={size}
      zoom={1.12}
    />
  );
}

export function MenuIcon({ size = 24, active = true }: IconProps) {
  // Match optical width of the hamburger (~21px); inactive asset has less padding.
  return (
    <TabAsset
      source={active ? TAB4_ACTIVE : TAB4_ICON}
      size={size}
      zoom={active ? 2.45 : 1.08}
    />
  );
}

export function ChevronRight({ color = '#111', size = 18 }: IconProps) {
  // arrow-right.png has large padding; mild zoom so glyph isn't tiny or huge.
  const img = size * 1.35;
  return (
    <Image
      source={ARROW_RIGHT_ICON}
      style={{ width: img, height: img, tintColor: color }}
      resizeMode="contain"
    />
  );
}

export function PhoneIcon({ color = '#111', size = 22 }: IconProps) {
  return (
    <Image
      source={MENU_PHONE_ICON}
      style={{
        width: size * MENU_PHONE_RATIO,
        height: size,
        tintColor: color,
        transform: [{ scaleX: 1.2 }],
      }}
      resizeMode="contain"
    />
  );
}

export function GearIcon({ color = '#111', size = 22 }: IconProps) {
  return (
    <Canvas size={size}>
      <Path
        d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
        stroke={color}
        strokeWidth={2.1}
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={2.2} />
    </Canvas>
  );
}

export function FaqIcon({ color = '#111', size = 20 }: IconProps) {
  return (
    <AssetIcon
      source={MENU_FAQ_ICON}
      ratio={MENU_FAQ_RATIO}
      color={color}
      size={size}
    />
  );
}

export function SupportIcon({ color = '#111', size = 22 }: IconProps) {
  return (
    <AssetIcon
      source={MENU_SUPPORT_ICON}
      ratio={MENU_SUPPORT_RATIO}
      color={color}
      size={size}
    />
  );
}

export function CopyIcon({ color = '#111', size = 20 }: IconProps) {
  return (
    <AssetIcon
      source={MENU_COPY_ICON}
      ratio={MENU_COPY_RATIO}
      color={color}
      size={size}
    />
  );
}

export function ViberIcon({ size = 24 }: IconProps) {
  return (
    <Image
      source={VIBER_ICON}
      style={{ width: size * VIBER_RATIO, height: size }}
      resizeMode="contain"
    />
  );
}

export function CheckboxCheckIcon({ color = '#111111', size = 16 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6.2 12.4 10.1 16.3 18.1 7.6"
        stroke={color}
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CheckCircle({ size = 32 }: IconProps) {
  return (
    <Canvas size={size}>
      <Circle cx="12" cy="12" r="9.2" fill="#F58220" />
      <Path
        d="M8.4 12.2 10.7 14.4 15.6 9.4"
        stroke="#fff"
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Canvas>
  );
}

export function FaceIdIcon({ color = '#111111', size = 60 }: IconProps) {
  return (
    <AssetIcon
      source={FACE_ICON}
      ratio={FACE_RATIO}
      color={color}
      size={size}
    />
  );
}

export function BackspaceIcon({ size = 34 }: IconProps) {
  return <AssetIcon source={CLEAR_ICON} ratio={CLEAR_RATIO} size={size} />;
}

export function BackArrow({ color = '#111', size = 18 }: IconProps) {
  // Asset has ~40% content fill; zoom so the glyph matches ~half the 40pt back button.
  const img = size * 2.45;
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <Image
        source={BACK_ARROW_ICON}
        style={{ width: img, height: img, tintColor: color }}
        resizeMode="contain"
      />
    </View>
  );
}

export function CardMark({ size = 22 }: IconProps) {
  return (
    <Image
      source={BRAND_LOGO}
      style={{ width: size * BRAND_LOGO_RATIO, height: size, top: 3 }}
      resizeMode="contain"
    />
  );
}

export function CardPlusButton({ size }: { size: number }) {
  return (
    <Image
      source={CARD_PLUS_BUTTON}
      style={{ width: size * CARD_PLUS_ASPECT, height: size }}
      resizeMode="contain"
    />
  );
}

export function PlusIcon({ color = '#111', size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3v18M3 12h18"
        stroke={color}
        strokeWidth={5.3}
        strokeLinecap="square"
      />
    </Svg>
  );
}

export function InfoCircleIcon({ color = '#111', size = 24 }: IconProps) {
  return (
    <Canvas size={size}>
      <Circle cx="12" cy="12" r="8.4" stroke={color} strokeWidth={1.7} />
      <Path
        d="M12 10.6V17"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Circle cx="12" cy="7.6" r="1.05" fill={color} />
    </Canvas>
  );
}

export function InfoModalIcon({ size = 48 }: IconProps) {
  const img = size * 1.55;
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <Image
        source={INFO_MODAL_ICON}
        style={{ width: img, height: img }}
        resizeMode="contain"
      />
    </View>
  );
}

export function FileIcon({ color = '#111', size = 24 }: IconProps) {
  return (
    <Canvas size={size}>
      <Path
        d="M7 3.4h7.2L19.4 8.6V20.6H7V3.4Z"
        stroke={color}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <Path
        d="M14.1 3.6v5.2h5.1"
        stroke={color}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
    </Canvas>
  );
}

export function RefreshIcon({ color = '#111', size = 24 }: IconProps) {
  return (
    <Canvas size={size}>
      <Path
        d="M19.2 12a7.2 7.2 0 1 1-2.1-5.1"
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      <Path
        d="M19.4 4.6v4.4h-4.4"
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Canvas>
  );
}

export function ScanIcon({ color = '#111', size = 21 }: IconProps) {
  return (
    <AssetIcon
      source={MENU_SCAN_ICON}
      ratio={MENU_SCAN_RATIO}
      color={color}
      size={size}
    />
  );
}
