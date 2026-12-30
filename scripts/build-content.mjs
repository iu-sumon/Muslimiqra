/**
 * Builds the offline content bundle in src/content from verified public sources.
 * Religious text is copied, never written here. The build aborts if the two
 * independent Quran texts disagree, or if a translation is missing a verse.
 *
 *   node scripts/build-content.mjs [cacheDir]
 */
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cache = path.resolve(process.argv[2] ?? path.join(root, '.content-cache'));
const out = path.join(root, 'src', 'content');

const HISN_EN = 'https://www.hisnmuslim.com/api/en';
const HISN_BN = 'https://cdn.jsdelivr.net/gh/mohamed-yahia-mahmoud/azaan-hisn@v1/bn';
const HADITH = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions';
const CHAPTERS = 132;

async function load(name, url) {
  const file = path.join(cache, name);
  try {
    await stat(file);
  } catch {
    let res;
    for (let attempt = 0; attempt < 3; attempt++) {
      res = await fetch(url).catch(() => undefined);
      if (res?.ok) break;
    }
    if (!res?.ok) throw new Error(`Download failed: ${url}`);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, await res.text());
  }
  const raw = (await readFile(file, 'utf8')).replace(/^\uFEFF/, '');
  if (name.endsWith('.txt')) return raw;
  // hisnmuslim.com chapter 126 is missing the closing quote of its title key.
  return JSON.parse(raw.replace(/^\{(\s*"[^"\r\n]*?):[ \t]*\r?\n\s*\[/, '{$1": ['));
}

async function pool(items, size, fn) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await fn(items[i]);
      }
    }),
  );
  return results;
}

