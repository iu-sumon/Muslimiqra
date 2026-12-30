/**
 * Compares the Arabic of the 99 names with the hadith that lists them (Jami' at-Tirmidhi 3507)
 * and with the list published by aladhan.com. Run it after editing src/content/names.json.
 */
import fs from 'node:fs';

const names = JSON.parse(fs.readFileSync(new URL('../src/content/names.json', import.meta.url), 'utf8'));
const get = async (url) => (await fetch(url, { signal: AbortSignal.timeout(30_000) })).json();
const letters = (text) =>
  text
    .normalize('NFC')
    .replace(/[\u064B-\u065F\u0670\u200C-\u200F]/g, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/[\u0621\u0624\u0626]/g, '\u0621')
    .replace(/\u0649/g, '\u064A')
    .replace(/\s+/g, '');

const [tirmidhi, aladhan] = await Promise.all([
  get('https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-tirmidhi/3507.json'),
  get('https://api.aladhan.com/v1/asmaAlHusna'),
]);
// The hadith names Allah first, in the words "He is Allah, besides whom there is no god", then the other 98 in order.
const listed = letters(tirmidhi.hadiths[0].text).includes(letters(names.slice(1).map((n) => n.ar).join('')));
const other = new Set(aladhan.data.map((n) => letters(n.name)));
const unknown = names.slice(1).filter((n) => !other.has(letters(n.ar)) && !other.has(letters(n.ar).replace('\u0631\u0621', '\u0631\u0621\u0648')) && !other.has(letters(n.ar).replace('\u0621\u0648', '\u0648\u0621\u0648')));
if (names.length !== 99 || !listed) throw new Error('The names no longer match Tirmidhi 3507');
console.log(`99 names match Tirmidhi 3507. Spelled differently at aladhan.com: ${unknown.map((n) => n.en).join(', ') || 'none'}`);
