import type { NavigatorScreenParams } from '@react-navigation/native';

export type CardStackParamList = {
  CardHome: undefined;
  Notifications: undefined;
};

export type ServicesStackParamList = {
  ServicesHome: undefined;
  FixDataOnline: undefined;
  ElectronicQueue: undefined;
  FinesIntro: undefined;
  VlkIntro: undefined;
  ExtendedData: undefined;
  UpdateContacts: undefined;
  ServiceResult: { serviceId: string };
};

export type MenuStackParamList = {
  MenuHome: undefined;
  Sessions: undefined;
  Settings: undefined;
  Faq: undefined;
  Support: undefined;
  Privacy: undefined;
};

export type MainTabParamList = {
  CardTab: NavigatorScreenParams<CardStackParamList>;
  ServicesTab: NavigatorScreenParams<ServicesStackParamList>;
  VacanciesTab: undefined;
  MenuTab: NavigatorScreenParams<MenuStackParamList>;
};

export type RootStackParamList = {
  Loader: undefined;
  Pin: undefined;
  Main: undefined;
  StrangeError: undefined;
};