/** Letters only, with spelling variants unified. Used for comparing, never for output. */
const skeleton = (s) =>
  s
    .normalize('NFD')
    .replace(/[^\u0621-\u064A\u0671 ]/g, '')
    .replace(/[\u0671\u0622\u0623\u0625\u0627\u0621\u0624\u0626\u0640]/g, '')
    .replace(/[\u0649\u064A]/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .replace(/\s+/g, ' ')
    .trim();

const write = (name, data) => writeFile(path.join(out, name), JSON.stringify(data));

const BN_SURAH_NAMES =
  'আল-ফাতিহা,আল-বাকারা,আলে ইমরান,আন-নিসা,আল-মায়িদাহ,আল-আনআম,আল-আরাফ,আল-আনফাল,আত-তাওবা,ইউনুস,হুদ,ইউসুফ,আর-রাদ,ইবরাহীম,আল-হিজর,আন-নাহল,আল-ইসরা,আল-কাহফ,মারইয়াম,ত্ব-হা,আল-আম্বিয়া,আল-হাজ্জ,আল-মুমিনুন,আন-নূর,আল-ফুরকান,আশ-শুআরা,আন-নামল,আল-কাসাস,আল-আনকাবুত,আর-রূম,লুকমান,আস-সাজদাহ,আল-আহযাব,সাবা,ফাতির,ইয়াসীন,আস-সাফফাত,সোয়াদ,আয-যুমার,গাফির,ফুসসিলাত,আশ-শূরা,আয-যুখরুফ,আদ-দুখান,আল-জাসিয়াহ,আল-আহকাফ,মুহাম্মাদ,আল-ফাতহ,আল-হুজুরাত,ক্বাফ,আয-যারিয়াত,আত-তূর,আন-নাজম,আল-কামার,আর-রাহমান,আল-ওয়াকিয়াহ,আল-হাদীদ,আল-মুজাদালাহ,আল-হাশর,আল-মুমতাহিনাহ,আস-সাফ,আল-জুমুআহ,আল-মুনাফিকুন,আত-তাগাবুন,আত-তালাক,আত-তাহরীম,আল-মুলক,আল-কলম,আল-হাক্কাহ,আল-মাআরিজ,নূহ,আল-জিন,আল-মুযযাম্মিল,আল-মুদ্দাসসির,আল-কিয়ামাহ,আল-ইনসান,আল-মুরসালাত,আন-নাবা,আন-নাযিআত,আবাসা,আত-তাকভীর,আল-ইনফিতার,আল-মুতাফফিফীন,আল-ইনশিকাক,আল-বুরূজ,আত-তারিক,আল-আলা,আল-গাশিয়াহ,আল-ফজর,আল-বালাদ,আশ-শামস,আল-লাইল,আদ-দুহা,আশ-শারহ,আত-তীন,আল-আলাক,আল-কদর,আল-বাইয়্যিনাহ,আয-যালযালাহ,আল-আদিয়াত,আল-কারিআহ,আত-তাকাসুর,আল-আসর,আল-হুমাযাহ,আল-ফীল,কুরাইশ,আল-মাউন,আল-কাওসার,আল-কাফিরূন,আন-নাসর,আল-মাসাদ,আল-ইখলাস,আল-ফালাক,আন-নাস'.split(
    ',',
  );

// Every public copy of the Bangla translation comes from one file in which some marks of an old
// font were never converted (for example `সামর্থøবান` for `সামর্থ্যবান`). Each repair is listed by
// verse. Wording is never changed, and only the translation is touched, not the Arabic.
const fixes = JSON.parse(await readFile(new URL('./translation-fixes.json', import.meta.url), 'utf8'));
const NOT_BANGLA = /[^\u0980-\u09FF\u0964\u0965\u200C\u200D\s.,;:!?'"“”‘’()[\]\-–—/…]/;
const ORPHAN_MARK = /(^|[^\u0980-\u09FF])[\u0981-\u0983\u09BC\u09BE-\u09CD\u09D7]/;
function repairBangla(key, text) {
  let out = text;
  for (const [from, to] of fixes[key] ?? []) {
    if (!out.includes(from)) throw new Error(`Translation repair no longer applies: ${key}`);
    out = out.replaceAll(from, to);
  }
  // The chandrabindu belongs after the vowel sign: হঁ্যা is a mistyped হ্যাঁ.
  out = out.replace(/\u0981((?:\u09CD\u09AF)?)([\u09BE-\u09CC])/g, '$1$2\u0981');
  if (NOT_BANGLA.test(out) || ORPHAN_MARK.test(out)) throw new Error(`Damaged Bangla in ${key}: ${out}`);
  return out;
}

async function buildQuran() {
  const [tanzil, ar, bn, en, check, chEn, chBn] = await Promise.all([
    load(
      'tanzil.txt',
      'https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=txt-2&agree=true&marks=true&sajdah=true&tatweel=true',
    ),
    load('uth.json', 'https://api.alquran.cloud/v1/quran/quran-uthmani'),
    load('bn.json', 'https://api.alquran.cloud/v1/quran/bn.bengali'),
    load('en.json', 'https://api.alquran.cloud/v1/quran/en.sahih'),
    load('uth2.json', 'https://api.quran.com/api/v4/quran/verses/uthmani'),
    load('chen.json', 'https://api.quran.com/api/v4/chapters?language=en'),
    load('chbn.json', 'https://api.quran.com/api/v4/chapters?language=bn'),
  ]);
  if (BN_SURAH_NAMES.length !== 114) throw new Error(`Bangla surah names: ${BN_SURAH_NAMES.length}`);

  const reference = new Map(check.verses.map((v) => [v.verse_key, v.text_uthmani]));
  // alquran.cloud supplies page/juz/hizb numbers only: its copy of 12:39 and 12:41 is misspelt.
  const verse = new Map(
    tanzil
      .split(/\r?\n/)
      .map((l) => /^(\d+)\|(\d+)\|(.+)$/.exec(l))
      .filter(Boolean)
      .map((m) => [m[1] + ':' + m[2], m[3].trim()]),
  );
  const basmala = skeleton(verse.get('1:1'));
  const mismatches = [];
  const surahs = [];
  const nav = { juz: [], hizb: [], page: [] };
  let total = 0;

  for (const s of ar.data.surahs) {
    const i = s.number - 1;
    const texts = s.ayahs.map((a, k) => {
      const key = `${s.number}:${a.numberInSurah}`;
      let text = verse.get(key) ?? '';
      // The source joins the unnumbered basmala to verse 1; the reader shows it on its own line.
      if (k === 0 && s.number !== 1 && s.number !== 9) {
        const words = text.split(' ');
        if (skeleton(words.slice(0, 4).join(' ')) !== basmala) throw new Error(`Basmala not found: ${s.number}`);
        text = words.slice(4).join(' ');
      }
      const flat = (t) => skeleton(t).replace(/ /g, '');
      if (flat(text) !== flat(reference.get(key) ?? '')) mismatches.push([key, text, reference.get(key)]);
      return text;
    });
    const bnT = bn.data.surahs[i].ayahs.map((a) => repairBangla(`${s.number}:${a.numberInSurah}`, a.text.trim()));
    const enT = en.data.surahs[i].ayahs.map((a) => a.text.trim());
    const count = chEn.chapters[i].verses_count;
    for (const list of [texts, bnT, enT]) {
      if (list.length !== count || list.some((t) => !t)) throw new Error(`Incomplete surah ${s.number}`);
    }
    total += count;

    s.ayahs.forEach((a) => {
      const at = [s.number, a.numberInSurah];
      if (a.juz > nav.juz.length) nav.juz.push(at);
      if (a.page > nav.page.length) nav.page.push(at);
      const hizb = Math.ceil(a.hizbQuarter / 4);
      if (hizb > nav.hizb.length) nav.hizb.push(at);
    });

    surahs.push({
      id: s.number,
      ar: chEn.chapters[i].name_arabic,
      en: chEn.chapters[i].name_simple,
      bn: BN_SURAH_NAMES[i],
      meaningEn: chEn.chapters[i].translated_name.name,
      meaningBn: chBn.chapters[i].translated_name.name,
      makki: chEn.chapters[i].revelation_place === 'makkah',
      count,
      page: s.ayahs[0].page,
    });
    await write(`quran/s/${s.number}.json`, {
      ar: texts,
      bn: bnT,
      en: enT,
      page: s.ayahs.map((a) => a.page),
      juz: s.ayahs.map((a) => a.juz),
      sajda: s.ayahs.filter((a) => a.sajda).map((a) => a.numberInSurah),
    });
  }

  if (mismatches.length) {
    console.error(mismatches.slice(0, 10));
    throw new Error(`${mismatches.length} verses differ between the two Quran sources`);
  }
  if (total !== 6236 || nav.juz.length !== 30 || nav.hizb.length !== 60 || nav.page.length !== 604) {
    throw new Error(`Bad totals: ${total} ${nav.juz.length} ${nav.hizb.length} ${nav.page.length}`);
  }
  await write('quran/surahs.json', surahs);
  await write('quran/nav.json', nav);
  const cases = surahs.map((s) => `  ${s.id}: () => require('./s/${s.id}.json') as SurahText,`).join('\n');
  await writeFile(
    path.join(out, 'quran', 'loaders.ts'),
    `// Generated by scripts/build-content.mjs. Each surah is only evaluated when first opened.\nimport type { SurahText } from '../types';\n\nexport const surahLoaders: Record<number, () => SurahText> = {\n${cases}\n};\n`,
  );
  console.log(`Quran: ${total} verses match across both sources`);
}

/** Removes quoting marks wrapped around a whole entry and tidies the rest. Letters are untouched. */
function clean(text) {
  let s = text.replace(/\s+/g, ' ').replace(/^\s*\(\.\s*/, '(').trim();
  for (;;) {
    const m = /^\((.*)\)[\s.]*$/s.exec(s);
    if (!m) break;
    let depth = 0;
    const wrapped = [...m[1]].every((ch) => (depth += ch === '(' ? 1 : ch === ')' ? -1 : 0) >= 0) && depth === 0;
    if (!wrapped) break;
    s = m[1].trim();
  }
  return s;
}
const cleanArabic = (text) => clean(text).replace(/\(\(/g, '«').replace(/\)\)/g, '»');

/** The Bangla edition prints its footnotes after a dotted rule. */
function splitBangla(text) {
  const [main, ...notes] = text.replace(/\s+/g, ' ').split(/\.{6,}|…{3,}/);
  const note = notes.join(' ').trim();
  const body = main.replace(/^\s*\([০-৯]+\)\s*/, '');
  return {
    bn: clean(note ? body.replace(/([।!?”’"\])])\s*\([০-৯]+\)/g, '$1') : body),
    refBn: note.replace(/^\([০-৯]+\)\s*/, '') || null,
  };
}

async function buildDuas() {
  const ids = Array.from({ length: CHAPTERS }, (_, i) => i + 1);
  const [en, bn, idxEn, idxBn, notes] = await Promise.all([
    pool(ids, 6, (i) => load(`hisn/en/${i}.json`, `${HISN_EN}/${i}.json`)),
    pool(ids, 6, (i) => load(`hisn/bn/${i}.json`, `${HISN_BN}/${i}.json`)),
    load('hisn/en_index.json', `${HISN_EN}/husn_en.json`),
    load('hisn/bn_index.json', `${HISN_BN}/husn_bn.json`),
    load('hisn/other/rn0x.json', 'https://raw.githubusercontent.com/rn0x/hisn_almuslim_json/HEAD/hisn_almuslim.json'),
  ]);

  const words = (s) => new Set(skeleton(s).split(' ').filter((w) => w.length > 1));
  const cited = [];
  for (const chapter of Object.values(notes)) {
    const text = [].concat(chapter.text ?? []);
    const foot = [].concat(chapter.footnote ?? []);
    if (text.length !== foot.length) continue; // Cannot tell which note belongs to which entry.
    text.forEach((t, i) => foot[i] && cited.push({ words: words(t), ref: foot[i].replace(/\s+/g, ' ').trim() }));
  }
  const findRef = (ar) => {
    const w = words(ar);
    let best = 0;
    let ref = null;
    for (const c of cited) {
      const shared = [...w].filter((x) => c.words.has(x)).length;
      const score = shared / Math.max(w.size, c.words.size);
      if (score > best) [best, ref] = [score, c.ref];
    }
    return best >= 0.8 ? ref : null;
  };

  const titles = (idx) => new Map(Object.values(idx)[0].map((c) => [Number(c.ID), c.TITLE.trim()]));
  const [tEn, tBn] = [titles(idxEn), titles(idxBn)];
  const items = [];
  let refs = 0;
  ids.forEach((c, i) => {
    const bnById = new Map(Object.values(bn[i])[0].map((x) => [x.ID, x]));
    for (const raw of Object.values(en[i])[0]) {
      // Entry 267 names its Arabic field `Text`; entries 133 and 185 hold the English in the transliteration field.
      const x = {
        ...raw,
        ARABIC_TEXT: raw.ARABIC_TEXT ?? raw.Text,
        TRANSLATED_TEXT: raw.TRANSLATED_TEXT ?? raw.LANGUAGE_ARABIC_TRANSLATED_TEXT,
        LANGUAGE_ARABIC_TRANSLATED_TEXT: raw.TRANSLATED_TEXT ? raw.LANGUAGE_ARABIC_TRANSLATED_TEXT : '',
      };
      const y = bnById.get(x.ID);
      if (!y) throw new Error(`No Bangla entry for ${c}:${x.ID}`);
      if (skeleton(x.ARABIC_TEXT) !== skeleton(y.ARABIC_TEXT ?? y.Text)) throw new Error(`Arabic differs: ${x.ID}`);
      const ref = findRef(x.ARABIC_TEXT);
      if (ref) refs++;
      const ar = cleanArabic(x.ARABIC_TEXT);
      if (skeleton(ar) !== skeleton(x.ARABIC_TEXT)) throw new Error(`Arabic changed: ${x.ID}`);
      items.push({
        id: x.ID,
        c,
        ar,
        tr: clean(x.LANGUAGE_ARABIC_TRANSLATED_TEXT ?? '') || null,
        en: clean(x.TRANSLATED_TEXT),
        ...splitBangla(y.TRANSLATED_TEXT),
        n: Number(x.REPEAT) || 1,
        refAr: ref,
      });
    }
  });
  await write('duas.json', { chapters: ids.map((id) => ({ id, bn: tBn.get(id), en: tEn.get(id) })), items });
  console.log(`Duas: ${items.length} entries, ${items.filter((i) => i.refBn).length} with Bangla footnotes, ${refs} with an Arabic citation, ${items.filter((i) => !i.refBn && !i.refAr).length} with neither`);
}

async function buildHadith() {
  const [ar, bn, en] = await Promise.all(
    ['ara', 'ben', 'eng'].map((l) => load(`naw_${l}.json`, `${HADITH}/${l}-nawawi.json`)),
  );
  const rows = ar.hadiths.map((h, i) => ({
    id: h.hadithnumber,
    ar: h.text.replace(/\s*<br>\s*/g, '\n').trim(),
    bn: bn.hadiths[i].text.replace(/\u200b/g, '').trim(),
    en: en.hadiths[i].text.trim(),
  }));
  if (rows.length !== 42 || rows.some((r) => !r.ar || !r.bn || !r.en)) throw new Error('Incomplete hadith set');
  await write('hadith.json', rows);
  console.log(`Hadith: ${rows.length}`);
}

/** Umm al-Qura month starts from ICU, so the app does not depend on the phone's calendar support. */
async function buildHijri() {
  const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
  const parts = (day) => {
    const p = Object.fromEntries(fmt.formatToParts(new Date(day * 86400000)).map((x) => [x.type, x.value]));
    return [parseInt(p.year ?? p.relatedYear, 10), Number(p.month), Number(p.day)];
  };
  const starts = [];
  let first;
  for (let day = Date.UTC(2018, 0, 1) / 86400000; ; day++) {
    const [y, m, d] = parts(day);
    if (d !== 1) continue;
    if (y > 1500) break;
    if (!first) {
      if (m !== 1) continue;
      first = y;
    }
    starts.push(day);
  }
  const lengths = starts.slice(1).map((s, i) => s - starts[i]);
  if (lengths.some((l) => l !== 29 && l !== 30)) throw new Error('Bad Hijri month length');
  await write('hijri.json', { firstYear: first, epochDay: starts[0], lengths });
  console.log(`Hijri: ${first} to 1500`);
}

// The rows after Lagos come from GeoNames (CC BY 4.0) through the Open-Meteo geocoding API.
const WORLD = `Makkah|মক্কা|21.4225|39.8262|Asia/Riyadh|SA
Madinah|মদিনা|24.4672|39.6112|Asia/Riyadh|SA
Riyadh|রিয়াদ|24.7136|46.6753|Asia/Riyadh|SA
Jeddah|জেদ্দা|21.4858|39.1925|Asia/Riyadh|SA
Dubai|দুবাই|25.2048|55.2708|Asia/Dubai|AE
Abu Dhabi|আবুধাবি|24.4539|54.3773|Asia/Dubai|AE
Doha|দোহা|25.2854|51.5310|Asia/Qatar|QA
Kuwait City|কুয়েত সিটি|29.3759|47.9774|Asia/Kuwait|KW
Manama|মানামা|26.2285|50.5860|Asia/Bahrain|BH
Muscat|মাস্কাট|23.5880|58.3829|Asia/Muscat|OM
Jerusalem|জেরুজালেম|31.7683|35.2137|Asia/Jerusalem|PS
Amman|আম্মান|31.9539|35.9106|Asia/Amman|JO
Cairo|কায়রো|30.0444|31.2357|Africa/Cairo|EG
Istanbul|ইস্তাম্বুল|41.0082|28.9784|Europe/Istanbul|TR
Karachi|করাচি|24.8607|67.0011|Asia/Karachi|PK
Lahore|লাহোর|31.5204|74.3587|Asia/Karachi|PK
Kolkata|কলকাতা|22.5726|88.3639|Asia/Kolkata|IN
Delhi|দিল্লি|28.6139|77.2090|Asia/Kolkata|IN
Mumbai|মুম্বাই|19.0760|72.8777|Asia/Kolkata|IN
Kuala Lumpur|কুয়ালালামপুর|3.1390|101.6869|Asia/Kuala_Lumpur|MY
Singapore|সিঙ্গাপুর|1.3521|103.8198|Asia/Singapore|SG
Jakarta|জাকার্তা|-6.2088|106.8456|Asia/Jakarta|ID
Tokyo|টোকিও|35.6762|139.6503|Asia/Tokyo|JP
Seoul|সিউল|37.5665|126.9780|Asia/Seoul|KR
Sydney|সিডনি|-33.8688|151.2093|Australia/Sydney|AU
Melbourne|মেলবোর্ন|-37.8136|144.9631|Australia/Melbourne|AU
London|লন্ডন|51.5074|-0.1278|Europe/London|GB
Birmingham|বার্মিংহাম|52.4862|-1.8904|Europe/London|GB
Paris|প্যারিস|48.8566|2.3522|Europe/Paris|FR
Berlin|বার্লিন|52.5200|13.4050|Europe/Berlin|DE
Rome|রোম|41.9028|12.4964|Europe/Rome|IT
Madrid|মাদ্রিদ|40.4168|-3.7038|Europe/Madrid|ES
Lisbon|লিসবন|38.7223|-9.1393|Europe/Lisbon|PT
Stockholm|স্টকহোম|59.3293|18.0686|Europe/Stockholm|SE
Oslo|অসলো|59.9139|10.7522|Europe/Oslo|NO
New York|নিউ ইয়র্ক|40.7128|-74.0060|America/New_York|US
Houston|হিউস্টন|29.7604|-95.3698|America/Chicago|US
Chicago|শিকাগো|41.8781|-87.6298|America/Chicago|US
Los Angeles|লস অ্যাঞ্জেলেস|34.0522|-118.2437|America/Los_Angeles|US
Toronto|টরন্টো|43.6532|-79.3832|America/Toronto|CA
Johannesburg|জোহানেসবার্গ|-26.2041|28.0473|Africa/Johannesburg|ZA
Lagos|লাগোস|6.5244|3.3792|Africa/Lagos|NG
Abidjan|আবিজান|5.3544|-4.0017|Africa/Abidjan|CI
Abuja|আবুজা|9.0579|7.4951|Africa/Lagos|NG
Accra|আক্রা|5.5560|-0.1969|Africa/Accra|GH
Addis Ababa|আদ্দিস আবাবা|9.0250|38.7469|Africa/Addis_Ababa|ET
Adelaide|অ্যাডিলেড|-34.9287|138.5986|Australia/Adelaide|AU
Aden|অ্যাডেন|12.7796|45.0385|Asia/Aden|YE
Agartala|আগরতলা|23.8361|91.2794|Asia/Kolkata|IN
Ahmedabad|আহমেদাবাদ|23.0258|72.5873|Asia/Kolkata|IN
Aleppo|আলেপ্পো|36.2012|37.1612|Asia/Damascus|SY
Alexandria|আলেকজান্দ্রিয়া|31.2018|29.9158|Africa/Cairo|EG
Algiers|আলজিয়ার্স|36.7323|3.0875|Africa/Algiers|DZ
Almaty|আলমাটি|43.2525|76.9115|Asia/Almaty|KZ
Amsterdam|আমস্টারডাম|52.3740|4.8897|Europe/Amsterdam|NL
Ankara|আঙ্কারা|39.9199|32.8543|Europe/Istanbul|TR
Ashgabat|আশখাবাদ|37.9500|58.3833|Asia/Ashgabat|TM
Astana|আস্তানা|51.1801|71.4460|Asia/Almaty|KZ
Athens|এথেন্স|37.9838|23.7278|Europe/Athens|GR
Atlanta|আটলান্টা|33.7490|-84.3880|America/New_York|US
Auckland|অকল্যান্ড|-36.8485|174.7635|Pacific/Auckland|NZ
Baghdad|বাগদাদ|33.3406|44.4009|Asia/Baghdad|IQ
Baku|বাকু|40.3777|49.8920|Asia/Baku|AZ
Bamako|বামাকো|12.6091|-7.9752|Africa/Bamako|ML
Bandar Seri Begawan|বন্দর সেরি বেগাওয়ান|4.8903|114.9401|Asia/Brunei|BN
Bandung|বান্দুং|-6.9222|107.6069|Asia/Jakarta|ID
Bangkok|ব্যাংকক|13.7540|100.5014|Asia/Bangkok|TH
Barcelona|বার্সেলোনা|41.3888|2.1590|Europe/Madrid|ES
Basra|বসরা|30.5085|47.7804|Asia/Baghdad|IQ
Beijing|বেইজিং|39.9075|116.3972|Asia/Shanghai|CN
Beirut|বৈরুত|33.8933|35.5016|Asia/Beirut|LB
Bengaluru|বেঙ্গালুরু|12.9719|77.5937|Asia/Kolkata|IN
Bishkek|বিশকেক|42.8700|74.5900|Asia/Bishkek|KG
Bogota|বোগোতা|4.6097|-74.0817|America/Bogota|CO
Boston|বস্টন|42.3584|-71.0598|America/New_York|US
Bradford|ব্র্যাডফোর্ড|53.7939|-1.7521|Europe/London|GB
Brisbane|ব্রিসবেন|-27.4679|153.0281|Australia/Brisbane|AU
Brussels|ব্রাসেলস|50.8505|4.3488|Europe/Brussels|BE
Bucharest|বুখারেস্ট|44.4323|26.1063|Europe/Bucharest|RO
Budapest|বুদাপেস্ট|47.4984|19.0404|Europe/Budapest|HU
Buenos Aires|বুয়েনোস আইরেস|-34.6131|-58.3772|America/Argentina/Buenos_Aires|AR
Bursa|বুরসা|40.1956|29.0601|Europe/Istanbul|TR
Calgary|ক্যালগারি|51.0501|-114.0853|America/Edmonton|CA
Cape Town|কেপ টাউন|-33.9258|18.4232|Africa/Johannesburg|ZA
Caracas|কারাকাস|10.4880|-66.8792|America/Caracas|VE
Cardiff|কার্ডিফ|51.4800|-3.1800|Europe/London|GB
Casablanca|কাসাব্লাঙ্কা|33.5883|-7.6114|Africa/Casablanca|MA
Chennai|চেন্নাই|13.0878|80.2785|Asia/Kolkata|IN
Cologne|কোলন|50.9333|6.9500|Europe/Berlin|DE
Colombo|কলম্বো|6.9355|79.8487|Asia/Colombo|LK
Conakry|কোনাক্রি|9.5380|-13.6773|Africa/Conakry|GN
Copenhagen|কোপেনহাগেন|55.6759|12.5655|Europe/Copenhagen|DK
Cotabato|কোটাবাতো|7.2236|124.2464|Asia/Manila|PH
Dakar|ডাকার|14.6937|-17.4441|Africa/Dakar|SN
Dallas|ডালাস|32.7831|-96.8067|America/Chicago|US
Damascus|দামেস্ক|33.5102|36.2913|Asia/Damascus|SY
Dammam|দাম্মাম|26.4344|50.1033|Asia/Riyadh|SA
Dar es Salaam|দারুস সালাম|-6.8235|39.2695|Africa/Dar_es_Salaam|TZ
Dearborn|ডিয়ারবর্ন|42.3223|-83.1763|America/Detroit|US
Detroit|ডেট্রয়েট|42.3314|-83.0457|America/Detroit|US
Djibouti|জিবুতি|11.589|43.145|Africa/Djibouti|DJ
Dublin|ডাবলিন|53.3331|-6.2489|Europe/Dublin|IE
Durban|ডারবান|-29.8579|31.0292|Africa/Johannesburg|ZA
Dushanbe|দুশানবে|38.5358|68.7790|Asia/Dushanbe|TJ
Edmonton|এডমন্টন|53.5501|-113.4687|America/Edmonton|CA
Erbil|এরবিল|36.1912|44.0094|Asia/Baghdad|IQ
Faisalabad|ফয়সালাবাদ|31.4155|73.0897|Asia/Karachi|PK
Fes|ফেস|34.0331|-5.0003|Africa/Casablanca|MA
Frankfurt|ফ্র্যাংকফার্ট|50.1155|8.6842|Europe/Berlin|DE
Gaza|গাজা|31.5016|34.4667|Asia/Gaza|PS
Geneva|জেনেভা|46.2022|6.1457|Europe/Zurich|CH
Georgetown|জর্জটাউন|6.8045|-58.1553|America/Guyana|GY
Giza|গিজা|30.0094|31.2086|Africa/Cairo|EG
Glasgow|গ্লাসগো|55.8651|-4.2576|Europe/London|GB
Gothenburg|গোথেনবার্গ|57.7072|11.9668|Europe/Stockholm|SE
Guangzhou|গুয়াংজু|23.1167|113.2500|Asia/Shanghai|CN
Guwahati|গুয়াহাটি|26.1844|91.7458|Asia/Kolkata|IN
Hamburg|হামবুর্গ|53.5507|9.9930|Europe/Berlin|DE
Hargeisa|হারগেইসা|9.5600|44.0650|Africa/Mogadishu|SO
Hebron|হেবরন|31.5294|35.0938|Asia/Hebron|PS
Helsinki|হেলসিঙ্কি|60.1695|24.9354|Europe/Helsinki|FI
Herat|হেরাত|34.3482|62.1997|Asia/Kabul|AF
Ho Chi Minh City|হো চি মিন সিটি|10.8230|106.6296|Asia/Ho_Chi_Minh|VN
Hong Kong|হংকং|22.2500|114.1667|Asia/Hong_Kong|HK
Hyderabad|হায়দ্রাবাদ|17.3840|78.4564|Asia/Kolkata|IN
Isfahan|ইসফাহান|32.6525|51.6746|Asia/Tehran|IR
Islamabad|ইসলামাবাদ|33.7215|73.0433|Asia/Karachi|PK
Izmir|ইজমির|38.4127|27.1384|Europe/Istanbul|TR
Johor Bahru|জোহর বাহরু|1.4655|103.7578|Asia/Kuala_Lumpur|MY
Kabul|কাবুল|34.5281|69.1723|Asia/Kabul|AF
Kaduna|কাডুনা|10.5264|7.4388|Africa/Lagos|NG
Kampala|কাম্পালা|0.3163|32.5822|Africa/Kampala|UG
Kandahar|কান্দাহার|31.6133|65.7101|Asia/Kabul|AF
Kano|কানো|12.0001|8.5167|Africa/Lagos|NG
Kathmandu|কাঠমান্ডু|27.7017|85.3206|Asia/Kathmandu|NP
Kazan|কাজান|55.7887|49.1221|Europe/Moscow|RU
Khartoum|খার্তুম|15.5518|32.5324|Africa/Khartoum|SD
Kochi|কোচি|9.9399|76.2602|Asia/Kolkata|IN
Konya|কোনিয়া|37.8713|32.4846|Europe/Istanbul|TR
Kyiv|কিয়েভ|50.4547|30.5238|Europe/Kiev|UA
Leicester|লেস্টার|52.6386|-1.1317|Europe/London|GB
Lima|লিমা|-12.0432|-77.0282|America/Lima|PE
Lucknow|লক্ষ্ণৌ|26.8393|80.9231|Asia/Kolkata|IN
Lyon|লিওঁ|45.7491|4.8479|Europe/Paris|FR
Makassar|মাকাসার|-5.1486|119.4319|Asia/Makassar|ID
Male|মালে|4.1752|73.5092|Indian/Maldives|MV
Malmo|ম্যালমো|55.6059|13.0007|Europe/Stockholm|SE
Manchester|ম্যানচেস্টার|53.4809|-2.2374|Europe/London|GB
Manila|ম্যানিলা|14.6042|120.9822|Asia/Manila|PH
Marrakesh|মারাকেশ|31.6342|-7.9999|Africa/Casablanca|MA
Marseille|মার্সেই|43.2970|5.3811|Europe/Paris|FR
Mashhad|মাশহাদ|36.2981|59.6057|Asia/Tehran|IR
Medan|মেদান|3.5833|98.6667|Asia/Jakarta|ID
Mexico City|মেক্সিকো সিটি|19.4285|-99.1277|America/Mexico_City|MX
Miami|মায়ামি|25.7743|-80.1937|America/New_York|US
Milan|মিলান|45.4643|9.1895|Europe/Rome|IT
Minneapolis|মিনিয়াপোলিস|44.9800|-93.2638|America/Chicago|US
Mogadishu|মোগাদিশু|2.0371|45.3438|Africa/Mogadishu|SO
Mombasa|মোম্বাসা|-4.0547|39.6636|Africa/Nairobi|KE
Montreal|মন্ট্রিয়ল|45.5088|-73.5878|America/Toronto|CA
Moscow|মস্কো|55.7520|37.6178|Europe/Moscow|RU
Multan|মুলতান|30.1968|71.4782|Asia/Karachi|PK
Munich|মিউনিখ|48.1374|11.5755|Europe/Berlin|DE
N'Djamena|এনজামেনা|12.1067|15.0444|Africa/Ndjamena|TD
Nairobi|নাইরোবি|-1.2833|36.8167|Africa/Nairobi|KE
Niamey|নিয়ামে|13.5137|2.1098|Africa/Niamey|NE
Nouakchott|নুওয়াকশুত|18.0858|-15.9785|Africa/Nouakchott|MR
Oran|ওরান|35.6991|-0.6359|Africa/Algiers|DZ
Osaka|ওসাকা|34.6938|135.5011|Asia/Tokyo|JP
Ottawa|অটোয়া|45.4112|-75.6981|America/Toronto|CA
Paramaribo|পারামারিবো|5.8664|-55.1668|America/Paramaribo|SR
Penang|পেনাং|5.4112|100.3354|Asia/Kuala_Lumpur|MY
Perth|পার্থ|-31.9522|115.8614|Australia/Perth|AU
Peshawar|পেশাওয়ার|34.0080|71.5785|Asia/Karachi|PK
Philadelphia|ফিলাডেলফিয়া|39.9524|-75.1636|America/New_York|US
Phnom Penh|নমপেন|11.5625|104.9160|Asia/Phnom_Penh|KH
Port Louis|পোর্ট লুইস|-20.1619|57.4989|Indian/Mauritius|MU
Port of Spain|পোর্ট অব স্পেন|10.6667|-61.5189|America/Port_of_Spain|TT
Prague|প্রাগ|50.0880|14.4208|Europe/Prague|CZ
Pristina|প্রিস্টিনা|42.6727|21.1669|Europe/Belgrade|XK
Quetta|কোয়েটা|30.1841|67.0014|Asia/Karachi|PK
Rabat|রাবাত|34.0132|-6.8326|Africa/Casablanca|MA
Rio de Janeiro|রিও ডি জেনেইরো|-22.9064|-43.1822|America/Sao_Paulo|BR
Rotterdam|রটারডাম|51.9225|4.4792|Europe/Amsterdam|NL
Samarkand|সমরকন্দ|39.6546|66.9644|Asia/Samarkand|UZ
San Francisco|সান ফ্রান্সিস্কো|37.7749|-122.4194|America/Los_Angeles|US
Sanaa|সানা|15.3545|44.2065|Asia/Aden|YE
Santiago|সান্টিয়াগো|-33.4569|-70.6483|America/Santiago|CL
Sao Paulo|সাঁউ পাউলু|-23.5475|-46.6361|America/Sao_Paulo|BR
Sarajevo|সারায়েভো|43.8486|18.3564|Europe/Sarajevo|BA
Seattle|সিয়াটল|47.6062|-122.3321|America/Los_Angeles|US
Shanghai|সাংহাই|31.2222|121.4581|Asia/Shanghai|CN
Sharjah|শারজাহ|25.3342|55.4122|Asia/Dubai|AE
Skopje|স্কোপিয়ে|41.9965|21.4314|Europe/Skopje|MK
Sofia|সোফিয়া|42.6975|23.3241|Europe/Sofia|BG
Srinagar|শ্রীনগর|34.0857|74.8055|Asia/Kolkata|IN
Surabaya|সুরাবায়া|-7.2492|112.7508|Asia/Jakarta|ID
Suva|সুভা|-18.1368|178.4253|Pacific/Fiji|FJ
Taif|তাইফ|21.2703|40.4158|Asia/Riyadh|SA
Taipei|টাইপেই|25.0531|121.5264|Asia/Taipei|TW
Tashkent|তাশখন্দ|41.2647|69.2163|Asia/Tashkent|UZ
Tehran|তেহরান|35.6944|51.4215|Asia/Tehran|IR
Tirana|তিরানা|41.3274|19.8187|Europe/Tirane|AL
Tripoli|ত্রিপোলি|32.8874|13.1873|Africa/Tripoli|LY
Tunis|তিউনিস|36.819|10.1658|Africa/Tunis|TN
Urumqi|উরুমচি|43.8010|87.6005|Asia/Urumqi|CN
Vancouver|ভ্যাঙ্কুভার|49.2497|-123.1193|America/Vancouver|CA
Vienna|ভিয়েনা|48.2085|16.3721|Europe/Vienna|AT
Warsaw|ওয়ারশ|52.2298|21.0118|Europe/Warsaw|PL
Washington|ওয়াশিংটন|38.8951|-77.0364|America/New_York|US
Wellington|ওয়েলিংটন|-41.2866|174.7756|Pacific/Auckland|NZ
Yangon|ইয়াংগুন|16.8053|96.1561|Asia/Yangon|MM
Zanzibar|জাঞ্জিবার|-6.1639|39.1979|Africa/Dar_es_Salaam|TZ
Zurich|জুরিখ|47.3667|8.5500|Europe/Zurich|CH`;

async function buildCities() {
  const raw = await load('dist.json', 'https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/districts/districts.json');
  const bd = raw.find((x) => x.type === 'table').data.map((d) => ({
    id: `bd-${d.id}`,
    en: d.name,
    bn: d.bn_name,
    lat: Number(d.lat),
    lng: Number(d.lon),
    tz: 'Asia/Dhaka',
    cc: 'BD',
  }));
  const bad = bd.filter((c) => !(c.lat > 20 && c.lat < 27 && c.lng > 88 && c.lng < 93));
  if (bd.length !== 64 || bad.length) throw new Error(`Districts: ${bd.length}, out of range: ${JSON.stringify(bad)}`);
  const world = WORLD.split('\n').map((l) => {
    const [en, bn, lat, lng, tz, cc] = l.split('|');
    return { id: `w-${en.toLowerCase().replace(/ /g, '-')}`, en, bn, lat: Number(lat), lng: Number(lng), tz, cc };
  });
  bd.sort((a, b) => (a.en === 'Dhaka' ? -1 : b.en === 'Dhaka' ? 1 : a.en.localeCompare(b.en)));
  await write('cities.json', [...bd, ...world]);
  console.log(`Cities: ${bd.length} districts, ${world.length} world cities`);
}

await mkdir(path.join(out, 'quran', 's'), { recursive: true });
const jobs = await Promise.allSettled([buildQuran(), buildDuas(), buildHadith(), buildHijri(), buildCities()]);
for (const j of jobs) if (j.status === 'rejected') console.error('FAILED', j.reason.message);
if (jobs.some((j) => j.status === 'rejected')) process.exit(1);
