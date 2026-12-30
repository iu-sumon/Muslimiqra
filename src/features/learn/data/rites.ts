import type { Language } from '@/features/settings/slice';
import type { VerseRef } from '@/content';

type Text = Record<Language, string>;

export interface Rite {
  id: string;
  /** Hajj days are dates of Dhul Hijjah. */
  day?: Text;
  title: Text;
  steps: Record<Language, string[]>;
  source: Text;
  verse?: VerseRef;
  /** Keys of bundled duas. */
  duas?: string[];
  counter?: 'tawaf' | 'sai';
}

export const UMRAH: Rite[] = [
  {
    id: 'umrah.ihram',
    title: { bn: 'ইহরাম', en: 'Ihram' },
    steps: {
      bn: [
        'মীকাত পার হওয়ার আগেই গোসল করে ইহরাম বাঁধুন। বিমানে গেলে আগে থেকে প্রস্তুত থাকুন।',
        'পুরুষ সেলাইবিহীন দুটি চাদর পরবেন। নারী স্বাভাবিক শালীন পোশাক পরবেন।',
        'মনে মনে উমরার নিয়ত করে তালবিয়া পড়ুন এবং তাওয়াফ শুরু পর্যন্ত পড়তে থাকুন।',
      ],
      en: [
        'Bathe and enter ihram before you cross the miqat. If you fly, get ready before boarding.',
        'Men wear two unstitched sheets. Women wear their usual modest clothes.',
        'Intend Umrah in your heart, then recite the talbiyah and keep reciting it until tawaf begins.',
      ],
    },
    source: { bn: 'সহীহ বুখারী ১৫২৪, ১৫৪২, ১৫৪৯', en: 'Sahih al-Bukhari 1524, 1542, 1549' },
    duas: ['h:233'],
  },
  {
    id: 'umrah.tawaf',
    title: { bn: 'তাওয়াফ', en: 'Tawaf' },
    steps: {
      bn: [
        'ওযু অবস্থায় হাজরে আসওয়াদ থেকে শুরু করে কাবাকে বাঁয়ে রেখে সাত চক্কর দিন।',
        'হাজরে আসওয়াদের সামনে এলে তাকবীর বলুন। ভিড় হলে ধাক্কাধাক্কি না করে দূর থেকে ইশারা করুন।',
        'পুরুষ প্রথম তিন চক্করে একটু দ্রুত হাঁটবেন, বাকি চারটিতে স্বাভাবিকভাবে।',
      ],
      en: [
        'With wudu, start at the Black Stone and circle the Kaaba seven times, keeping it on your left.',
        'Say Allahu akbar each time you reach the Black Stone. If it is crowded, point from a distance and do not push.',
        'Men walk briskly in the first three rounds and normally in the other four.',
      ],
    },
    source: { bn: 'সূরা আল-হজ ২২:২৯; সহীহ বুখারী ১৬০৩, ১৬১৩', en: 'Quran 22:29; Sahih al-Bukhari 1603, 1613' },
    verse: [22, 29],
    duas: ['h:235'],
    counter: 'tawaf',
  },
  {
    id: 'umrah.maqam',
    title: { bn: 'মাকামে ইবরাহীমের নামাজ', en: 'Prayer at Maqam Ibrahim' },
    steps: {
      bn: ['মাকামে ইবরাহীমের পেছনে দুই রাকাত নামাজ পড়ুন। জায়গা না পেলে মসজিদের যেকোনো স্থানে পড়ুন।', 'এরপর যমযমের পানি পান করুন।'],
      en: ["Pray two rak'ahs behind Maqam Ibrahim. If there is no space, pray anywhere in the mosque.", 'Then drink Zamzam water.'],
    },
    source: { bn: 'সূরা আল-বাকারা ২:১২৫; সুনান আবু দাউদ ১৯০৫', en: 'Quran 2:125; Sunan Abi Dawud 1905' },
    verse: [2, 125],
  },
  {
    id: 'umrah.sai',
    title: { bn: 'সাঈ', en: "Sa'i" },
    steps: {
      bn: [
        'সাফা থেকে শুরু করুন। সাফা থেকে মারওয়া এক চক্কর, মারওয়া থেকে সাফা আরেক চক্কর।',
        'সপ্তম চক্কর মারওয়ায় শেষ হবে।',
        'পুরুষ সবুজ বাতির মাঝের অংশে দ্রুত চলবেন।',
      ],
      en: ['Start at Safa. Safa to Marwah is one lap, and Marwah to Safa is another.', 'The seventh lap ends at Marwah.', 'Men move quickly between the green lights.'],
    },
    source: { bn: 'সূরা আল-বাকারা ২:১৫৮; সহীহ মুসলিম ১২১৮', en: 'Quran 2:158; Sahih Muslim 1218' },
    verse: [2, 158],
    duas: ['h:236'],
    counter: 'sai',
  },
  {
    id: 'umrah.hair',
    title: { bn: 'চুল কাটা', en: 'Cutting the hair' },
    steps: {
      bn: ['পুরুষ মাথা মুণ্ডন করবেন অথবা পুরো মাথার চুল ছোট করবেন। মুণ্ডন করা উত্তম।', 'নারী চুলের আগা থেকে আঙুলের এক কর পরিমাণ কাটবেন।', 'এতে উমরা শেষ এবং ইহরাম খুলে যাবে।'],
      en: ['Men shave the head or shorten the hair all over. Shaving is better.', 'Women cut about a fingertip’s length from the ends.', 'Umrah is complete and ihram ends.'],
    },
    source: { bn: 'সহীহ বুখারী ১৭২৭; সুনান আবু দাউদ ১৯৮৪', en: 'Sahih al-Bukhari 1727; Sunan Abi Dawud 1984' },
  },
];

