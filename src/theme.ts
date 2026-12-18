export const fonts = {
  thin: 'e-Ukraine-Thin',
  ultraLight: 'e-Ukraine-UltraLight',
  light: 'e-Ukraine-Light',
  regular: 'e-Ukraine-Regular',
  medium: 'e-Ukraine-Medium',
  bold: 'e-Ukraine-Bold',
  headThin: 'e-UkraineHead-Thin',
  headUltraLight: 'e-UkraineHead-UltraLight',
  headLight: 'e-UkraineHead-Light',
  headRegular: 'e-UkraineHead-Regular',
  headMedium: 'e-UkraineHead-Medium',
  headBold: 'e-UkraineHead-Bold',
  headLogo: 'e-UkraineHead-LOGO',
} as const;

export const font = {
  display: { fontFamily: fonts.headBold },
  title: { fontFamily: fonts.headBold },
  heading: { fontFamily: fonts.headMedium },
  logo: { fontFamily: fonts.headLogo },
  body: { fontFamily: fonts.regular },
  medium: { fontFamily: fonts.medium },
  bold: { fontFamily: fonts.bold },
  light: { fontFamily: fonts.light },
} as const;

/** Sizes/weights as on the reference recording. */
export const type = {
  screenTitle: {
    fontFamily: fonts.regular,
    fontSize: 31,
    lineHeight: 36,
    letterSpacing: -0.64,
  },
  cardTitle: {
    fontFamily: fonts.regular,
    fontSize: 25,
    letterSpacing: -0.38,
  },
  name: {
    fontFamily: 'e-Ukraine-Regular',
    fontSize: 23,
    lineHeight: 28,
  },
  heading: {
    fontFamily: fonts.headMedium,
    fontSize: 20,
    letterSpacing: -0.2,
  },
  unavailable: {
    fontFamily: fonts.headBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.32,
    textAlign: 'center' as const,
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 17,
  },
  button: {
    fontFamily: fonts.medium,
    fontSize: 16,
  },
  label: {
    fontFamily: fonts.regular,
    fontSize: 15.2,
  },
  value: {
    fontFamily: fonts.regular,
    fontSize: 17.2,
  },
  caption: {
    fontFamily: fonts.regular,
    fontSize: 14.5,
  },
  version: {
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  ticker: {
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  notify: {
    fontFamily: fonts.medium,
    fontSize: 14,
  },
  tab: {
    fontFamily: fonts.regular,
    fontSize: 10.5,
    fontWeight: 'normal' as const,
  },
  tabOn: {
    fontFamily: fonts.bold,
    fontSize: 10.5,
    fontWeight: 'normal' as const,
  },
  pinTitle: {
    fontFamily: fonts.regular,
    fontSize: 28,
    lineHeight: 26,
  },
  pinKey: {
    fontFamily: fonts.regular,
    fontSize: 34,
    lineHeight: 34,
  },
  pinForgot: {
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 20,
  },
} as const;

export const colors = {
  bg: '#DAD9C3',
  bgPin: '#E0E1D1',
  surface: '#FFFFFF',
  tabBar: '#F8F8F8',
  tabActive: '#E8E8E8',
  card: '#CDCDB4',
  cardBack: '#F4F3EE',
  cardBorder: 'rgb(152, 152, 144)',
  cardBackBorder: '#D0CFBE',
  text: '#000',
  textMuted: '#57544A',
  textSoft: '#8A8A8A',
  pinInk: '#5A5A5A',
  key: '#F3F3F0',
  orange: '#F58220',
  black: '#1C1C1E',
  divider: '#E4E3D8',
  green: 'rgb(29, 120, 52)',
  marquee: 'rgb(114, 83, 44)',
  marqueeUpdating: '#F7E758',
  overlay: 'rgba(0,0,0,0.7)',
};

export const radius = {
  card: 24,
  pill: 99,
  photo: 8,
  key: 40,
};

export const layout = {
  screenTopInset: 30,
  primaryButtonHeight: 62,
  serviceSpinnerSize: 64,
} as const;
