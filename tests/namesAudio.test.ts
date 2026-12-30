import fs from 'node:fs';

import { describe, expect, it } from 'vitest';

import names from '@/content/names.json';
import shapes from '@/content/names-audio.json';

const folder = 'assets/audio/names';
const file = (id: number) => `${String(id).padStart(3, '0')}.mp3`;

describe('recordings of the 99 names', () => {
  it('has one recording and one shape for every name', () => {
    expect(names).toHaveLength(99);
    expect(shapes).toHaveLength(99);
    expect(fs.readdirSync(folder).filter((f) => f.endsWith('.mp3')).sort()).toEqual(names.map((n) => file(n.id)));
  });
  it('lists the files in the order of the names', () => {
    const listed = [...fs.readFileSync('src/content/namesAudio.ts', 'utf8').matchAll(/names\/(\d{3}\.mp3)/g)].map((m) => m[1]);
    expect(listed).toEqual(names.map((n) => file(n.id)));
  });
  it('measured the files that are there', () => {
    for (const [i, { seconds, levels }] of shapes.entries()) {
      // 48 kbit a second. The file also holds a little padding.
      expect(Math.abs(fs.statSync(`${folder}/${file(i + 1)}`).size / 6000 - seconds), file(i + 1)).toBeLessThan(0.25);
      expect(Math.max(...levels)).toBe(100);
      // Every recording ends in a pause.
      expect(levels.at(-1)).toBe(0);
    }
  });
  it('credits the source', () => {
    expect(fs.readFileSync(`${folder}/LICENSE.txt`, 'utf8')).toContain('MIT License');
  });
});
