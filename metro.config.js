const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const defaultConfig = getDefaultConfig(__dirname);
const assetExts = defaultConfig.resolver.assetExts.filter(ext => ext !== 'pdf');

const config = {
  resolver: {
    assetExts: [...assetExts, 'pdf'],
  },
};

module.exports = mergeConfig(defaultConfig, config);