const TENTH: Text = { bn: '১০ যিলহজ', en: '10 Dhul Hijjah' };

/** Hajj Tamattu', which most people travelling from abroad perform. */
export const HAJJ: Rite[] = [
  {
    id: 'hajj.mina',
    day: { bn: '৮ যিলহজ', en: '8 Dhul Hijjah' },
    title: { bn: 'ইহরাম ও মিনা', en: 'Ihram and Mina' },
    steps: {
      bn: ['যেখানে আছেন সেখান থেকেই হজের ইহরাম বেঁধে তালবিয়া পড়ুন।', 'মিনায় গিয়ে যোহর, আসর, মাগরিব, এশা ও পরদিন ফজর পড়ুন এবং রাতে সেখানে থাকুন।'],
      en: ['Enter ihram for Hajj from where you are staying and recite the talbiyah.', 'Go to Mina. Pray Dhuhr, Asr, Maghrib, Isha and the next Fajr there, and stay the night.'],
    },
    source: { bn: 'সুনান আবু দাউদ ১৯০৫', en: 'Sunan Abi Dawud 1905' },
    duas: ['h:233'],
  },
  {
    id: 'hajj.arafah',
    day: { bn: '৯ যিলহজ', en: '9 Dhul Hijjah' },
    title: { bn: 'আরাফায় অবস্থান', en: 'Standing at Arafah' },
    steps: {
      bn: ['সূর্য ওঠার পর আরাফায় যান। যোহর ও আসর যোহরের সময়ে পড়া হয়।', 'সূর্যাস্ত পর্যন্ত আরাফার সীমানার ভেতরে থেকে দোয়া, যিকির ও তওবা করুন।', 'এটিই হজের মূল অংশ। এটি ছুটে গেলে হজ হয় না।'],
      en: ['Go to Arafah after sunrise. Dhuhr and Asr are prayed together at the time of Dhuhr.', 'Stay inside its boundary until sunset, making dua, dhikr and repentance.', 'This is the heart of Hajj. Whoever misses it has missed Hajj.'],
    },
    source: { bn: 'জামে তিরমিযী ৮৮৯; সহীহ মুসলিম ১৩৪৮; সুনান আবু দাউদ ১৯০৫', en: "Jami' at-Tirmidhi 889; Sahih Muslim 1348; Sunan Abi Dawud 1905" },
    duas: ['h:237'],
  },
  {
    id: 'hajj.muzdalifah',
    day: { bn: '৯ যিলহজ দিবাগত রাত', en: 'Night after 9 Dhul Hijjah' },
    title: { bn: 'মুযদালিফা', en: 'Muzdalifah' },
    steps: {
      bn: ['সূর্যাস্তের পর শান্তভাবে মুযদালিফায় যান। সেখানে মাগরিব ও এশা একসঙ্গে পড়ুন।', 'রাতে বিশ্রাম নিন, ফজর পড়ে আকাশ ফর্সা হওয়া পর্যন্ত দোয়া করুন।', 'সূর্য ওঠার আগে মিনার দিকে রওনা দিন।'],
      en: ['Leave calmly for Muzdalifah after sunset. Pray Maghrib and Isha together there.', 'Rest for the night, pray Fajr, then make dua until the sky is bright.', 'Set out for Mina before sunrise.'],
    },
    source: { bn: 'সূরা আল-বাকারা ২:১৯৮; সুনান আবু দাউদ ১৯০৫', en: 'Quran 2:198; Sunan Abi Dawud 1905' },
    verse: [2, 198],
    duas: ['h:238'],
  },
  {
    id: 'hajj.aqabah',
    day: TENTH,
    title: { bn: 'বড় জামরায় কংকর', en: 'Stoning the largest pillar' },
    steps: {
      bn: ['জামরাতুল আকাবায় একে একে সাতটি ছোট কংকর মারুন। প্রতিটির সঙ্গে “আল্লাহু আকবার” বলুন।'],
      en: ['Throw seven small pebbles at Jamrat al-Aqabah, one at a time, saying Allahu akbar with each.'],
    },
    source: { bn: 'সুনান আবু দাউদ ১৯০৫', en: 'Sunan Abi Dawud 1905' },
  },
  {
    id: 'hajj.sacrifice',
    day: TENTH,
    title: { bn: 'কুরবানি', en: 'Sacrifice' },
    steps: {
      bn: ['তামাত্তু ও কিরান হজে কুরবানি দিতে হয়।', 'সামর্থ্য না থাকলে হজের সময় তিনটি ও বাড়ি ফিরে সাতটি, মোট দশটি রোজা রাখতে হয়।'],
      en: ["A sacrifice is required for Tamattu' and Qiran.", 'Whoever cannot afford one fasts ten days: three during Hajj and seven after returning home.'],
    },
    source: { bn: 'সূরা আল-বাকারা ২:১৯৬', en: 'Quran 2:196' },
    verse: [2, 196],
  },
  {
    id: 'hajj.hair',
    day: TENTH,
    title: { bn: 'চুল কাটা', en: 'Cutting the hair' },
    steps: {
      bn: ['পুরুষ মাথা মুণ্ডন করবেন বা চুল ছোট করবেন। নারী আঙুলের এক কর পরিমাণ কাটবেন।', 'এরপর ইহরামের নিষেধ উঠে যায়, তবে তাওয়াফে যিয়ারাহ পর্যন্ত স্বামী-স্ত্রীর মিলন নিষেধ থাকে।'],
      en: ['Men shave or shorten the hair. Women cut about a fingertip’s length.', 'The limits of ihram are then lifted, except marital relations, which wait until Tawaf al-Ifadah.'],
    },
    source: { bn: 'সহীহ বুখারী ১৭২৭; সুনান আবু দাউদ ১৯৮৪', en: 'Sahih al-Bukhari 1727; Sunan Abi Dawud 1984' },
  },
  {
    id: 'hajj.ifadah',
    day: { bn: '১০ থেকে ১২ যিলহজ', en: '10 to 12 Dhul Hijjah' },
    title: { bn: 'তাওয়াফে যিয়ারাহ ও সাঈ', en: "Tawaf al-Ifadah and Sa'i" },
    steps: {
      bn: ['মক্কায় গিয়ে সাত চক্কর তাওয়াফ ও দুই রাকাত নামাজ পড়ুন। এই তাওয়াফ হজের ফরজ।', 'তামাত্তু হজে এরপর সাফা ও মারওয়ার সাঈ করুন।'],
      en: ["Go to Makkah, make seven rounds of tawaf and pray two rak'ahs. This tawaf is an essential part of Hajj.", "For Tamattu', then walk between Safa and Marwah."],
    },
    source: { bn: 'সূরা আল-হজ ২২:২৯; সূরা আল-বাকারা ২:১৫৮', en: 'Quran 22:29; 2:158' },
    verse: [22, 29],
    duas: ['h:235', 'h:236'],
    counter: 'tawaf',
  },
  {
    id: 'hajj.tashreeq',
    day: { bn: '১১ থেকে ১৩ যিলহজ', en: '11 to 13 Dhul Hijjah' },
    title: { bn: 'মিনায় থাকা ও তিন জামরা', en: 'Mina and the three pillars' },
    steps: {
      bn: ['রাতে মিনায় থাকুন। প্রতিদিন দুপুরের পর ছোট, মাঝারি ও বড় জামরায় সাতটি করে কংকর মারুন।', 'প্রথম দুটির পর কিবলামুখী হয়ে দোয়া করুন, শেষটির পর দাঁড়াবেন না।', '১২ তারিখে চলে যাওয়া যায়, ১৩ তারিখ পর্যন্ত থাকাও যায়।'],
      en: ['Spend the nights at Mina. Each day after midday, throw seven pebbles at the small, middle and large pillars.', 'Face the qibla and make dua after the first two, but do not stop after the last.', 'You may leave on the 12th or stay until the 13th.'],
    },
    source: { bn: 'সূরা আল-বাকারা ২:২০৩; সহীহ বুখারী ১৭৫১', en: 'Quran 2:203; Sahih al-Bukhari 1751' },
    verse: [2, 203],
    duas: ['h:239'],
  },
  {
    id: 'hajj.farewell',
    day: { bn: 'মক্কা ছাড়ার আগে', en: 'Before leaving Makkah' },
    title: { bn: 'বিদায়ী তাওয়াফ', en: 'Farewell tawaf' },
    steps: {
      bn: ['মক্কায় আপনার শেষ কাজ হবে সাত চক্কর তাওয়াফ।', 'ঋতুবতী নারীর জন্য এটি মাফ।'],
      en: ['Make seven rounds of tawaf as the last thing you do in Makkah.', 'Women who are menstruating are excused from it.'],
    },
    source: { bn: 'সহীহ বুখারী ১৭৫৫', en: 'Sahih al-Bukhari 1755' },
    counter: 'tawaf',
  },
];

