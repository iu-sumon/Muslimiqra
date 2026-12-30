import type { Language } from '@/features/settings/slice';

type Text = Record<Language, string>;

export interface Letter {
  id: number;
  ar: string;
  name: Text;
  word: string;
  meaning: Text;
  picture: string;
}

const letter = (id: number, ar: string, bn: string, en: string, word: string, meaningBn: string, meaningEn: string, picture: string): Letter => ({
  id, ar, name: { bn, en }, word, meaning: { bn: meaningBn, en: meaningEn }, picture,
});

export const LETTERS: Letter[] = [
  letter(1, 'ا', 'আলিফ', 'Alif', 'أَسَد', 'সিংহ', 'Lion', '🦁'),
  letter(2, 'ب', 'বা', 'Ba', 'بَيْت', 'ঘর', 'House', '🏠'),
  letter(3, 'ت', 'তা', 'Ta', 'تُفَّاح', 'আপেল', 'Apple', '🍎'),
  letter(4, 'ث', 'ছা', 'Tha', 'ثَعْلَب', 'শিয়াল', 'Fox', '🦊'),
  letter(5, 'ج', 'জীম', 'Jim', 'جَمَل', 'উট', 'Camel', '🐪'),
  letter(6, 'ح', 'বড় হা', 'Ha (deep)', 'حِصَان', 'ঘোড়া', 'Horse', '🐴'),
  letter(7, 'خ', 'খা', 'Kha', 'خُبْز', 'রুটি', 'Bread', '🍞'),
  letter(8, 'د', 'দাল', 'Dal', 'دُبّ', 'ভালুক', 'Bear', '🐻'),
  letter(9, 'ذ', 'যাল', 'Dhal', 'ذِئْب', 'নেকড়ে', 'Wolf', '🐺'),
  letter(10, 'ر', 'রা', 'Ra', 'رَجُل', 'মানুষ', 'Man', '👨'),
  letter(11, 'ز', 'যা', 'Zay', 'زَهْرَة', 'ফুল', 'Flower', '🌸'),
  letter(12, 'س', 'সীন', 'Sin', 'سَمَك', 'মাছ', 'Fish', '🐟'),
  letter(13, 'ش', 'শীন', 'Shin', 'شَمْس', 'সূর্য', 'Sun', '🌞'),
  letter(14, 'ص', 'সোয়াদ', 'Sad', 'صَقْر', 'বাজপাখি', 'Falcon', '🦅'),
  letter(15, 'ض', 'দোয়াদ', 'Dad', 'ضِفْدَع', 'ব্যাঙ', 'Frog', '🐸'),
  letter(16, 'ط', 'তোয়া', 'Ta (heavy)', 'طَائِر', 'পাখি', 'Bird', '🐦'),
  letter(17, 'ظ', 'যোয়া', 'Za (heavy)', 'ظَرْف', 'খাম', 'Envelope', '📩'),
  letter(18, 'ع', 'আইন', 'Ayn', 'عِنَب', 'আঙুর', 'Grapes', '🍇'),
  letter(19, 'غ', 'গাইন', 'Ghayn', 'غَيْمَة', 'মেঘ', 'Cloud', '⛅'),
  letter(20, 'ف', 'ফা', 'Fa', 'فِيل', 'হাতি', 'Elephant', '🐘'),
  letter(21, 'ق', 'ক্বাফ', 'Qaf', 'قَمَر', 'চাঁদ', 'Moon', '🌙'),
  letter(22, 'ك', 'কাফ', 'Kaf', 'كِتَاب', 'বই', 'Book', '📖'),
  letter(23, 'ل', 'লাম', 'Lam', 'لَيْمُون', 'লেবু', 'Lemon', '🍋'),
  letter(24, 'م', 'মীম', 'Mim', 'مَسْجِد', 'মসজিদ', 'Mosque', '🕌'),
  letter(25, 'ن', 'নূন', 'Nun', 'نَجْم', 'তারা', 'Star', '⭐'),
  letter(26, 'ه', 'ছোট হা', 'Ha (soft)', 'هَدِيَّة', 'উপহার', 'Gift', '🎁'),
  letter(27, 'و', 'ওয়াও', 'Waw', 'وَرْدَة', 'গোলাপ', 'Rose', '🌹'),
  letter(28, 'ي', 'ইয়া', 'Ya', 'يَد', 'হাত', 'Hand', '✋'),
];

