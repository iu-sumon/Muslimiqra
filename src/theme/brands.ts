import { recolor, type Recipe } from './recolor';
import { brandSky, darkColors, gilt, lightColors, menuPanel, menuTile, modernDarkColors, modernLightColors, nameButton, nameInk, nameNight, palette, paperColors, quranCard, skies, skyColors, type SkyPeriod, type ThemeColors } from './tokens';

export const COLOR_THEMES = ['blue', 'teal', 'light', 'purple', 'black'] as const;
export type ColorTheme = (typeof COLOR_THEMES)[number];

type Two = readonly [string, string];
type Three = readonly [string, string, string];

/** Everything outside the plain pages and cards: the coloured panels, the menu, the tab bar and the charts. */
export interface Brand {
  /** Writing, icons and buttons on the coloured panels. */
  sky: ThemeColors;
  /** True when the panels are dark, and the writing on them is white. */
  skyIsDark: boolean;
  /** The top of Home and of the prayer schedule. */
  hero: Three;
  /** The mosque drawn on it. */
  shade: string;
  /** Icons of the menu and the time of the next prayer. */
  gilt: string;
  /** The sun and its path. */
  glow: string;
  pill: string;
  panel: Two;
  panelEdge: string;
  tile: Two;
  /** Smaller panels, by the time of day. */
  skies: Record<SkyPeriod, Two>;
  /** The bar at the top of the Quran section. */
  solid: string;
  /** Cards of the Quran section. */
  card: Three;
  onCard: string;
  /** The player of the 99 names. */
  night: Two;
  nightInk: string;
  nightEdge: string;
  button: Two;
  bar: {
    /** Poured into the glass, top to bottom. */
    top: string;
    bottom: string;
    edge: string;
    ink: string;
    /** Lines cut out of the solid icon of the open tab. */
    cut: string;
    /** The raised circle, while Home is closed and while it is open. */
    disc: Two;
    onDisc: string;
    open: string;
    onOpen: string;
  };
  /** One step for each prayer of a day, on light and on dark pages. */
  heat: { light: readonly string[]; dark: readonly string[] };
}

const blue: Brand = {
  sky: skyColors,
  skyIsDark: true,
  hero: brandSky,
  shade: '#0B1F6B',
  gilt,
  glow: gilt,
  pill: 'rgba(9,26,92,0.42)',
  panel: menuPanel,
  panelEdge: 'rgba(255,255,255,0.16)',
  tile: menuTile,
  skies,
  solid: palette.lapis,
  card: quranCard,
  onCard: palette.white,
  night: nameNight,
  nightInk: nameInk,
  nightEdge: palette.lapisBright,
  button: nameButton,
  bar: {
    top: '#2147C7',
    bottom: '#1B3DB4',
    edge: palette.white,
    ink: palette.white,
    cut: 'rgba(27,61,180,0.55)',
    disc: ['rgba(74,107,214,0.8)', 'rgba(12,22,56,0.88)'],
    onDisc: palette.white,
    open: palette.white,
    onOpen: palette.lapis,
  },
  // One hue with even steps, and 2:1 between the first mark and the card.
  heat: {
    light: ['#E6EBF6', '#A3B5F0', '#7F96E8', '#5C78DD', '#3B5CCF', '#1B3AAE'],
    dark: ['#222C49', '#3B5199', '#5470C4', '#718BE2', '#93A9F5', '#BECDFF'],
  },
};

/** The blue theme also shows dusk and dawn. The others keep to their own colour, deeper at night. */
const ONE_COLOR: Record<SkyPeriod, Two> = {
  fajr: ['#17235C', '#4A5AAE'],
  forenoon: ['#1B3DB4', '#3E69DE'],
  dhuhr: ['#1736A6', '#2F58D2'],
  asr: ['#1A3AA6', '#2C53C9'],
  maghrib: ['#152A7C', '#2C4BB4'],
  isha: ['#0B1233', '#253479'],
};

function mapAll<T>(value: T, recipe: Recipe): T {
  if (typeof value === 'string') return (/^(#|rgba\()/.test(value) ? recolor(value, recipe) : value) as T;
  if (Array.isArray(value)) return value.map((v) => mapAll(v, recipe)) as T;
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, mapAll(v, recipe)])) as T;
  return value;
}

