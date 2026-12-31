/** Lapis is the brand colour: the blue of illuminated manuscripts. Gold marks the sun, and brass the verse numbers of the Quran. */
export const palette = { lapis: '#2147C7', lapisLight: '#9DB4FF', gold: '#FFC74D', amber: '#D98500', brass: '#D2A04A', lapisBright: '#5F84EC', night: '#0C1638', white: '#FFFFFF' } as const;

export interface ThemeColors {
  background: string;
  surface: string;
  elevated: string;
  text: string;
  textSecondary: string;
  border: string;
  /** Brand colour, for fills. */
  accent: string;
  /** Text and icons placed on top of `accent`. */
  onAccent: string;
  /** Accent-coloured text and icons. */
  accentText: string;
  accentSoft: string;
  track: string;
  /** The selected part of a segmented control. */
  raised: string;
  danger: string;
  dangerSoft: string;
  scrim: string;
}

export const darkColors: ThemeColors = {
  background: '#0A0F1E',
  surface: '#131A2D',
  elevated: '#1D2640',
  text: '#F1F4FC',
  textSecondary: '#A3AECB',
  border: '#26304D',
  accent: palette.lapisLight,
  onAccent: palette.night,
  accentText: palette.lapisLight,
  accentSoft: 'rgba(157,180,255,0.14)',
  track: '#2A3555',
  raised: '#33406A',
  danger: '#FF9F93',
  dangerSoft: 'rgba(255,159,147,0.14)',
  scrim: 'rgba(3,6,16,0.66)',
};

export const lightColors: ThemeColors = {
  background: '#F3F5FB',
  surface: '#FFFFFF',
  elevated: '#E9EDF7',
  text: '#111A33',
  textSecondary: '#57617D',
  border: '#DCE2F0',
  accent: palette.lapis,
  onAccent: palette.white,
  accentText: palette.lapis,
  accentSoft: '#E3E9FC',
  track: '#D8DFEF',
  raised: '#FFFFFF',
  danger: '#B3322A',
  dangerSoft: '#FCE8E6',
  scrim: 'rgba(12,22,56,0.45)',
};

/** Pure white pages with tinted cards and near-black text. */
export const modernLightColors: ThemeColors = {
  background: '#FFFFFF',
  surface: '#F2F4FA',
  elevated: '#E4E8F3',
  text: '#0A0D18',
  textSecondary: '#4D5568',
  border: '#DDE2EE',
  accent: palette.lapis,
  onAccent: palette.white,
  accentText: palette.lapis,
  accentSoft: '#DEE6FD',
  track: '#CFD6E6',
  raised: '#FFFFFF',
  danger: '#B3261E',
  dangerSoft: '#FBE3E1',
  scrim: 'rgba(10,13,24,0.5)',
};

/** True black, which lets OLED screens switch pixels off, with neutral graphite cards. */
export const modernDarkColors: ThemeColors = {
  background: '#000000',
  surface: '#141416',
  elevated: '#212125',
  text: '#F5F6F8',
  textSecondary: '#A9ACB6',
  border: '#2B2B31',
  accent: palette.lapisLight,
  onAccent: palette.night,
  accentText: palette.lapisLight,
  accentSoft: 'rgba(157,180,255,0.16)',
  track: '#34343B',
  raised: '#3A3A42',
  danger: '#FF9F93',
  dangerSoft: 'rgba(255,159,147,0.15)',
  scrim: 'rgba(0,0,0,0.72)',
};

/** Warm paper with brown ink, easier on the eyes for long reading. */
export const paperColors: ThemeColors = {
  background: '#F5ECDA',
  surface: '#FCF7EB',
  elevated: '#EADFC8',
  text: '#33281A',
  textSecondary: '#66563E',
  border: '#DFD2B8',
  accent: palette.lapis,
  onAccent: palette.white,
  accentText: palette.lapis,
  accentSoft: '#E2E2EC',
  track: '#D9CBAE',
  raised: '#FFFDF7',
  danger: '#A32A21',
  dangerSoft: '#F6DDD3',
  scrim: 'rgba(51,40,26,0.45)',
};

