import { describe, expect, it } from 'vitest';

import { getVerse } from '@/content';
import { getRound } from '@/features/tasbih/round';
import { counterColors, lightColors, modernDarkColors, modernLightColors, paperColors, darkColors } from '@/theme/tokens';

describe('a round of tasbih', () => {
  it('fills one part of the ring for every count', () => {
    for (const target of [1, 10, 33, 34, 100]) for (let n = 0; n <= target; n++) expect(getRound(n, target)).toMatchObject({ done: n, left: target - n, parts: target, filled: n });
  });
  it('stays full until the next tap', () => {
    expect(getRound(33, 33)).toMatchObject({ done: 33, left: 0, rounds: 1, filled: 33 });
    expect(getRound(34, 33)).toMatchObject({ done: 1, left: 32, rounds: 1, filled: 1 });
  });
  it('closes a long ring only on the last tap', () => {
    for (const target of [101, 1000, 99_999]) {
      expect(getRound(1, target).filled).toBe(1);
      expect(getRound(target - 1, target)).toMatchObject({ parts: 100, filled: 99 });
      expect(getRound(target, target).filled).toBe(100);
    }
  });
  it('goes round every hundred without a target', () => {
    expect(getRound(250, 0)).toMatchObject({ done: 50, parts: 100, filled: 50 });
  });
});

const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
it('shows the ring clearly in every theme', () => {
  for (const [themes, ring] of [[[lightColors, modernLightColors, paperColors], counterColors.light], [[darkColors, modernDarkColors], counterColors.dark]] as const)
    for (const theme of themes)
      for (const color of [ring.from, ring.to]) {
        const [x, y] = [light(color), light(theme.surface)].sort((m, n) => n - m) as [number, number];
        expect((x + 0.05) / (y + 0.05)).toBeGreaterThan(3);
      }
});

it('quotes the verses the notes name', () => {
  expect(getVerse(71, 10).en).toMatch(/forgiveness/i);
  expect(getVerse(13, 28).en).toMatch(/remembrance of Allah/i);
});
