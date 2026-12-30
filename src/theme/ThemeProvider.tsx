import { createContext, use, useEffect, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import * as SystemUI from 'expo-system-ui';

import { useAppSelector } from '@/store/hooks';

import { brands, isDarkPage, OWN_PAGE, pageColors, type Brand, type ColorTheme, type Page } from './brands';
import type { ThemeColors } from './tokens';

export interface Theme {
  colors: ThemeColors;
  isDark: boolean;
  color: ColorTheme;
  brand: Brand;
}

type Mode = Page | 'sky' | 'night';

const cache = new Map<string, Theme>();
/** Each theme is built once, so components only render again when it really changes. */
function getTheme(color: ColorTheme, mode: Mode): Theme {
  const key = `${color} ${mode}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const brand = brands[color];
  const page = mode === 'night' ? (brand.skyIsDark ? 'modernDark' : 'modernLight') : mode;
  const theme: Theme =
    page === 'sky' ? { colors: brand.sky, isDark: brand.skyIsDark, color, brand } : { colors: pageColors(color, page), isDark: isDarkPage(page), color, brand };
  cache.set(key, theme);
  return theme;
}

const ThemeContext = createContext<Theme>(getTheme('blue', 'dark'));

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useAppSelector((s) => s.settings.themeMode);
  const color = useAppSelector((s) => s.settings.colorTheme);
  const system = useColorScheme();
  const theme = getTheme(color, OWN_PAGE[color] ?? (mode === 'system' ? (system === 'light' ? 'light' : 'dark') : mode));

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(theme.colors.background);
  }, [theme]);

  return <ThemeContext value={theme}>{children}</ThemeContext>;
}

/** Changes the page of a subtree, in the same colour theme: `sky` for the coloured panels, `night` for the player of the 99 names, or one of the reader's own pages. */
export function ThemeOverride({ mode, children }: { mode: 'app' | Mode; children: ReactNode }) {
  const parent = useTheme();
  return <ThemeContext value={mode === 'app' ? parent : getTheme(parent.color, mode)}>{children}</ThemeContext>;
}

export const useTheme = () => use(ThemeContext);

/** Builds a stylesheet once per theme and hook call site. */
export function useStyles<T>(factory: (colors: ThemeColors, isDark: boolean) => T): T {
  const { colors, isDark } = useTheme();
  return useMemo(() => factory(colors, isDark), [factory, colors, isDark]);
}
