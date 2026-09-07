import {createNavigationContainerRef} from '@react-navigation/native';
import type {RootStackParamList} from './types';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function resetToPin() {
  if (navigationRef.isReady()) {
    navigationRef.reset({
      index: 0,
      routes: [{name: 'Pin'}],
    });
  }
}

export function showStrangeError() {
  if (navigationRef.isReady()) {
    navigationRef.navigate('StrangeError');
  }
}