const JOINER = '\u200D';
/** These six never join the letter after them, so they have no separate shape at the start or middle of a word. */
const ONE_SIDED = 'ادذرزو';

/** The shapes a letter takes in a word. The invisible joiner asks the font for the joined shape. */
export function letterForms(ar: string): { place: 'alone' | 'start' | 'middle' | 'end'; text: string }[] {
  const end = { place: 'end' as const, text: JOINER + ar };
  const alone = { place: 'alone' as const, text: ar };
  if (ONE_SIDED.includes(ar)) return [alone, end];
  return [alone, { place: 'start', text: ar + JOINER }, { place: 'middle', text: JOINER + ar + JOINER }, end];
}

export const SHORT_SURAHS = [1, 112, 113, 114, 108, 103, 110, 105, 106];

export const KIDS_DUAS: { key: string; when: Text }[] = [
  { key: 'h:105', when: { bn: 'ঘুমাতে যাওয়ার সময়', en: 'When you go to sleep' } },
  { key: 'h:1', when: { bn: 'ঘুম থেকে উঠে', en: 'When you wake up' } },
  { key: 'h:178', when: { bn: 'খাওয়ার আগে', en: 'Before you eat' } },
  { key: 'h:180', when: { bn: 'খাওয়ার পরে', en: 'After you eat' } },
  { key: 'h:16', when: { bn: 'ঘর থেকে বের হতে', en: 'When you leave home' } },
  { key: 'h:18', when: { bn: 'ঘরে ঢুকতে', en: 'When you come home' } },
  { key: 'h:188', when: { bn: 'হাঁচি দিলে', en: 'When you sneeze' } },
  { key: 'h:198', when: { bn: 'কেউ উপকার করলে', en: 'When someone helps you' } },
  { key: 'q:20:114', when: { bn: 'পড়তে বসে', en: 'Before you study' } },
  { key: 'q:17:24', when: { bn: 'মা-বাবার জন্য', en: 'For your parents' } },
];

export const MANNERS: { hadith: number; picture: string; title: Text; body: Text }[] = [
  { hadith: 15, picture: '💬', title: { bn: 'ভালো কথা বলো', en: 'Speak kindly' }, body: { bn: 'ভালো কথা বলো, নয়তো চুপ থাকো। প্রতিবেশী ও মেহমানকে সম্মান করো।', en: 'Say something good or stay quiet. Be good to neighbours and guests.' } },
  { hadith: 16, picture: '😌', title: { bn: 'রাগ কোরো না', en: 'Do not get angry' }, body: { bn: 'একজন উপদেশ চাইলে নবীজি ﷺ বারবার বলেছেন, রাগ কোরো না।', en: 'When a man asked for advice, the Prophet ﷺ said again and again: do not get angry.' } },
  { hadith: 13, picture: '🤝', title: { bn: 'অন্যের ভালো চাও', en: 'Wish good for others' }, body: { bn: 'নিজের জন্য যা ভালোবাসো, ভাইয়ের জন্যও তা ভালোবাসো।', en: 'Love for your brother what you love for yourself.' } },
  { hadith: 26, picture: '🌱', title: { bn: 'ছোট কাজও সদকা', en: 'Small deeds count' }, body: { bn: 'ভালো কথা বলা এবং পথ থেকে কষ্টের জিনিস সরানোও সদকা।', en: 'A kind word is charity, and so is clearing something harmful from the road.' } },
  { hadith: 23, picture: '💧', title: { bn: 'পরিষ্কার থাকো', en: 'Keep clean' }, body: { bn: 'পবিত্রতা ঈমানের অর্ধেক।', en: 'Purity is half of faith.' } },
  { hadith: 27, picture: '🌟', title: { bn: 'সুন্দর আচরণ করো', en: 'Have good manners' }, body: { bn: 'নেকি হলো সুন্দর চরিত্র।', en: 'Righteousness is good character.' } },
  { hadith: 36, picture: '🫶', title: { bn: 'অন্যকে সাহায্য করো', en: 'Help others' }, body: { bn: 'যে অন্যকে সাহায্য করে, আল্লাহ তাকে সাহায্য করেন।', en: 'Allah helps the one who helps others.' } },
];

export interface QuizItem {
  ask: Text;
  /** The first option is the right one. They are shuffled when shown. */
  options: Text[];
  source?: Text;
}

