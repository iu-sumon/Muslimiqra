/**
 * Builds src/content/quran/transliteration.json from the word-by-word transliteration published by
 * quran.com. The text is copied as it is, never written here. The build stops if a verse or a word is missing.
 *
 *   node scripts/build-transliteration.mjs [cacheDir]
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PER_PAGE = 50;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cache = path.resolve(process.argv[2] ?? path.join(root, '.content-cache', 'words'));
const surahs = JSON.parse(await readFile(path.join(root, 'src/content/quran/surahs.json'), 'utf8'));
await mkdir(cache, { recursive: true });

async function page(surah, number) {
  const file = path.join(cache, `${surah}-${number}.json`);
  const saved = await readFile(file, 'utf8').catch(() => null);
  if (saved) return JSON.parse(saved).verses;
  const url = `https://api.quran.com/api/v4/verses/by_chapter/${surah}?words=true&word_fields=text_uthmani&per_page=${PER_PAGE}&page=${number}`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url).catch(() => null);
    if (res?.ok) {
      const body = await res.text();
      await writeFile(file, body);
      return JSON.parse(body).verses;
    }
    await new Promise((r) => setTimeout(r, 700 * attempt));
  }
  throw new Error(`Download failed: ${url}`);
}

const result = [];
for (const { id, count } of surahs) {
  const pages = await Promise.all(Array.from({ length: Math.ceil(count / PER_PAGE) }, (_, i) => page(id, i + 1)));
  const verses = pages.flat();
  if (verses.length !== count) throw new Error(`Surah ${id}: ${verses.length} verses, expected ${count}`);
  result.push(
    verses.map((verse, i) => {
      if (verse.verse_key !== `${id}:${i + 1}`) throw new Error(`Out of order: ${verse.verse_key}`);
      const words = verse.words.filter((w) => w.char_type_name === 'word').map((w) => w.transliteration?.text?.trim());
      if (!words.length || words.some((w) => !w)) throw new Error(`A word is missing in ${verse.verse_key}`);
      return words.join(' ');
    }),
  );
}
await writeFile(path.join(root, 'src/content/quran/transliteration.json'), `${JSON.stringify(result)}\n`);
console.log(`${result.flat().length} verses written`);
