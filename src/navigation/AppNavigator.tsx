import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { PinScreen } from '../screens/PinScreen';
import { LoaderScreen } from '../screens/LoaderScreen';
import { CardScreen } from '../screens/CardScreen';
import { ServicesScreen } from '../screens/ServicesScreen';
import { VacanciesTabRoot } from '../screens/VacanciesTabRoot';
import { MenuScreen } from '../screens/MenuScreen';
import {
  FaqScreen,
  NotificationsScreen,
  PrivacyScreen,
  SessionsScreen,
  SettingsScreen,
  SupportScreen,
} from '../screens/StackScreens';
import { ExtendedDataScreen } from '../screens/services/ExtendedDataScreen';
import { FinesIntroScreen } from '../screens/services/FinesIntroScreen';
import { ElectronicQueueScreen } from '../screens/services/ElectronicQueueScreen';
import { FixDataOnlineScreen } from '../screens/services/FixDataOnlineScreen';
import { UpdateContactsScreen } from '../screens/services/UpdateContactsScreen';
import {
  ServiceResultScreen,
  StrangeErrorScreen,
} from '../screens/services/ServiceResultScreen';
import { VlkIntroScreen } from '../screens/services/VlkIntroScreen';
import { TabBar } from '../TabBar';
import { colors } from '../theme';
import { navigationRef } from './ref';
import { SheetScrimProvider } from './sheetScrim';
import type {
  CardStackParamList,
  MainTabParamList,
  MenuStackParamList,
  RootStackParamList,
  ServicesStackParamList,
} from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();
const CardStack = createNativeStackNavigator<CardStackParamList>();
const ServicesStack = createNativeStackNavigator<ServicesStackParamList>();
const MenuStack = createNativeStackNavigator<MenuStackParamList>();

const stackOptions = {
  headerShown: false,
  animation: 'default',
  presentation: 'card',
  contentStyle: { backgroundColor: colors.bg },
} as const;

function CardNavigator() {
  return (
    <CardStack.Navigator screenOptions={stackOptions}>
      <CardStack.Screen name="CardHome" component={CardScreen} />
      <CardStack.Screen name="Notifications" component={NotificationsScreen} />
    </CardStack.Navigator>
  );
}

function ServicesNavigator() {
  return (
    <ServicesStack.Navigator screenOptions={stackOptions}>
      <ServicesStack.Screen name="ServicesHome" component={ServicesScreen} />
      <ServicesStack.Screen
        name="FixDataOnline"
        component={FixDataOnlineScreen}
      />
      <ServicesStack.Screen
        name="ElectronicQueue"
        component={ElectronicQueueScreen}
      />
      <ServicesStack.Screen name="FinesIntro" component={FinesIntroScreen} />
      <ServicesStack.Screen name="VlkIntro" component={VlkIntroScreen} />
      <ServicesStack.Screen
        name="ExtendedData"
        component={ExtendedDataScreen}
      />
      <ServicesStack.Screen
        name="UpdateContacts"
        component={UpdateContactsScreen}
      />
      <ServicesStack.Screen
        name="ServiceResult"
        component={ServiceResultScreen}
      />
    </ServicesStack.Navigator>
  );
}

function VacanciesNavigator() {
  return <VacanciesTabRoot />;
}

function MenuNavigator() {
  return (
    <MenuStack.Navigator screenOptions={stackOptions}>
      <MenuStack.Screen name="MenuHome" component={MenuScreen} />
      <MenuStack.Screen name="Sessions" component={SessionsScreen} />
      <MenuStack.Screen name="Settings" component={SettingsScreen} />
      <MenuStack.Screen name="Faq" component={FaqScreen} />
      <MenuStack.Screen name="Support" component={SupportScreen} />
      <MenuStack.Screen name="Privacy" component={PrivacyScreen} />
    </MenuStack.Navigator>
  );
}

function MainTabs() {
  const [scrim, setScrim] = useState(false);

  return (
    <SheetScrimProvider value={setScrim}>
      <View style={styles.tabs}>
        <Tab.Navigator
          tabBar={props => <TabBar {...props} />}
          screenOptions={{
            headerShown: false,
            unmountOnBlur: true,
            animation: 'none',
            freezeOnBlur: true,
          }}
        >
          <Tab.Screen name="CardTab" component={CardNavigator} />
          <Tab.Screen name="ServicesTab" component={ServicesNavigator} />
          <Tab.Screen name="VacanciesTab" component={VacanciesNavigator} />
          <Tab.Screen name="MenuTab" component={MenuNavigator} />
        </Tab.Navigator>
        {scrim ? <View pointerEvents="none" style={styles.scrim} /> : null}
      </View>
    </SheetScrimProvider>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flex: 1,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
});

export function AppNavigator() {
  return (
    <NavigationContainer ref={navigationRef}>
      <RootStack.Navigator
        initialRouteName="Loader"
        screenOptions={{
          headerShown: false,
          animation: 'none',
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <RootStack.Screen name="Loader" component={LoaderScreen} />
        <RootStack.Screen name="Pin" component={PinScreen} />
        <RootStack.Screen name="Main" component={MainTabs} />
        <RootStack.Screen
          name="StrangeError"
          component={StrangeErrorScreen}
          options={{
            animation: 'default',
            presentation: 'card',
            contentStyle: { backgroundColor: colors.bg },
          }}
        />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
