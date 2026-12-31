/**
 * Short lessons written for this app. Each one rests on verses and on the Forty Hadith that are
 * already in the app: only the references are kept here, never the wording.
 */
import type { Href } from 'expo-router';

import type { Ref } from '@/components/cards/refs';
import type { TranslationKey } from '@/i18n';

type Two = { bn: string; en: string };
const two = (bn: string, en: string): Two => ({ bn, en });

export interface Check {
  ask: Two;
  /** The right answer is the first one. The page shuffles them. */
  options: Two[];
}
const check = (ask: Two, right: Two, ...wrong: Two[]): Check => ({ ask, options: [right, ...wrong] });

export interface Lesson {
  id: string;
  title: Two;
  body: { bn: string[]; en: string[] };
  /** Shown in full on the page. */
  lead: Ref;
  more: Ref[];
  checks: Check[];
  link?: { href: Href; label: TranslationKey };
}

export const COURSE_IDS = ['belief', 'worship', 'quran', 'prophet', 'character'] as const;
export type CourseId = (typeof COURSE_IDS)[number];

export const COURSES: Record<CourseId, Lesson[]> = {
  belief: [
    {
      id: 'allah',
      title: two('আল্লাহ এক', 'Allah is One'),
      body: {
        bn: ['ইসলামের প্রথম কথা তাওহীদ: আল্লাহ এক, তাঁর কোনো শরিক নেই। সূরা ইখলাস চারটি ছোট আয়াতে এই কথাটিই বলে।', 'আল্লাহ কারও সন্তান নন, তাঁর কোনো সন্তান নেই, আর কিছুই তাঁর মতো নয়। আয়াতুল কুরসিতে আছে, তাঁকে তন্দ্রা বা ঘুম স্পর্শ করে না এবং আসমান-জমিনের সবকিছু তাঁর।'],
        en: ['Islam begins with tawhid: Allah is One and has no partner. Surah Al-Ikhlas says this in four short verses.', 'Allah was not born, has no child, and nothing is like Him. Ayat al-Kursi adds that neither drowsiness nor sleep overtakes Him, and that everything in the heavens and the earth is His.'],
      },
      lead: [112, 1],
      more: [[112, 3], [112, 4], [2, 255]],
      checks: [
        check(two('তাওহীদ মানে কী?', 'What does tawhid mean?'), two('আল্লাহ এক, এই বিশ্বাস', 'Believing that Allah is One'), two('দান করা', 'Giving charity'), two('রোজা রাখা', 'Fasting')),
        check(two('আয়াতুল কুরসি অনুযায়ী কোনটি আল্লাহকে স্পর্শ করে না?', 'According to Ayat al-Kursi, what never overtakes Allah?'), two('তন্দ্রা ও ঘুম', 'Drowsiness and sleep'), two('দোয়া', 'Dua'), two('কৃতজ্ঞতা', 'Gratitude')),
      ],
      link: { href: '/names', label: 'names.title' },
    },
    {
      id: 'angels',
      title: two('ফেরেশতা', 'The angels'),
      body: {
        bn: ['ফেরেশতারা আল্লাহর সৃষ্টি। আমরা তাঁদের দেখি না, তবু তাঁদের প্রতি বিশ্বাস ঈমানের অংশ।', 'কুরআনে আছে, আল্লাহ যা আদেশ করেন ফেরেশতারা তা অমান্য করেন না। হাদীসে জিবরীলে একজন ফেরেশতা মানুষের রূপে এসে নবীজি ﷺ-কে ইসলাম, ঈমান ও ইহসান সম্পর্কে প্রশ্ন করেছিলেন।'],
        en: ['Angels are created by Allah. We do not see them, but believing in them is part of faith.', 'The Quran says angels do not disobey what Allah commands them. In the hadith of Jibril, an angel came in the form of a man and asked the Prophet ﷺ about Islam, faith and excellence.'],
      },
      lead: [66, 6],
      more: [[2, 285], 2],
      checks: [
        check(two('ফেরেশতারা আল্লাহর আদেশ পেলে কী করেন?', 'What do angels do when Allah commands them?'), two('যা আদেশ করা হয় তা-ই করেন', 'They do what they are commanded'), two('নিজের ইচ্ছায় চলেন', 'They follow their own wishes'), two('মানুষকে জিজ্ঞেস করেন', 'They ask people')),
        check(two('মানুষের রূপে এসে কে নবীজি ﷺ-কে প্রশ্ন করেছিলেন?', 'Who came in the form of a man to question the Prophet ﷺ?'), two('জিবরীল (আ.)', 'Jibril'), two('একজন বাদশাহ', 'A king'), two('একজন ব্যবসায়ী', 'A trader')),
      ],
    },
    {
      id: 'books',
      title: two('আসমানি কিতাব', 'The revealed books'),
      body: {
        bn: ['আল্লাহ মানুষকে পথ দেখাতে কিতাব পাঠিয়েছেন। আমরা কুরআন এবং এর আগে নাযিল হওয়া কিতাবের ওপর বিশ্বাস রাখি।', 'কুরআন আগের কিতাবকে সত্য বলে মেনে নেয় এবং আল্লাহ নিজেই কুরআন রক্ষা করার কথা বলেছেন।'],
        en: ['Allah sent books to guide people. We believe in the Quran and in the scripture sent down before it.', 'The Quran confirms what came before it, and Allah Himself says He will guard the Quran.'],
      },
      lead: [15, 9],
      more: [[4, 136], [5, 48]],
      checks: [
        check(two('কুরআন রক্ষার কথা কে বলেছেন?', 'Who says He will guard the Quran?'), two('আল্লাহ', 'Allah'), two('একজন লেখক', 'A scribe'), two('একজন রাজা', 'A king')),
        check(two('আমরা কোন কিতাবে বিশ্বাস রাখি?', 'Which books do we believe in?'), two('কুরআন ও আগে নাযিল হওয়া কিতাবে', 'The Quran and what was sent down before it'), two('শুধু আগের কিতাবে', 'Only the earlier ones'), two('কোনো কিতাবেই নয়', 'None of them')),
      ],
    },
    {
      id: 'messengers',
      title: two('নবী ও রাসূল', 'The messengers'),
      body: {
        bn: ['আল্লাহ প্রত্যেক জাতির কাছে রাসূল পাঠিয়েছেন। তাঁদের সবার মূল ডাক ছিল এক: আল্লাহর ইবাদত করো।', 'মুহাম্মদ ﷺ আল্লাহর রাসূল এবং শেষ নবী। আমরা রাসূলদের কাউকে মানা আর কাউকে না মানার পার্থক্য করি না।'],
        en: ['Allah sent a messenger to every nation. They all shared one call: worship Allah.', 'Muhammad ﷺ is the Messenger of Allah and the last of the prophets. We do not accept some messengers and reject others.'],
      },
      lead: [33, 40],
      more: [[16, 36], [2, 285]],
      checks: [
        check(two('শেষ নবী কে?', 'Who is the last prophet?'), two('মুহাম্মদ ﷺ', 'Muhammad ﷺ'), two('মূসা (আ.)', 'Musa'), two('ইবরাহীম (আ.)', 'Ibrahim')),
        check(two('সব রাসূলের মূল ডাক কী ছিল?', 'What call did all messengers share?'), two('আল্লাহর ইবাদত করো', 'Worship Allah'), two('সম্পদ জমাও', 'Collect wealth'), two('একা থাকো', 'Live alone')),
      ],
    },
    {
      id: 'last-day',
      title: two('শেষ দিন', 'The Last Day'),
      body: {
        bn: ['প্রত্যেক প্রাণী মৃত্যুর স্বাদ নেবে। কিয়ামতের দিন প্রত্যেকে তার কাজের পূর্ণ প্রতিদান পাবে।', 'সেদিন অণু পরিমাণ ভালো বা মন্দ কাজও দেখা যাবে। তাই ছোট ভালো কাজকেও আমরা হালকা মনে করি না।'],
        en: ['Every soul will taste death. On the Day of Resurrection each person is given full return for what they did.', "Even an atom's weight of good or evil will be seen that day, so no good deed is too small."],
      },
      lead: [99, 7],
      more: [[99, 8], [3, 185]],
      checks: [
        check(two('সেদিন কতটুকু ভালো কাজ দেখা যাবে?', 'How much good will be seen that day?'), two('অণু পরিমাণও', "Even an atom's weight"), two('শুধু বড় কাজ', 'Only great deeds'), two('কোনো কিছুই না', 'None at all')),
        check(two('পূর্ণ প্রতিদান কবে দেওয়া হবে?', 'When is full return given?'), two('কিয়ামতের দিন', 'On the Day of Resurrection'), two('প্রতি শুক্রবার', 'Every Friday'), two('রমজানে', 'In Ramadan')),
      ],
    },
    {
      id: 'decree',
      title: two('তাকদির', 'The divine decree'),
      body: {
        bn: ['আল্লাহ সবকিছু নির্ধারিত পরিমাপে সৃষ্টি করেছেন। যা ঘটে তা আল্লাহর জ্ঞানের বাইরে নয়।', 'এই বিশ্বাস কঠিন সময়ে মনকে স্থির রাখে। তবে এটি চেষ্টা ছেড়ে দেওয়ার কারণ নয়। নবীজি ﷺ বালক ইবনে আব্বাসকে আল্লাহর কাছে চাইতে ও তাঁর সাহায্য নিতে শিখিয়েছিলেন।'],
        en: ['Allah created everything by a set measure. Nothing that happens is outside His knowledge.', 'This belief steadies the heart in hard times. It is not a reason to stop trying. The Prophet ﷺ taught the young Ibn Abbas to ask Allah and to seek His help.'],
      },
      lead: [54, 49],
      more: [[57, 22], 19],
      checks: [
        check(two('তাকদিরে বিশ্বাস কঠিন সময়ে কীভাবে সাহায্য করে?', 'How does this belief help in hard times?'), two('মনকে স্থির রাখে', 'It steadies the heart'), two('কাজ থেকে ছুটি দেয়', 'It excuses us from work'), two('ভয় বাড়ায়', 'It adds to our fear')),
        check(two('নবীজি ﷺ ইবনে আব্বাসকে কার কাছে চাইতে শিখিয়েছিলেন?', 'Whom did the Prophet ﷺ teach Ibn Abbas to ask?'), two('আল্লাহর কাছে', 'Allah'), two('ধনীদের কাছে', 'The rich'), two('কারও কাছেই নয়', 'No one')),
      ],
    },
  ],
  worship: [
    {
      id: 'intention',
      title: two('নিয়ত', 'Intention'),
      body: {
        bn: ['কাজের মূল্য নিয়তের ওপর নির্ভর করে। চল্লিশ হাদীসের প্রথম হাদীসটিই এই বিষয়ে।', 'নিয়ত অন্তরের ইচ্ছা। আল্লাহকে খুশি করার জন্য কাজ করাকে ইখলাস বলে।'],
        en: ['Actions are judged by intentions. The very first of the Forty Hadith is about this.', 'An intention is what the heart means to do. Doing something purely for Allah is called sincerity, or ikhlas.'],
      },
      lead: [98, 5],
      more: [1],
      checks: [
        check(two('কাজের মূল্য কিসের ওপর নির্ভর করে?', 'What are actions judged by?'), two('নিয়তের ওপর', 'Intentions'), two('মানুষের প্রশংসার ওপর', "People's praise"), two('খরচের ওপর', 'Cost')),
        check(two('ইখলাস মানে কী?', 'What is ikhlas?'), two('শুধু আল্লাহর জন্য করা', 'Doing it purely for Allah'), two('তাড়াতাড়ি শেষ করা', 'Finishing quickly'), two('সবাইকে দেখানো', 'Showing everyone')),
      ],
    },
    {
      id: 'wudu',
      title: two('অজু ও পবিত্রতা', 'Wudu and purity'),
      body: {
        bn: ['নামাজের আগে অজু করতে হয়। কুরআনে চারটি কাজের কথা আছে: মুখ ধোয়া, কনুই পর্যন্ত হাত ধোয়া, মাথা মাসেহ করা এবং টাখনু পর্যন্ত পা ধোয়া।', 'একই আয়াতে আছে, পানি না পেলে পবিত্র মাটি দিয়ে তায়াম্মুম করা যায়। হাদীসে পবিত্রতাকে ঈমানের অর্ধেক বলা হয়েছে।'],
        en: ['We make wudu before prayer. The Quran names four acts: washing the face, washing the arms to the elbows, wiping the head, and washing the feet to the ankles.', 'The same verse allows tayammum with clean earth when there is no water. A hadith calls purity half of faith.'],
      },
      lead: [5, 6],
      more: [23],
      checks: [
        check(two('আয়াতে হাত কতটুকু ধোয়ার কথা আছে?', 'How far does the verse say to wash the arms?'), two('কনুই পর্যন্ত', 'To the elbows'), two('কবজি পর্যন্ত', 'To the wrists'), two('কাঁধ পর্যন্ত', 'To the shoulders')),
        check(two('হাদীসে পবিত্রতাকে কী বলা হয়েছে?', 'What does the hadith call purity?'), two('ঈমানের অর্ধেক', 'Half of faith'), two('একটি অভ্যাস', 'A custom'), two('একটি উপহার', 'A gift')),
      ],
      link: { href: '/prayer-guide', label: 'guide.title' },
    },
    {
      id: 'prayer',
      title: two('পাঁচ ওয়াক্ত নামাজ', 'The five prayers'),
      body: {
        bn: ['নামাজ ইসলামের স্তম্ভ এবং নির্দিষ্ট সময়ে ফরজ। কোনো ওয়াক্ত শুরু হলে সময় শেষ হওয়ার আগেই তা আদায় করতে হয়।', 'কুরআন বলে, নামাজ অশ্লীল ও মন্দ কাজ থেকে দূরে রাখে। তাই নামাজ শুধু কয়েক মিনিটের কাজ নয়, সারা দিনের পাহারা।'],
        en: ['Prayer is a pillar of Islam and is due at set times. Each prayer has to be performed before its time ends.', 'The Quran says prayer keeps us from immorality and wrongdoing. It takes a few minutes, but it guards the whole day.'],
      },
      lead: [4, 103],
      more: [[29, 45], 3],
      checks: [
        check(two('নামাজ কখন আদায় করতে হয়?', 'When is prayer due?'), two('নির্দিষ্ট সময়ে', 'At set times'), two('শুধু শুক্রবারে', 'Only on Fridays'), two('বছরে একবার', 'Once a year')),
        check(two('কুরআন অনুযায়ী নামাজ কী থেকে দূরে রাখে?', 'What does the Quran say prayer keeps us from?'), two('অশ্লীল ও মন্দ কাজ', 'Immorality and wrongdoing'), two('ব্যবসা', 'Business'), two('ভ্রমণ', 'Travel')),
      ],
      link: { href: '/prayer-guide', label: 'guide.title' },
    },
    {
      id: 'zakat',
      title: two('যাকাত ও দান', 'Zakat and charity'),
      body: {
        bn: ['যাকাত সম্পদকে পবিত্র করে। এটি স্তম্ভ, আর সাধারণ দান এর বাইরে যে কোনো সময় করা যায়।', 'কুরআনে সৎ মানুষের পরিচয়ে আছে: সম্পদের প্রতি ভালোবাসা থাকলেও সে আত্মীয়, এতিম, অভাবী ও মুসাফিরকে দেয়। হাদীসে ভালো কথা বলাকেও দান বলা হয়েছে।'],
        en: ['Zakat purifies wealth. It is a pillar, while ordinary charity can be given at any time on top of it.', 'The Quran describes the righteous as those who give to relatives, orphans, the needy and travellers although they love their wealth. A hadith counts even a good word as charity.'],
      },
      lead: [9, 103],
      more: [[2, 177], 26],
      checks: [
        check(two('যাকাত সম্পদের কী করে?', 'What does zakat do to wealth?'), two('পবিত্র করে', 'Purifies it'), two('লুকিয়ে রাখে', 'Hides it'), two('নষ্ট করে', 'Spoils it')),
        check(two('টাকা ছাড়া কোনটিকেও হাদীসে দান বলা হয়েছে?', 'What does a hadith also count as charity, besides money?'), two('ভালো কথা', 'A good word'), two('বেশি ঘুম', 'Long sleep'), two('দামি পোশাক', 'Costly clothes')),
      ],
      link: { href: '/zakat', label: 'zakat.title' },
    },
    {
      id: 'fasting',
      title: two('রোজা', 'Fasting'),
      body: {
        bn: ['রমজানের রোজা ফরজ করা হয়েছে, যেন আমরা তাকওয়া অর্জন করি। আগের জাতিদের ওপরও রোজা ফরজ ছিল।', 'অসুস্থ বা সফরে থাকলে অন্য দিনে রোজা পূরণ করা যায়, কারণ আল্লাহ সহজ চান। হাদীসে রোজাকে ঢাল বলা হয়েছে।'],
        en: ['Fasting in Ramadan was made a duty so that we become mindful of Allah. It was also a duty for those before us.', 'Someone who is ill or travelling can make up the days later, because Allah wants ease for us. A hadith calls fasting a shield.'],
      },
      lead: [2, 183],
      more: [[2, 185], 29],
      checks: [
        check(two('রোজার উদ্দেশ্য কী?', 'What is the aim of fasting?'), two('তাকওয়া অর্জন', 'Becoming mindful of Allah'), two('ওজন কমানো', 'Losing weight'), two('টাকা বাঁচানো', 'Saving money')),
        check(two('হাদীসে রোজাকে কী বলা হয়েছে?', 'What does a hadith call fasting?'), two('ঢাল', 'A shield'), two('বাতি', 'A lamp'), two('চাবি', 'A key')),
      ],
      link: { href: '/ramadan', label: 'ramadan.title' },
    },
    {
      id: 'hajj',
      title: two('হজ', 'Hajj'),
      body: {
        bn: ['যার সেখানে যাওয়ার সামর্থ্য আছে, আল্লাহর জন্য কাবা ঘরের হজ করা তার দায়িত্ব।', 'সামর্থ্য না থাকলে কেউ গুনাহগার নন। তবু হজের নিয়ম জেনে রাখা এবং দোয়া করা সবার জন্যই ভালো।'],
        en: ['Pilgrimage to the House is owed to Allah by everyone who is able to make the journey.', 'Someone who is not able is not to blame. Learning how Hajj works and making dua for it is still good for all of us.'],
      },
      lead: [3, 97],
      more: [3],
      checks: [
        check(two('হজ কার ওপর?', 'Who has to perform Hajj?'), two('যার যাওয়ার সামর্থ্য আছে', 'Whoever is able to make the journey'), two('শুধু আরবদের', 'Only Arabs'), two('শুধু বয়স্কদের', 'Only the elderly')),
        check(two('হজ কোন ঘরকে ঘিরে?', 'Which house is Hajj made to?'), two('কাবা', 'The Kaaba'), two('মসজিদে কুবা', 'Masjid Quba'), two('নিজের ঘর', 'Your own home')),
      ],
      link: { href: '/hajj', label: 'hajj.title' },
    },
  ],
  quran: [
    {
      id: 'first-words',
      title: two('প্রথম নাযিল হওয়া কথা', 'The first words'),
      body: {
        bn: ['ওহীর শুরু হয়েছিল "পড়ো" শব্দ দিয়ে। সূরা আলাকের প্রথম আয়াতগুলো প্রথমে নাযিল হয়।', 'আয়াতগুলোতে কলম ও শেখানোর কথা আছে। তাই জ্ঞান অর্জন ইসলামের শুরু থেকেই গুরুত্বপূর্ণ।'],
        en: ['Revelation began with the word "Recite". The opening verses of Surah Al-Alaq came first.', 'They speak of the pen and of teaching, so learning has mattered in Islam from its very first day.'],
      },
      lead: [96, 1],
      more: [[96, 3], [96, 4], 36],
      checks: [
        check(two('ওহীর প্রথম শব্দ কী অর্থ দেয়?', 'What does the first revealed word mean?'), two('পড়ো', 'Recite'), two('ঘুমাও', 'Sleep'), two('চলো', 'Walk')),
        check(two('আয়াতে কী দিয়ে শেখানোর কথা আছে?', 'By what do the verses say Allah taught?'), two('কলম', 'The pen'), two('তরবারি', 'The sword'), two('নৌকা', 'The boat')),
      ],
    },
    {
      id: 'layout',
      title: two('কুরআনের গঠন', 'How it is arranged'),
      body: {
        bn: ['কুরআনে ১১৪টি সূরা আছে। নিয়মিত পড়ার সুবিধার জন্য একে ৩০ পারায় ভাগ করা হয়েছে।', 'রমজান মাসে কুরআন নাযিল হয়েছে, মানুষের পথনির্দেশ হিসেবে। প্রতিদিন এক পারা পড়লে এক মাসে খতম হয়।'],
        en: ['The Quran has 114 surahs. To make regular reading easier it is divided into 30 parts, called juz.', 'It was revealed in the month of Ramadan as guidance for people. One juz a day completes it in a month.'],
      },
      lead: [2, 185],
      more: [[15, 9]],
      checks: [
        check(two('কুরআনে কতটি সূরা?', 'How many surahs are in the Quran?'), two('১১৪', '114'), two('৩০', '30'), two('৬০', '60')),
        check(two('কুরআন কোন মাসে নাযিল হয়েছে?', 'In which month was the Quran revealed?'), two('রমজান', 'Ramadan'), two('মুহাররম', 'Muharram'), two('শাবান', "Sha'ban")),
      ],
      link: { href: '/khatm', label: 'khatm.title' },
    },
    {
      id: 'reciting',
      title: two('তিলাওয়াতের আদব', 'Manners of reciting'),
      body: {
        bn: ['পড়া শুরু করার আগে শয়তান থেকে আল্লাহর আশ্রয় চাইতে বলা হয়েছে। এরপর ধীরে ও স্পষ্ট করে পড়ুন।', 'কেউ তিলাওয়াত করলে মন দিয়ে শোনা এবং চুপ থাকাও কুরআনের আদেশ।'],
        en: ['Before reading, the Quran tells us to seek refuge in Allah from Satan. Then recite slowly and clearly.', 'When someone else recites, we are told to listen and pay attention.'],
      },
      lead: [73, 4],
      more: [[16, 98], [7, 204]],
      checks: [
        check(two('পড়া শুরুর আগে কী করতে বলা হয়েছে?', 'What are we told to do before reading?'), two('আল্লাহর আশ্রয় চাওয়া', 'Seek refuge in Allah'), two('হাততালি দেওয়া', 'Clap'), two('দ্রুত পড়া', 'Read fast')),
        check(two('অন্য কেউ তিলাওয়াত করলে কী করব?', 'What do we do when someone recites?'), two('মন দিয়ে শুনব', 'Listen with attention'), two('গল্প করব', 'Chat'), two('চলে যাব', 'Leave')),
      ],
      link: { href: '/quran', label: 'quran.title' },
    },
    {
      id: 'reflecting',
      title: two('ভেবে পড়া', 'Reading with thought'),
      body: {
        bn: ['কুরআন শুধু উচ্চারণের জন্য নয়। আল্লাহ বলেন, এটি নাযিল হয়েছে যেন মানুষ এর আয়াত নিয়ে ভাবে।', 'অল্প পড়ুন, অর্থ দেখুন, তারপর নিজেকে জিজ্ঞেস করুন: আজ এখান থেকে কী নিতে পারি? কঠিন আয়াতের ব্যাখ্যা তাফসীর বা আলেমের কাছ থেকে জেনে নিন।'],
        en: ['The Quran is not only for pronouncing. Allah says it was revealed so that people reflect on its verses.', 'Read a little, look at the meaning, then ask yourself what you can take from it today. For difficult verses, go to a tafsir or a scholar.'],
      },
      lead: [38, 29],
      more: [[47, 24], 36],
      checks: [
        check(two('কুরআন কেন নাযিল হয়েছে বলে এই আয়াতে আছে?', 'Why was the Quran revealed, according to this verse?'), two('আয়াত নিয়ে ভাবার জন্য', 'So people reflect on its verses'), two('তাকে সাজিয়ে রাখার জন্য', 'To decorate a shelf'), two('শুধু একবার পড়ার জন্য', 'To be read only once')),
        check(two('কঠিন আয়াতের অর্থ কোথা থেকে জানব?', 'Where do we learn the meaning of difficult verses?'), two('তাফসীর বা আলেমের কাছ থেকে', 'A tafsir or a scholar'), two('নিজে অনুমান করে', 'Guessing it ourselves'), two('স্বপ্ন থেকে', 'Dreams')),
      ],
    },
  ],
  prophet: [
    {
      id: 'childhood',
      title: two('শৈশব', 'His childhood'),
      body: {
        bn: ['মুহাম্মদ ﷺ এতিম হিসেবে বড় হয়েছেন। কুরআন তাঁকে মনে করিয়ে দেয়, আল্লাহ তাঁকে আশ্রয় দিয়েছিলেন।', 'সীরাতের বইয়ে আছে, প্রথমে দাদা আবদুল মুত্তালিব এবং পরে চাচা আবু তালিব মক্কায় তাঁর দেখাশোনা করেন।'],
        en: ['Muhammad ﷺ grew up as an orphan. The Quran reminds him that Allah gave him refuge.', "Books of his life tell us that his grandfather Abd al-Muttalib, and then his uncle Abu Talib, cared for him in Makkah."],
      },
      lead: [93, 6],
      more: [[93, 7], [93, 8]],
      checks: [
        check(two('শৈশবে নবীজি ﷺ কেমন ছিলেন?', 'What was the Prophet ﷺ as a child?'), two('এতিম', 'An orphan'), two('রাজপুত্র', 'A prince'), two('প্রবাসী', 'A foreigner')),
        check(two('দাদার পর কে তাঁর দেখাশোনা করেন?', 'Who cared for him after his grandfather?'), two('চাচা আবু তালিব', 'His uncle Abu Talib'), two('একজন প্রতিবেশী', 'A neighbour'), two('কেউ না', 'No one')),
      ],
    },
    {
      id: 'revelation',
      title: two('ওহীর শুরু', 'Revelation begins'),
      body: {
        bn: ['সীরাতের বইয়ে আছে, চল্লিশ বছর বয়সে মক্কার কাছে হেরা গুহায় তাঁর কাছে প্রথম ওহী আসে। ফেরেশতা জিবরীল (আ.) ওহী নিয়ে এসেছিলেন।', 'এরপর তিনি মানুষকে এক আল্লাহর দিকে ডাকতে থাকেন। কুরআনে তাঁকে সারা জগতের জন্য রহমত বলা হয়েছে।'],
        en: ['Books of his life tell us that the first revelation came when he was forty, in the cave of Hira near Makkah. The angel Jibril brought it.', 'He then called people to the One God. The Quran calls him a mercy to the worlds.'],
      },
      lead: [21, 107],
      more: [[96, 1]],
      checks: [
        check(two('প্রথম ওহী কোথায় আসে?', 'Where did the first revelation come?'), two('হেরা গুহায়', 'In the cave of Hira'), two('মদিনার বাজারে', 'In the market of Madinah'), two('সিরিয়ায়', 'In Syria')),
        check(two('কুরআনে নবীজি ﷺ-কে কী বলা হয়েছে?', 'What does the Quran call the Prophet ﷺ?'), two('সারা জগতের জন্য রহমত', 'A mercy to the worlds'), two('শুধু এক শহরের জন্য রহমত', 'A mercy to one city only'), two('শুধু এক গোত্রের জন্য রহমত', 'A mercy to one tribe only')),
      ],
    },
    {
      id: 'journey',
      title: two('মিরাজ ও হিজরত', 'The night journey and the Hijrah'),
      body: {
        bn: ['এক রাতে আল্লাহ তাঁকে মসজিদুল হারাম থেকে মসজিদুল আকসায় নিয়ে যান।', 'মক্কার নির্যাতনের পর তিনি মদিনায় হিজরত করেন। পথে গুহায় সঙ্গীকে বলেছিলেন, দুঃখ করো না, আল্লাহ আমাদের সঙ্গে আছেন। হিজরি বছরের গণনা এই হিজরত থেকে।'],
        en: ['One night Allah took him from al-Masjid al-Haram to al-Masjid al-Aqsa.', 'After persecution in Makkah he migrated to Madinah. In a cave on the way he told his companion not to grieve, because Allah was with them. The Hijri calendar counts its years from this migration.'],
      },
      lead: [9, 40],
      more: [[17, 1]],
      checks: [
        check(two('হিজরত কোথায় হয়েছিল?', 'Where did the Hijrah lead?'), two('মক্কা থেকে মদিনায়', 'From Makkah to Madinah'), two('মদিনা থেকে মিসরে', 'From Madinah to Egypt'), two('মক্কা থেকে ইয়েমেনে', 'From Makkah to Yemen')),
        check(two('গুহায় সঙ্গীকে তিনি কী বলেছিলেন?', 'What did he tell his companion in the cave?'), two('দুঃখ করো না, আল্লাহ আমাদের সঙ্গে আছেন', 'Do not grieve, Allah is with us'), two('চলো ফিরে যাই', 'Let us go back'), two('কাউকে কিছু বলো না', 'Tell no one')),
      ],
      link: { href: '/calendar', label: 'calendar.title' },
    },
    {
      id: 'manners',
      title: two('তাঁর চরিত্র', 'His character'),
      body: {
        bn: ['কুরআন তাঁর চরিত্রকে মহান বলেছে। তিনি মানুষের সঙ্গে কোমল ছিলেন। কঠোর হলে মানুষ তাঁর কাছ থেকে সরে যেত।', 'একজন উপদেশ চাইলে তিনি বারবার একটি কথাই বলেছিলেন: রাগ কোরো না।'],
        en: ['The Quran calls his character great. He was gentle with people. Had he been harsh, they would have left him.', 'When a man asked him for advice, he repeated one thing: do not become angry.'],
      },
      lead: [68, 4],
      more: [[3, 159], 16],
      checks: [
        check(two('তিনি মানুষের সঙ্গে কেমন ছিলেন?', 'How was he with people?'), two('কোমল', 'Gentle'), two('রূঢ়', 'Harsh'), two('উদাসীন', 'Indifferent')),
        check(two('উপদেশ চাওয়া লোকটিকে তিনি কী বলেছিলেন?', 'What did he tell the man who asked for advice?'), two('রাগ কোরো না', 'Do not become angry'), two('বেশি কথা বলো', 'Talk more'), two('সফরে যাও', 'Go travelling')),
      ],
    },
    {
      id: 'example',
      title: two('আমাদের আদর্শ', 'Our example'),
      body: {
        bn: ['আল্লাহ বলেন, রাসূলের মধ্যে আমাদের জন্য উত্তম আদর্শ আছে। তাঁকে ভালোবাসা মানে তাঁর পথে চলা।', 'ইবাদতে নিজেরা নতুন কিছু যোগ করলে তা গ্রহণ করা হয় না। তাই ইবাদত আমরা তাঁর শেখানো নিয়মেই করি।'],
        en: ['Allah says there is an excellent example for us in His Messenger. Loving him means following his way.', 'Something new that we add to the religion ourselves is not accepted. So we worship the way he taught.'],
      },
      lead: [33, 21],
      more: [5, 41],
      checks: [
        check(two('রাসূলের মধ্যে আমাদের জন্য কী আছে?', 'What is there for us in the Messenger?'), two('উত্তম আদর্শ', 'An excellent example'), two('শুধু ইতিহাস', 'Only history'), two('কঠিন ধাঁধা', 'A hard riddle')),
        check(two('ইবাদত আমরা কীভাবে করি?', 'How do we worship?'), two('তাঁর শেখানো নিয়মে', 'The way he taught'), two('যার যেমন ইচ্ছা', 'However we like'), two('নতুন নিয়ম বানিয়ে', 'By inventing new ways')),
      ],
    },
  ],
  character: [
    {
      id: 'truth',
      title: two('সত্যবাদিতা', 'Truthfulness'),
      body: {
        bn: ['আল্লাহ বলেন, সত্যবাদীদের সঙ্গে থাকো। যা জানি না তা বলাও ঠিক নয়, কারণ কান, চোখ ও অন্তর সম্পর্কে প্রশ্ন করা হবে।', 'হাদীসে আছে, যে কাজে মনে খটকা লাগে এবং মানুষ জানুক তা চাই না, সেটিই মন্দ কাজ।'],
        en: ['Allah tells us to be with those who are true. We should not speak about what we do not know either, because hearing, sight and heart will all be questioned.', 'A hadith says wrongdoing is what wavers in your soul and what you would not want people to find out.'],
      },
      lead: [9, 119],
      more: [[17, 36], 27],
      checks: [
        check(two('আমাদের কাদের সঙ্গে থাকতে বলা হয়েছে?', 'Whom are we told to be with?'), two('সত্যবাদীদের', 'The truthful'), two('ধনীদের', 'The rich'), two('শক্তিশালীদের', 'The powerful')),
        check(two('যা জানি না তা নিয়ে কী করব?', 'What about things we do not know?'), two('না জেনে বলব না', 'Not speak without knowledge'), two('অনুমান করে বলব', 'Guess aloud'), two('সবাইকে জানাব', 'Tell everyone')),
      ],
    },
    {
      id: 'patience',
      title: two('ধৈর্য ও শোকর', 'Patience and gratitude'),
      body: {
        bn: ['কষ্টে ধৈর্য আর নামাজের মাধ্যমে সাহায্য চাইতে বলা হয়েছে। আল্লাহ ধৈর্যশীলদের সঙ্গে আছেন এবং তাদের প্রতিদান অগণিত।', 'ভালো সময়ে শোকর করলে আল্লাহ আরও বাড়িয়ে দেন।'],
        en: ['In hardship we are told to seek help through patience and prayer. Allah is with the patient, and their reward is without measure.', 'In good times gratitude brings more, as Allah has promised.'],
      },
      lead: [2, 153],
      more: [[39, 10], [14, 7]],
      checks: [
        check(two('কষ্টে কী দিয়ে সাহায্য চাইব?', 'Through what do we seek help in hardship?'), two('ধৈর্য ও নামাজ', 'Patience and prayer'), two('রাগ', 'Anger'), two('অভিযোগ', 'Complaint')),
        check(two('শোকর করলে কী হয়?', 'What does gratitude bring?'), two('আল্লাহ আরও বাড়িয়ে দেন', 'Allah gives more'), two('কিছুই হয় না', 'Nothing'), two('ক্ষতি হয়', 'Loss')),
      ],
    },
    {
      id: 'anger',
      title: two('রাগ সামলানো', 'Holding back anger'),
      body: {
        bn: ['যারা রাগ সংবরণ করে এবং মানুষকে ক্ষমা করে, কুরআনে তাদের প্রশংসা করা হয়েছে।', 'রাগ হলে সঙ্গে সঙ্গে উত্তর দেবেন না। একটু থামুন, তারপর ভাবুন ক্ষমা করা যায় কি না।'],
        en: ['The Quran praises those who restrain their anger and pardon people.', 'When you are angry, do not answer straight away. Pause, then see whether you can forgive.'],
      },
      lead: [3, 134],
      more: [16],
      checks: [
        check(two('কুরআনে কাদের প্রশংসা আছে?', 'Whom does the Quran praise?'), two('যারা রাগ সংবরণ করে', 'Those who restrain anger'), two('যারা প্রতিশোধ নেয়', 'Those who take revenge'), two('যারা চিৎকার করে', 'Those who shout')),
        check(two('রাগ সামলানোর পর আর কী করতে উৎসাহ দেওয়া হয়েছে?', 'What else is encouraged besides holding back anger?'), two('ক্ষমা করা', 'Pardoning people'), two('মনে রাখা', 'Holding a grudge'), two('বদনাম করা', 'Speaking ill')),
      ],
    },
    {
      id: 'tongue',
      title: two('জিহ্বার হেফাজত', 'Guarding the tongue'),
      body: {
        bn: ['যে আল্লাহ ও শেষ দিনে বিশ্বাস রাখে, সে যেন ভালো কথা বলে অথবা চুপ থাকে।', 'গীবতকে কুরআনে মৃত ভাইয়ের গোশত খাওয়ার সঙ্গে তুলনা করা হয়েছে। কাউকে উপহাস করা এবং মন্দ নামে ডাকাও নিষেধ।'],
        en: ['Whoever believes in Allah and the Last Day should speak good or keep silent.', 'The Quran compares backbiting to eating the flesh of a dead brother. Ridiculing people and calling them bad names is forbidden too.'],
      },
      lead: [49, 12],
      more: [[49, 11], 15],
      checks: [
        check(two('ভালো কিছু বলার না থাকলে কী করব?', 'What if we have nothing good to say?'), two('চুপ থাকব', 'Keep silent'), two('তবু বলব', 'Say it anyway'), two('লিখে ছড়াব', 'Post it')),
        check(two('গীবতকে কিসের সঙ্গে তুলনা করা হয়েছে?', 'What is backbiting compared to?'), two('মৃত ভাইয়ের গোশত খাওয়া', "Eating a dead brother's flesh"), two('ঘুমানো', 'Sleeping'), two('পানি ফেলা', 'Spilling water')),
      ],
    },
    {
      id: 'brotherhood',
      title: two('ভাই ভাই', 'One brotherhood'),
      body: {
        bn: ['মুমিনরা পরস্পর ভাই। নিজের জন্য যা পছন্দ করি, ভাইয়ের জন্যও তা পছন্দ না করা পর্যন্ত ঈমান পূর্ণ হয় না।', 'কারও কষ্ট দূর করলে আল্লাহ কিয়ামতের দিন আমাদের একটি কষ্ট দূর করবেন।'],
        en: ['Believers are brothers. Faith is not complete until we love for others what we love for ourselves.', 'Whoever removes a hardship from a believer, Allah removes one of theirs on the Day of Resurrection.'],
      },
      lead: [49, 10],
      more: [13, 35, 36],
      checks: [
        check(two('ভাইয়ের জন্য কী পছন্দ করব?', 'What should we love for others?'), two('যা নিজের জন্য পছন্দ করি', 'What we love for ourselves'), two('যা আমাদের দরকার নেই', 'What we do not need'), two('কিছুই না', 'Nothing')),
        check(two('কারও কষ্ট দূর করলে কী পাওয়া যায়?', 'What follows when we remove a hardship?'), two('আল্লাহ আমাদের কষ্ট দূর করবেন', 'Allah removes one of ours'), two('মানুষের কাছে পাওনা', 'A debt owed to us'), two('কিছুই না', 'Nothing')),
      ],
    },
    {
      id: 'hope',
      title: two('তওবা ও আশা', 'Repentance and hope'),
      body: {
        bn: ['ভুল হলে নিরাশ হওয়া যাবে না। আল্লাহ বলেন, আল্লাহর রহমত থেকে নিরাশ হয়ো না।', 'মন্দ কাজের পর একটি ভালো কাজ করুন, তা মন্দকে মুছে দেয়। যতক্ষণ আমরা আল্লাহকে ডাকি ও তাঁর কাছে আশা রাখি, তিনি ক্ষমা করেন।'],
        en: ['When we slip, we must not lose hope. Allah tells us not to despair of His mercy.', 'Follow a bad deed with a good one, and it wipes it out. As long as we call on Allah and hope in Him, He forgives.'],
      },
      lead: [39, 53],
      more: [18, 42],
      checks: [
        check(two('ভুল হলে কী থেকে নিরাশ হব না?', 'What must we never despair of?'), two('আল্লাহর রহমত', "Allah's mercy"), two('মানুষের প্রশংসা', "People's praise"), two('সম্পদ', 'Wealth')),
        check(two('মন্দ কাজের পর কী করব?', 'What do we do after a bad deed?'), two('একটি ভালো কাজ', 'A good deed'), two('আরেকটি মন্দ কাজ', 'Another bad deed'), two('সব ছেড়ে দেব', 'Give up')),
      ],
      link: { href: '/dua', label: 'dua.title' },
    },
  ],
};

export const LESSONS = COURSE_IDS.flatMap((course) => COURSES[course].map((lesson) => ({ course, lesson })));
export const findLesson = (id: string | undefined) => LESSONS.findIndex((x) => x.lesson.id === id);