export const PREPARE: { id: string; text: Text }[] = [
  { id: 'prep.passport', text: { bn: 'পাসপোর্ট, ভিসা ও পারমিট', en: 'Passport, visa and permit' } },
  { id: 'prep.vaccines', text: { bn: 'প্রয়োজনীয় টিকা ও স্বাস্থ্য পরীক্ষা', en: 'Required vaccines and health check' } },
  { id: 'prep.debts', text: { bn: 'ঋণ ও আমানত পরিশোধ, ওসিয়ত লেখা', en: 'Settle debts and trusts, and write a will' } },
  { id: 'prep.rites', text: { bn: 'নিয়মগুলো একজন আলেমের কাছে শেখা', en: 'Learn the rites from a scholar' } },
  { id: 'prep.ihram', text: { bn: 'ইহরামের কাপড় ও আরামদায়ক স্যান্ডেল', en: 'Ihram clothes and comfortable sandals' } },
  { id: 'prep.unscented', text: { bn: 'সুগন্ধিমুক্ত সাবান ও ক্রিম', en: 'Unscented soap and cream' } },
  { id: 'prep.medicine', text: { bn: 'নিয়মিত ওষুধ ও প্রেসক্রিপশন', en: 'Regular medicine and prescriptions' } },
  { id: 'prep.water', text: { bn: 'পানির বোতল, ছাতা ও ছোট ব্যাগ', en: 'Water bottle, umbrella and a small bag' } },
  { id: 'prep.contacts', text: { bn: 'হোটেল ও দলের ফোন নম্বর কাগজে লিখে রাখা', en: 'Hotel and group phone numbers on paper' } },
];

export const IHRAM_LIMITS: Text[] = [
  { bn: 'সুগন্ধি ব্যবহার করা', en: 'Using perfume' },
  { bn: 'চুল বা নখ কাটা', en: 'Cutting hair or nails' },
  { bn: 'স্থলের প্রাণী শিকার করা', en: 'Hunting land animals' },
  { bn: 'স্বামী-স্ত্রীর মিলন', en: 'Marital relations' },
  { bn: 'অশ্লীল কথা, গুনাহ ও ঝগড়া', en: 'Indecent talk, sin and quarrelling' },
  { bn: 'পুরুষের জন্য সেলাই করা পোশাক ও মাথা ঢাকা', en: 'For men, stitched clothes and covering the head' },
  { bn: 'নারীর জন্য নিকাব ও হাতমোজা', en: 'For women, the niqab and gloves' },
];
