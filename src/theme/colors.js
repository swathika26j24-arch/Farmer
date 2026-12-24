// Kisora Design System — Green, White & Cream Palette

export const palette = {
  green900: '#164723',
  green800: '#1D592C',
  green700: '#236B36',
  green600: '#2F7D43',
  green500: '#3C8D4F',
  green400: '#66BB6A',
  green300: '#81C784',
  green100: '#E6F2E8',
  green50: '#F1F7F2',

  cream50: '#FDFBF6',
  cream100: '#FAF6EC',
  cream200: '#F1E9D6',
  cream300: '#E3DAC5',
  cream400: '#CFC2A6',

  white: '#FFFFFF',
  black: '#000000',
  ink: '#1A261B',
  inkSoft: '#526053',
  inkMuted: '#7B867B',

  gold600: '#C88A1E',
  gold100: '#FBF1DA',
  red700: '#C62828',
  red100: '#FDECEC',
  blue700: '#1E6F8C',
  blue100: '#E6F3F8',
};

export const lightColors = {
  // Brand greens
  primary: palette.green700,
  primaryDark: palette.green900,
  primaryMid: palette.green500,
  primaryLight: palette.green100,

  // Warm harvest accent
  secondary: palette.gold600,
  secondaryLight: palette.gold100,

  // Cream & white surfaces
  background: palette.cream100,
  cream: palette.cream100,
  creamSoft: palette.cream50,
  creamDeep: palette.cream200,
  surface: palette.white,
  surfaceMuted: palette.cream200,

  // Borders
  border: palette.cream300,
  borderStrong: palette.cream400,

  // Text
  text: palette.ink,
  textSecondary: palette.inkSoft,
  textMuted: palette.inkMuted,
  textOnPrimary: palette.white,

  // Semantic
  error: palette.red700,
  errorLight: palette.red100,
  success: palette.green700,
  successLight: palette.green100,
  warning: palette.gold600,
  warningLight: palette.gold100,
  info: palette.blue700,
  infoLight: palette.blue100,

  // Neutrals
  white: palette.white,
  black: palette.black,
};

export const darkColors = {
  // Brand greens (brightened for dark contrast)
  primary: palette.green400,
  primaryDark: palette.green900,
  primaryMid: palette.green300,
  primaryLight: '#1E3523',

  // Warm cream & harvest accent
  secondary: '#F5C45E',
  secondaryLight: '#362B14',

  // Deep forest surfaces with warm cream text
  background: '#101711',
  cream: '#21241B',
  creamSoft: '#19211A',
  creamDeep: '#262B20',
  surface: '#1A231B',
  surfaceMuted: '#242E25',

  // Borders
  border: '#2E3B30',
  borderStrong: '#405042',

  // Text (soft warm cream tint)
  text: '#F5F0E3',
  textSecondary: '#C6C2B2',
  textMuted: '#8E9386',
  textOnPrimary: '#0E1910',

  // Semantic
  error: '#EF6C68',
  errorLight: '#3A1E1E',
  success: palette.green400,
  successLight: '#1E3523',
  warning: '#F5C45E',
  warningLight: '#362B14',
  info: '#6BC4DE',
  infoLight: '#152F38',

  // Neutrals
  white: palette.white,
  black: palette.black,
};

// Backwards-compatible default export for static styles
export const colors = lightColors;
