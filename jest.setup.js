jest.mock('react-native-gesture-handler', () => {
  const RN = require('react-native');
  return {
    GestureHandlerRootView: RN.View,
    GestureDetector: RN.View,
    Swipeable: RN.View,
    DrawerLayout: RN.View,
    State: {},
    PanGestureHandler: RN.View,
    TapGestureHandler: RN.View,
    LongPressGestureHandler: RN.View,
    NativeViewGestureHandler: RN.View,
    BaseButton: RN.View,
    RectButton: RN.View,
    BorderlessButton: RN.View,
    TouchableOpacity: RN.TouchableOpacity,
    ScrollView: RN.ScrollView,
    FlatList: RN.FlatList,
    gestureHandlerRootHOC: (c: unknown) => c,
    Directions: {},
  };
});

jest.mock('react-native-qrcode-svg', () => {
  const RN = require('react-native');
  return RN.View;
});

jest.mock('@sbaiahmed1/react-native-biometrics', () => ({
  isSensorAvailable: jest.fn(async () => ({
    available: false,
    isDeviceSecure: false,
  })),
  simplePrompt: jest.fn(async () => ({success: false})),
  authenticateWithOptions: jest.fn(async () => ({success: false})),
}));

jest.mock('react-native-svg', () => {
  const RN = require('react-native');
  return {
    __esModule: true,
    default: RN.View,
    Svg: RN.View,
    Path: RN.View,
    Rect: RN.View,
    G: RN.View,
    Circle: RN.View,
  };
});
