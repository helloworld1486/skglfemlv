module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|@sbaiahmed1/react-native-biometrics|react-native-gesture-handler|react-native-screens|react-native-safe-area-context|react-native-svg|react-native-qrcode-svg)/)',
  ],
};