/** Pale panels with dark writing. The accents stay blue. */
const light: Brand = {
  ...blue,
  sky: {
    ...modernLightColors,
    background: 'transparent',
    surface: 'rgba(33,71,199,0.08)',
    elevated: 'rgba(33,71,199,0.12)',
    textSecondary: '#434B60',
    border: 'rgba(33,71,199,0.18)',
    accentSoft: 'rgba(33,71,199,0.10)',
    track: 'rgba(33,71,199,0.24)',
  },
  skyIsDark: false,
  hero: ['#F7F9FF', '#E6EDFF', '#CFDCFC'],
  shade: '#93ACF0',
  gilt: palette.lapis,
  glow: '#E88A0C',
  pill: 'rgba(255,255,255,0.72)',
  panel: ['#FFFFFF', '#F8FAFF'],
  panelEdge: 'rgba(33,71,199,0.16)',
  tile: ['#EAF0FF', '#DBE5FD'],
  skies: {
    fajr: ['#E3E8FF', '#F5EEFF'],
    forenoon: ['#DCE8FF', '#F1F6FF'],
    dhuhr: ['#D6E6FF', '#EEF5FF'],
    asr: ['#FFF0D6', '#FFF9EC'],
    maghrib: ['#FFE3D6', '#FFF3EA'],
    isha: ['#DDE3FA', '#EEF1FD'],
  },
  solid: '#E3EBFF',
  card: ['#D5E0FF', '#E3EBFF', '#F0F4FF'],
  onCard: '#14265F',
  night: ['#F7F9FF', '#DFE8FF'],
  nightInk: palette.lapis,
  bar: {
    top: '#FFFFFF',
    bottom: '#F6F8FF',
    edge: '#9DB2EE',
    ink: '#16244F',
    cut: 'rgba(255,255,255,0.75)',
    disc: ['rgba(255,255,255,0.96)', 'rgba(220,230,255,0.96)'],
    onDisc: palette.lapis,
    open: palette.lapis,
    onOpen: palette.white,
  },
};

/** Home while prayer is forbidden: the same in every colour theme, dark red with white writing. */
export const forbiddenBrand: Brand = {
  ...blue,
  sky: { ...skyColors, onAccent: '#7A1A1D' },
  hero: ['#4A0D11', '#6A1519', '#8A2424'],
  shade: '#2B0608',
  gilt,
  glow: gilt,
  pill: 'rgba(43,6,8,0.45)',
  panel: ['#64161A', '#3F0B0E'],
  tile: ['#8C2A2B', '#6D1B1E'],
};

// The steps of the chart have to stay even, so their lightness is left alone.
const recolored = (recipe: Recipe): Brand => ({ ...mapAll({ ...blue, skies: ONE_COLOR }, recipe), heat: mapAll(blue.heat, { turn: recipe.turn, grey: recipe.grey }) });
const RECIPES = { teal: { turn: -84, depth: 0.88 }, purple: { turn: 34 }, black: { turn: 0, grey: true, depth: 0.55, lift: 0.94 } } satisfies Partial<Record<ColorTheme, Recipe>>;

export const brands: Record<ColorTheme, Brand> = {
  blue,
  teal: recolored(RECIPES.teal),
  light,
  purple: recolored(RECIPES.purple),
  black: recolored(RECIPES.black),
};

export const PAGES = ['light', 'dark', 'modernLight', 'modernDark', 'paper'] as const;
export type Page = (typeof PAGES)[number];

const PAGE_COLORS: Record<Page, ThemeColors> = { light: lightColors, dark: darkColors, modernLight: modernLightColors, modernDark: modernDarkColors, paper: paperColors };
export const isDarkPage = (page: Page) => page === 'dark' || page === 'modernDark';

const cache = new Map<string, ThemeColors>();
/** The colours of a page, with its blues moved to the chosen colour. */
export function pageColors(theme: ColorTheme, page: Page): ThemeColors {
  const key = `${theme} ${page}`;
  const recipe = theme === 'blue' || theme === 'light' ? undefined : RECIPES[theme];
  const colors = cache.get(key) ?? (recipe ? mapAll(PAGE_COLORS[page], recipe) : PAGE_COLORS[page]);
  cache.set(key, colors);
  return colors;
}

/** Light and Black are complete looks, so they bring their own page. */
export const OWN_PAGE: Partial<Record<ColorTheme, Page>> = { light: 'modernLight', black: 'modernDark' };
