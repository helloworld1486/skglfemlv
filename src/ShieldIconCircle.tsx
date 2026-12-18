import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

const SHIELD_ICON = require('./assets/camera-access-shield.png');

export function ShieldIconCircle() {
  return (
    <View style={styles.iconCircle}>
      <Image source={SHIELD_ICON} style={styles.icon} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  iconCircle: {
    width: 138,
    height: 138,
    borderRadius: 69,
    borderWidth: 6.5,
    borderColor: 'rgb(132, 129, 126)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  icon: {
    width: 72,
    height: 72,
  },
});
