import { describe, expect, it, vi } from 'vitest';

import { BAR_HEIGHT, RESTING, RISE, TINT } from '@/components/navigation/glass';
import { brands, COLOR_THEMES, forbiddenBrand, PAGES, pageColors, type ColorTheme } from '@/theme/brands';
import { recolor } from '@/theme/recolor';
import { palette } from '@/theme/tokens';

vi.mock('react-native', () => ({ Platform: { OS: 'android' } }));

const luminance = (hex: string) => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [high = 0, low = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};
const againstWhite = (hex: string) => contrast(palette.white, hex);

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (over: string, under: string, alpha: number) =>
  `#${channels(over).map((c, i) => Math.round(c * alpha + (channels(under)[i] ?? 0) * (1 - alpha)).toString(16).padStart(2, '0')).join('')}`;

const BLUE = '#2147C7';
const all = [...COLOR_THEMES.map((name) => [name, brands[name]] as const), ['forbidden', forbiddenBrand] as const];

describe.each(all)('the %s theme', (name, b) => {
  const ink = b.sky.text;

  it('keeps the tab bar readable whatever lies behind the glass', () => {
    // Pages behind the dark bars can be white. The pale bar only ever has buttons and panels of its own theme behind it.
    const behind = b.skyIsDark ? palette.white : BLUE;
    for (const [top, bottom] of [TINT.blurred, TINT.clear]) {
      const glass = (y: number) => {
        const at = y / (RISE + BAR_HEIGHT + 4);
        return mix(mix(b.bar.bottom, b.bar.top, at), behind, top + (bottom - top) * at);
      };
      const labels = glass(RISE + 30);
      expect(contrast(b.bar.ink, labels)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(mix(b.bar.ink, labels, RESTING), labels)).toBeGreaterThanOrEqual(4.5);
      const icons = glass(RISE + 12);
      expect(contrast(mix(b.bar.ink, icons, RESTING), icons)).toBeGreaterThanOrEqual(3);
    }
    expect(contrast(b.bar.onOpen, b.bar.open)).toBeGreaterThanOrEqual(4.5);
  });
  it('keeps the coloured panels readable', () => {
    for (const stop of [...b.hero, ...b.panel, b.solid, ...Object.values(b.skies).flat()]) expect(contrast(ink, stop), stop).toBeGreaterThanOrEqual(4.5);
    expect(contrast(b.sky.onAccent, b.sky.accent)).toBeGreaterThanOrEqual(4.5);
  });
  it('keeps the menu and the next prayer on Home readable', () => {
    for (const stop of b.tile) expect(contrast(b.gilt, stop), stop).toBeGreaterThanOrEqual(4.5);
    // The names and the time stand above the lower quarter of the sky.
    for (const stop of [b.hero[0], b.hero[1], mix(b.hero[1], b.hero[2], 0.5)]) expect(contrast(b.gilt, stop), stop).toBeGreaterThanOrEqual(4.5);
  });
  it('keeps the Quran cards readable', () => {
    for (const stop of [b.card[0], b.card[1]]) expect(contrast(b.onCard, stop)).toBeGreaterThanOrEqual(4.5);
    // Only the large basmala reaches this end.
    expect(contrast(b.onCard, b.card[2])).toBeGreaterThanOrEqual(3);
  });
  it('keeps the player of the 99 names readable', () => {
    for (const stop of b.night) expect(contrast(b.nightInk, stop)).toBeGreaterThanOrEqual(6);
    // The pill's writing sits in the middle of its gradient.
    expect(againstWhite(mix(b.button[0], b.button[1], 0.5))).toBeGreaterThanOrEqual(4.5);
    for (const stop of b.button) expect(againstWhite(stop)).toBeGreaterThanOrEqual(3);
  });
  it('gives the prayer chart a clear step for each prayer', () => {
    const steps = (list: readonly string[]) => list.slice(1).map((c, i) => contrast(c, list[i] ?? c));
    for (const ramp of [b.heat.light, b.heat.dark]) for (const step of steps(ramp)) expect(step).toBeGreaterThanOrEqual(1.2);
  });
  // The red look of a forbidden time has no pages of its own.
  it.skipIf(name === 'forbidden')('keeps text readable on every page', () => {
    for (const page of PAGES) {
      const c = pageColors(name as ColorTheme, page);
      for (const back of [c.background, c.surface, c.elevated]) {
        for (const text of ['text', 'textSecondary', 'accentText', 'danger'] as const) expect(contrast(c[text], back), `${page} ${text} on ${back}`).toBeGreaterThanOrEqual(4.5);
      }
      expect(contrast(c.onAccent, c.accent), `${page} onAccent`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('moving the blue', () => {
  const hue = (hex: string) => {
    const [r = 0, g = 0, b = 0] = channels(hex);
    return r > g && b > g ? 'purple' : g >= b * 0.9 && g > r ? 'teal' : b > r ? 'blue' : 'other';
  };
  it('turns the accent into the chosen colour', () => {
    expect(hue(pageColors('teal', 'light').accent)).toBe('teal');
    expect(hue(pageColors('purple', 'light').accent)).toBe('purple');
    expect(new Set(channels(pageColors('black', 'modernDark').accent)).size).toBe(1);
    expect(pageColors('blue', 'light').accent).toBe(BLUE);
  });
  it('leaves gold, red and the warm paper alone', () => {
    for (const color of [palette.gold, palette.brass, '#FFDD96', '#B3322A', '#F5ECDA', '#33281A', 'rgba(255,255,255,0.3)']) expect(recolor(color, { turn: -84 })).toBe(color);
  });
  it('keeps how see-through a colour is', () => {
    expect(recolor('rgba(157,180,255,0.14)', { turn: 41 })).toMatch(/,0\.14\)$/);
  });
});
