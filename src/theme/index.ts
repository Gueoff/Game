import '@/global.css';

import { createTheme, useTheme as useRestyleTheme } from '@shopify/restyle';

export const sizeBase = {
  sizeXXS: 4,
  sizeXS: 8,
  sizeSM: 12,
  sizeMS: 16,
  sizeMD: 20,
  sizeLG: 24,
  sizeXL: 32,
  sizeXXL: 48,
} as const;

export const borderRadius = {
  borderRadiusXS: 2,
  borderRadiusSM: 4,
  borderRadius: 8,
  borderRadiusLG: 12,
} as const;

/**
 * Polices : Baloo 2 (display — titres, boutons) et Nunito (body).
 * Chargées dans le layout racine via `useFonts`.
 */
const fontFamilies = {
  body: {
    '400': 'Nunito_500Medium',
    '500': 'Nunito_500Medium',
    '600': 'Nunito_600SemiBold',
    '700': 'Nunito_700Bold',
    '800': 'Nunito_800ExtraBold',
  },
  display: {
    '400': 'Baloo2_500Medium',
    '500': 'Baloo2_500Medium',
    '600': 'Baloo2_600SemiBold',
    '700': 'Baloo2_700Bold',
    '800': 'Baloo2_800ExtraBold',
  },
} as const;

export type FontFamilyKey = keyof typeof fontFamilies;

export const resolveFontFamily = (
  fontFamily: string = 'body',
  fontWeight: string | number = '500',
): string => {
  const table = fontFamilies[fontFamily as FontFamilyKey] ?? fontFamilies.body;
  return table[String(fontWeight) as keyof typeof table] ?? table['500'];
};

const palette = {
  white: '#ffffff',
  cream: '#FBF4E8',
  creamElement: '#F3E9D7',
  creamSelected: '#EADCC3',
  plumInk: '#33254A',
  plumMuted: '#8A7A9B',
  night: '#201A30',
  nightElement: '#2C2442',
  nightSelected: '#3A3055',
  moon: '#F7F1E3',
  moonMuted: '#A99DC2',
  purple: '#7B5BE6',
  purpleDark: '#6547C8',
  purpleLight: '#9B7DFF',
  red: '#E5484D',
  redDark: '#CE2C31',
  redBgLight: '#FEEBEC',
  redBgDark: '#3B1219',
  suitRed: '#D92D3E',
  felt: '#1A6B4C',
  feltMuted: 'rgba(255, 255, 255, 0.72)',
  green: '#2E9E5B',
  orange: '#E8930C',
  ink: '#1C2024',
  gray300: '#D0D3D8',
  gray400: '#B0B4BA',
  black: '#000000',
};

export const lightTheme = createTheme({
  colors: {
    text: palette.plumInk,
    textSecondary: palette.plumMuted,
    background: palette.cream,
    backgroundElement: palette.white,
    backgroundSelected: palette.creamSelected,
    accent: palette.purple,
    accentPressed: palette.purpleDark,
    accentForeground: palette.white,
    danger: palette.red,
    dangerBg: palette.redBgLight,
    dangerPressed: palette.redDark,
    success: palette.green,
    warning: palette.orange,
    // Le dé et les cartes restent blancs quel que soit le thème, sur un tapis vert.
    dieFace: palette.white,
    dieBorder: palette.gray300,
    diePlaceholder: palette.gray400,
    cardFace: palette.white,
    cardBorder: palette.gray300,
    felt: palette.felt,
    feltForeground: palette.white,
    feltMuted: palette.feltMuted,
    suitRed: palette.suitRed,
    suitDark: palette.ink,
    // Fond des pastilles d'enseigne noire (pendant de dangerBg pour les rouges).
    suitDarkBg: 'rgba(28, 32, 36, 0.12)',
    shadow: palette.black,
    transparent: 'transparent',
  },

  spacing: {
    xxs: sizeBase.sizeXXS, // 4
    xs: sizeBase.sizeXS, // 8
    sm: sizeBase.sizeSM, // 12
    ms: sizeBase.sizeMS, // 16
    md: sizeBase.sizeMD, // 20
    lg: sizeBase.sizeLG, // 24
    xl: sizeBase.sizeXL, // 32
    xxl: sizeBase.sizeXXL, // 48
  },

  borderRadii: {
    xs: borderRadius.borderRadiusXS, // 2
    sm: borderRadius.borderRadiusSM, // 4
    md: borderRadius.borderRadius, // 8
    lg: borderRadius.borderRadiusLG, // 12
    full: 999,
  },

  zIndices: {
    '0': 0,
    '1': 1,
    '2': 2,
    '5': 5,
    '10': 10,
    '50': 50,
    '100': 100,
  },

  breakpoints: {
    mobile: 0, // Extra small mobile (portrait): 320–479
    mobileLandscape: 480, // Small mobile (landscape): 480–767
    tabletPortrait: 768, // Tablets portrait (768–1023) — iPad 768/820/834, Android 800
    tabletLandscape: 1024, // Tablets landscape (1024–1279) — iPad L 1080/1180/1194
    laptop: 1281, // Small desktops and laptops (1281–1439) — 1281/1366
    desktop: 1440, // Large desktops (1440–1919) — 1536
    desktopLarge: 1920, // Extra-large desktops / FHD+ (≥ 1920)
  },

  textVariants: {
    defaults: {
      fontFamily: 'body',
      fontSize: 16,
      lineHeight: 24,
      fontWeight: '500',
      color: 'text',
    },
    small: {
      fontFamily: 'body',
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '500',
      color: 'text',
    },
    smallBold: {
      fontFamily: 'body',
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '700',
      color: 'text',
    },
    button: {
      fontFamily: 'display',
      fontSize: 16,
      lineHeight: 22,
      fontWeight: '700',
      color: 'text',
    },
    heading: {
      fontFamily: 'display',
      fontSize: 17,
      lineHeight: 24,
      fontWeight: '700',
      color: 'text',
    },
    subtitle: {
      fontFamily: 'display',
      fontSize: 28,
      lineHeight: 38,
      fontWeight: '700',
      color: 'text',
    },
    title: {
      fontFamily: 'display',
      fontSize: 40,
      lineHeight: 48,
      fontWeight: '800',
      color: 'text',
    },
  },
});

export type Theme = typeof lightTheme;

export const darkTheme: Theme = {
  ...lightTheme,
  colors: {
    ...lightTheme.colors,
    text: palette.moon,
    textSecondary: palette.moonMuted,
    background: palette.night,
    backgroundElement: palette.nightElement,
    backgroundSelected: palette.nightSelected,
    accent: palette.purpleLight,
    accentPressed: palette.purple,
    dangerBg: palette.redBgDark,
    // Le symbole reste noir ; le fond s'éclaircit pour le détacher du fond nuit.
    suitDarkBg: 'rgba(247, 241, 227, 0.24)',
  },
};

export const useTheme = () => useRestyleTheme<Theme>();
