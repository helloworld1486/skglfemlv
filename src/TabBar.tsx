import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CardTabIcon, DiamondIcon, GridIcon, MenuIcon } from './icons';
import { colors, fonts } from './theme';

const META: Record<string, { label: string; Icon: typeof CardTabIcon }> = {
  CardTab: { label: 'Резерв ID', Icon: CardTabIcon },
  ServicesTab: { label: 'Сервіси', Icon: GridIcon },
  VacanciesTab: { label: 'Вакансії', Icon: DiamondIcon },
  MenuTab: { label: 'Меню', Icon: MenuIcon },
};

const TAB_ROOT: Record<string, string> = {
  CardTab: 'CardHome',
  ServicesTab: 'ServicesHome',
  VacanciesTab: 'VacanciesTab',
  MenuTab: 'MenuHome',
};

const TAB_ROOTS: Record<string, string | readonly string[]> = {
  CardTab: 'CardHome',
  ServicesTab: 'ServicesHome',
  VacanciesTab: 'VacanciesTab',
  MenuTab: 'MenuHome',
};

function isTabRootScreen(tabName: string, routeName: string | undefined) {
  const root = TAB_ROOTS[tabName];
  if (!root) {
    return true;
  }
  const focused = routeName ?? (Array.isArray(root) ? root[0] : root);
  return Array.isArray(root) ? root.includes(focused) : root === focused;
}

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const activeRoute = state.routes[state.index];
  const focusedRoute = getFocusedRouteNameFromRoute(activeRoute);

  // Hide tab bar on nested stack screens.
  if (!isTabRootScreen(activeRoute.name, focusedRoute)) {
    return null;
  }

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom) }]}>
      {state.routes.map((route, index) => {
        const meta = META[route.name] ?? META.CardTab;
        const on = state.index === index;
        const Icon = meta.Icon;

        return (
          <Pressable
            key={route.key}
            style={styles.item}
            onPress={() => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (event.defaultPrevented) {
                return;
              }

              if (on) {
                const root = TAB_ROOT[route.name];
                if (root && root !== route.name) {
                  navigation.navigate(route.name, { screen: root });
                }
                return;
              }

              navigation.navigate(route.name);
            }}
          >
            <View style={styles.iconSlot}>
              <Icon color={colors.text} active={on} />
            </View>
            <Text
              style={[styles.label, on ? styles.labelOn : styles.labelOff]}
              numberOfLines={1}
            >
              {meta.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.tabBar,
    flexDirection: 'row',
    borderTopWidth: 1.2,
    borderTopColor: '#C9C9BE',
    paddingTop: 12,
  },
  item: {
    flex: 1,
    height: 42,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  iconSlot: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginTop: 4,
    height: 14,
    lineHeight: 14,
    fontSize: 10.8,
    letterSpacing: -0.1,
    color: colors.text,
    textAlign: 'center',
    includeFontPadding: false,
  },
  labelOff: {
    fontFamily: fonts.regular,
    fontWeight: 'normal',
  },
  labelOn: {
    fontFamily: fonts.bold,
    fontWeight: 'normal',
  },
});