/** Everything drawn on the sky panel. White on every sky below passes 4.5:1. */
export const skyColors: ThemeColors = {
  ...darkColors,
  background: 'transparent',
  surface: 'rgba(255,255,255,0.14)',
  elevated: 'rgba(255,255,255,0.18)',
  text: palette.white,
  textSecondary: 'rgba(255,255,255,0.86)',
  border: 'rgba(255,255,255,0.2)',
  accent: palette.white,
  onAccent: '#17306F',
  accentText: palette.white,
  accentSoft: 'rgba(255,255,255,0.16)',
  track: 'rgba(255,255,255,0.3)',
};

export type SkyPeriod = 'fajr' | 'forenoon' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

/** The colour of the sky, top to horizon, while each prayer's time lasts. */
export const skies: Record<SkyPeriod, readonly [string, string]> = {
  fajr: ['#17235C', '#4A5AAE'],
  forenoon: ['#1553A8', '#2268AE'],
  dhuhr: ['#0F4AA8', '#1C68C4'],
  asr: ['#1F4C8C', '#7A5A6E'],
  maghrib: ['#3D2361', '#A8433F'],
  isha: ['#0B1233', '#253479'],
};

/** Gold leaf, for the sun's path and the icons of the menu on Home. Readable on the sky, the panel and the tiles below. */
export const gilt = '#FFDD96';
/** The times when prayer is forbidden, on the sun's path. The same in every colour theme, always with a white edge. */
export const forbiddenRed = '#E5302B';
/** The menu on Home: a deep panel in the brand colour, with lighter tiles. */
export const menuPanel = ['#1A3AA6', '#11297A'] as const;
export const menuTile = ['#2C53C9', '#2042AA'] as const;

/** Cards of the Quran section, deep to light. White passes 4.5:1 up to the middle and 3:1, for large text, at the end. */
export const quranCard = ['#1B3DB4', '#2C57D8', '#5F84EC'] as const;

/** The sky of the prayer schedule: the brand colour at every hour. White passes 4.5:1 on all of it. */
export const brandSky = ['#1736A6', '#2147C7', '#3E69DE'] as const;

/** The player of the 99 names: a night page, light blue writing, and buttons in the brand colour. */
export const nameNight = ['#04060F', '#0A1233'] as const;
export const nameInk = '#AFC2FF';
export const nameButton = ['#4C74E6', '#2147C7'] as const;

/** The ring of the tasbih counter runs from one warm colour to the other. Both pass 3:1 on the cards of their themes. */
export const counterColors = {
  light: { from: '#C77700', to: '#B4440F', track: 'rgba(90, 70, 40, 0.14)', shadow: '0px 10px 28px rgba(70, 45, 10, 0.16)' },
  dark: { from: '#FFD873', to: '#FF9A3D', track: 'rgba(255, 255, 255, 0.13)', shadow: '0px 10px 28px rgba(0, 0, 0, 0.4)' },
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, huge: 40 } as const;
export const radius = { sm: 12, md: 16, lg: 24, xl: 32, pill: 999 } as const;

export const fonts = {
  regular: 'AnekBangla_400Regular',
  medium: 'AnekBangla_500Medium',
  semibold: 'AnekBangla_600SemiBold',
  bold: 'AnekBangla_700Bold',
  arabic: 'AmiriQuran_400Regular',
} as const;

// Android clips whatever leaves the line box, and stacked Bangla letters such as দ্ভু reach far below
// the baseline. These line heights keep every word in the app whole. `display` is for digits only.
export const typography = {
  display: { fontFamily: fonts.semibold, fontSize: 48, lineHeight: 62 },
  h1: { fontFamily: fonts.semibold, fontSize: 28, lineHeight: 48 },
  h2: { fontFamily: fonts.semibold, fontSize: 19, lineHeight: 33 },
  title: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 28 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 27 },
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 25 },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 23 },
} as const;

export type TextVariant = keyof typeof typography;
