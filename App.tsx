/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, {useEffect} from 'react';
import {StatusBar, StyleSheet, View} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {AppNavigator} from './src/navigation/AppNavigator';
import {hydrateNotifications} from './src/notifications';
import {
  hydrateDocumentUpdatedAt,
  reconcileDocumentWithNotifications,
} from './src/documentUpdated';

function App() {
  useEffect(() => {
    void (async () => {
      await Promise.all([
        hydrateNotifications(),
        hydrateDocumentUpdatedAt(),
      ]);
      reconcileDocumentWithNotifications();
    })();
  }, []);

  return (
    <View style={styles.root}>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <AppNavigator />
      </SafeAreaProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#201E1C',
  },
});

export default App;