const t = (bn: string, en: string): Text => ({ bn, en });

export const QUIZ: QuizItem[] = [
  { ask: t('দিনে কত ওয়াক্ত নামাজ ফরজ?', 'How many daily prayers are there?'), options: [t('৫', '5'), t('৩', '3'), t('৪', '4'), t('৭', '7')] },
  { ask: t('দিনের প্রথম নামাজ কোনটি?', 'Which prayer comes first in the day?'), options: [t('ফজর', 'Fajr'), t('যোহর', 'Dhuhr'), t('আসর', 'Asr'), t('এশা', 'Isha')] },
  { ask: t('সূর্য ডোবার পর কোন নামাজ?', 'Which prayer comes right after sunset?'), options: [t('মাগরিব', 'Maghrib'), t('আসর', 'Asr'), t('ফজর', 'Fajr'), t('যোহর', 'Dhuhr')] },
  { ask: t('ফজরের ফরজ কত রাকাত?', "How many obligatory rak'ahs does Fajr have?"), options: [t('২', '2'), t('৩', '3'), t('৪', '4'), t('৫', '5')] },
  { ask: t('ইসলামের ভিত্তি কয়টি?', 'How many pillars does Islam have?'), options: [t('৫', '5'), t('৬', '6'), t('৪', '4'), t('৭', '7')], source: t('চল্লিশ হাদীস ৩', 'Forty Hadith 3') },
  { ask: t('কুরআনে কতটি সূরা আছে?', 'How many surahs are in the Quran?'), options: [t('১১৪', '114'), t('৩০', '30'), t('১০০', '100'), t('৬০', '60')] },
  { ask: t('কুরআনে কত পারা আছে?', 'How many juz are in the Quran?'), options: [t('৩০', '30'), t('১১৪', '114'), t('২০', '20'), t('৪০', '40')] },
  { ask: t('কুরআনের প্রথম সূরা কোনটি?', 'What is the first surah of the Quran?'), options: [t('আল-ফাতিহা', 'Al-Fatihah'), t('আল-বাকারা', 'Al-Baqarah'), t('আন-নাস', 'An-Nas'), t('ইয়াসীন', 'Ya-Sin')] },
  { ask: t('সবচেয়ে বড় সূরা কোনটি?', 'Which surah is the longest?'), options: [t('আল-বাকারা', 'Al-Baqarah'), t('আল-ফাতিহা', 'Al-Fatihah'), t('আল-ইখলাস', 'Al-Ikhlas'), t('আল-কাউসার', 'Al-Kawthar')] },
  { ask: t('কোন মাসে আমরা রোজা রাখি?', 'In which month do we fast?'), options: [t('রমজান', 'Ramadan'), t('মুহাররম', 'Muharram'), t('রজব', 'Rajab'), t('সফর', 'Safar')], source: t('সূরা আল-বাকারা ২:১৮৫', 'Quran 2:185') },
  { ask: t('রমজানের পর কোন ঈদ?', 'Which Eid comes after Ramadan?'), options: [t('ঈদুল ফিতর', 'Eid-ul-Fitr'), t('ঈদুল আযহা', 'Eid-ul-Adha')] },
  { ask: t('হিজরি বছরের প্রথম মাস কোনটি?', 'What is the first month of the Hijri year?'), options: [t('মুহাররম', 'Muharram'), t('রমজান', 'Ramadan'), t('শাওয়াল', 'Shawwal'), t('যিলহজ', 'Dhul Hijjah')] },
  { ask: t('নামাজে আমরা কোন দিকে মুখ করি?', 'Which way do we face in prayer?'), options: [t('কাবার দিকে', 'Towards the Kaaba'), t('সূর্যের দিকে', 'Towards the sun'), t('সমুদ্রের দিকে', 'Towards the sea')] },
  { ask: t('কাবা কোন শহরে?', 'In which city is the Kaaba?'), options: [t('মক্কা', 'Makkah'), t('মদীনা', 'Madinah'), t('জেরুজালেম', 'Jerusalem'), t('ঢাকা', 'Dhaka')] },
  { ask: t('নবীজি ﷺ মক্কা থেকে কোথায় হিজরত করেন?', 'Where did the Prophet ﷺ migrate to from Makkah?'), options: [t('মদীনা', 'Madinah'), t('মিশর', 'Egypt'), t('ইয়েমেন', 'Yemen')] },
  { ask: t('কোন ফেরেশতা ওহী নিয়ে আসতেন?', 'Which angel brought the revelation?'), options: [t('জিবরাঈল (আ.)', 'Jibril'), t('মীকাঈল (আ.)', 'Mikail'), t('ইসরাফীল (আ.)', 'Israfil')], source: t('সূরা আল-বাকারা ২:৯৭', 'Quran 2:97') },
  { ask: t('কে নৌকা বানিয়েছিলেন?', 'Who built the ark?'), options: [t('নূহ (আ.)', 'Nuh'), t('মূসা (আ.)', 'Musa'), t('ঈসা (আ.)', 'Isa'), t('ইউসুফ (আ.)', 'Yusuf')], source: t('সূরা হূদ ১১:৩৭', 'Quran 11:37') },
  { ask: t('কাকে মাছ গিলে ফেলেছিল?', 'Who was swallowed by a fish?'), options: [t('ইউনুস (আ.)', 'Yunus'), t('নূহ (আ.)', 'Nuh'), t('ইবরাহীম (আ.)', 'Ibrahim'), t('দাউদ (আ.)', 'Dawud')], source: t('সূরা আস-সাফফাত ৩৭:১৪২', 'Quran 37:142') },
  { ask: t('কার জন্য আগুন ঠান্ডা হয়েছিল?', 'For whom did the fire become cool?'), options: [t('ইবরাহীম (আ.)', 'Ibrahim'), t('ইউসুফ (আ.)', 'Yusuf'), t('মূসা (আ.)', 'Musa'), t('ঈসা (আ.)', 'Isa')], source: t('সূরা আল-আম্বিয়া ২১:৬৯', 'Quran 21:69') },
  { ask: t('কাকে পাখির ভাষা শেখানো হয়েছিল?', 'Who was taught the language of birds?'), options: [t('সুলাইমান (আ.)', 'Sulayman'), t('ইউনুস (আ.)', 'Yunus'), t('নূহ (আ.)', 'Nuh'), t('ঈসা (আ.)', 'Isa')], source: t('সূরা আন-নামল ২৭:১৬', 'Quran 27:16') },
  { ask: t('ঈসা (আ.)-এর মায়ের নাম কী?', 'Who was the mother of Isa?'), options: [t('মারইয়াম (আ.)', 'Maryam'), t('আসিয়া (আ.)', 'Asiya'), t('খাদিজা (রা.)', 'Khadijah')], source: t('সূরা মারইয়াম ১৯:৩৪', 'Quran 19:34') },
  { ask: t('ইবরাহীম (আ.)-এর সঙ্গে কে কাবার ভিত্তি তোলেন?', 'Who raised the foundations of the Kaaba with Ibrahim?'), options: [t('ইসমাঈল (আ.)', "Isma'il"), t('ইসহাক (আ.)', 'Ishaq'), t('মূসা (আ.)', 'Musa')], source: t('সূরা আল-বাকারা ২:১২৭', 'Quran 2:127') },
  { ask: t('খাওয়ার আগে কী বলি?', 'What do we say before eating?'), options: [t('বিসমিল্লাহ', 'Bismillah'), t('আলহামদুলিল্লাহ', 'Alhamdulillah'), t('আস্তাগফিরুল্লাহ', 'Astaghfirullah')], source: t('হিসনুল মুসলিম ১৭৮', 'Hisn al-Muslim 178') },
  { ask: t('হাঁচি দিলে কী বলি?', 'What do we say when we sneeze?'), options: [t('আলহামদুলিল্লাহ', 'Alhamdulillah'), t('বিসমিল্লাহ', 'Bismillah'), t('ইনশাআল্লাহ', 'In sha Allah')], source: t('হিসনুল মুসলিম ১৮৮', 'Hisn al-Muslim 188') },
  { ask: t('ভবিষ্যতে কিছু করব বললে কী বলি?', 'What do we say when we plan to do something?'), options: [t('ইনশাআল্লাহ', 'In sha Allah'), t('সুবহানাল্লাহ', 'SubhanAllah'), t('আলহামদুলিল্লাহ', 'Alhamdulillah')], source: t('সূরা আল-কাহফ ১৮:২৩-২৪', 'Quran 18:23-24') },
];
