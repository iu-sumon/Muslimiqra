import type { Href } from 'expo-router';

import type { VerseRef } from '@/content';
import type { PrayerName } from '@/features/prayer/types';
import type { Language } from '@/features/settings/slice';

import type { PhraseId } from './phrases';

export type Text = Record<Language, string>;
export type Posture = 'takbir' | 'stand' | 'bow' | 'prostrate' | 'sit' | 'salam';

export interface Step {
  title: Text;
  body: Text;
  posture?: Posture;
  phrases?: PhraseId[];
  /** Shows Surah Al-Fatihah from the Quran data. */
  fatihah?: boolean;
  /** Bundled duas opened on demand. */
  duas?: { key: string; title: Text }[];
  source?: Text;
}

export interface Notes {
  title: Text;
  items: Text[];
  source?: Text;
  /** Points on which the schools of law differ. */
  differ?: boolean;
}

export interface Topic {
  id: string;
  group: 'before' | 'prayer' | 'special';
  title: Text;
  short: Text;
  steps: Step[];
  notes: Notes[];
  verses?: VerseRef[];
  links?: { href: Href; title: Text }[];
}

const t = (bn: string, en: string): Text => ({ bn, en });

export const TOPICS: Topic[] = [
  {
    id: 'wudu',
    group: 'before',
    title: t('ওযু', 'Wudu'),
    short: t('নামাজের আগে পবিত্রতা', 'Washing before prayer'),
    steps: [
      { title: t('নিয়ত ও বিসমিল্লাহ', 'Intention and Bismillah'), body: t('মনে মনে ওযুর নিয়ত করে বিসমিল্লাহ বলুন।', 'Intend wudu in your heart and say Bismillah.'), phrases: ['bismillah'] },
      { title: t('দুই হাত ধোয়া', 'Hands'), body: t('কবজি পর্যন্ত দুই হাত তিনবার ধুয়ে নিন। আঙুলের ফাঁকেও পানি পৌঁছান।', 'Wash both hands to the wrists three times, and between the fingers.'), source: t('সহীহ বুখারী ১৫৯; জামে তিরমিযী ৩৮', "Sahih al-Bukhari 159; Jami' at-Tirmidhi 38") },
      { title: t('কুলি ও নাকে পানি', 'Mouth and nose'), body: t('তিনবার কুলি করুন। তিনবার নাকে পানি দিয়ে ঝেড়ে ফেলুন।', 'Rinse the mouth three times. Draw water into the nose and blow it out three times.'), source: t('সহীহ বুখারী ১৮৫', 'Sahih al-Bukhari 185') },
      { title: t('মুখমণ্ডল ধোয়া', 'Face'), body: t('কপালের চুলের গোড়া থেকে থুতনির নিচ এবং এক কান থেকে আরেক কান পর্যন্ত তিনবার ধুয়ে নিন।', 'Wash the whole face three times, from the hairline to below the chin and from ear to ear.'), source: t('সূরা আল-মায়িদা ৫:৬; সহীহ বুখারী ১৫৯', 'Quran 5:6; Sahih al-Bukhari 159') },
      { title: t('কনুইসহ দুই হাত', 'Arms'), body: t('আগে ডান হাত, পরে বাম হাত কনুইসহ তিনবার ধুয়ে নিন।', 'Wash the right arm, then the left, three times each, including the elbows.'), source: t('সূরা আল-মায়িদা ৫:৬; সহীহ বুখারী ১৫৯', 'Quran 5:6; Sahih al-Bukhari 159') },
      { title: t('মাথা ও কান মাসেহ', 'Head and ears'), body: t('ভেজা হাত একবার মাথায় বুলিয়ে নিন, তারপর কানের ভেতর ও বাইরে।', 'Pass wet hands over the head once, then wipe the inside and outside of the ears.'), source: t('সূরা আল-মায়িদা ৫:৬; জামে তিরমিযী ৩৬', "Quran 5:6; Jami' at-Tirmidhi 36") },
      { title: t('দুই পা ধোয়া', 'Feet'), body: t('আগে ডান পা, পরে বাম পা টাখনুসহ তিনবার ধুয়ে নিন। আঙুলের ফাঁক ও গোড়ালি যেন শুকনা না থাকে।', 'Wash the right foot, then the left, three times each, including the ankles. Leave no dry spot between the toes or on the heels.'), source: t('সূরা আল-মায়িদা ৫:৬; সহীহ বুখারী ১৫৯', 'Quran 5:6; Sahih al-Bukhari 159') },
      { title: t('ওযুর পরের দোয়া', 'Dua after wudu'), body: t('ওযু শেষে এই সাক্ষ্য পড়ুন।', 'Finish with this testimony.'), phrases: ['shahadah'], source: t('সহীহ মুসলিম ২৩৪', 'Sahih Muslim 234') },
    ],
    notes: [
      { title: t('যা অবশ্যই করতে হবে', 'What must not be missed'), items: [t('মুখ ধোয়া, কনুইসহ হাত ধোয়া, মাথা মাসেহ করা এবং টাখনুসহ পা ধোয়া। এই চারটি কুরআনে বলা আছে।', 'Washing the face, washing the arms to the elbows, wiping the head and washing the feet to the ankles. The Quran names these four.')], source: t('সূরা আল-মায়িদা ৫:৬', 'Quran 5:6') },
      { title: t('যাতে ওযু ভাঙে', 'What breaks wudu'), items: [t('প্রস্রাব, পায়খানা বা বায়ু বের হওয়া', 'Passing urine, stool or wind'), t('গভীর ঘুম', 'Deep sleep'), t('জ্ঞান হারানো', 'Losing consciousness')], source: t('সহীহ বুখারী ১৩৫; জামে তিরমিযী ৯৬', "Sahih al-Bukhari 135; Jami' at-Tirmidhi 96") },
      { title: t('মাযহাবভেদে পার্থক্য', 'Where the schools differ'), differ: true, items: [t('রক্ত বের হয়ে গড়িয়ে পড়লে হানাফি মাযহাবে ওযু ভাঙে, শাফিঈ মাযহাবে ভাঙে না।', "Flowing blood breaks wudu in the Hanafi school but not in the Shafi'i school."), t('স্ত্রী বা স্বামীর চামড়া স্পর্শ করলে শাফিঈ মাযহাবে ওযু ভাঙে, হানাফি মাযহাবে ভাঙে না।', "Touching the skin of one's spouse breaks wudu in the Shafi'i school but not in the Hanafi school.")] },
    ],
    verses: [[5, 6]],
  },
  {
    id: 'ghusl',
    group: 'before',
    title: t('গোসল', 'Ghusl'),
    short: t('ফরজ গোসলের নিয়ম', 'The full bath'),
    steps: [
      { title: t('নিয়ত ও হাত ধোয়া', 'Intention and hands'), body: t('পবিত্র হওয়ার নিয়ত করে দুই হাত ধুয়ে নিন।', 'Intend to become pure and wash both hands.'), source: t('সহীহ বুখারী ২৪৮', 'Sahih al-Bukhari 248') },
      { title: t('নাপাকি পরিষ্কার', 'Remove any impurity'), body: t('শরীরে লেগে থাকা নাপাকি ধুয়ে ফেলুন।', 'Wash off any impurity on the body.'), source: t('সহীহ বুখারী ২৪৯', 'Sahih al-Bukhari 249') },
      { title: t('ওযু করা', 'Make wudu'), body: t('নামাজের ওযুর মতো ওযু করুন। ভালোভাবে কুলি করুন ও নাকে পানি দিন।', 'Make wudu as you do for prayer. Rinse the mouth and nose well.'), source: t('সহীহ বুখারী ২৪৮', 'Sahih al-Bukhari 248') },
      { title: t('মাথায় পানি', 'Water over the head'), body: t('ভেজা আঙুল দিয়ে চুলের গোড়া ভেজান, তারপর মাথায় তিনবার পানি ঢালুন।', 'Wet the roots of the hair with your fingers, then pour water over the head three times.'), source: t('সহীহ বুখারী ২৪৮', 'Sahih al-Bukhari 248') },
      { title: t('সারা শরীর ধোয়া', 'The whole body'), body: t('পুরো শরীরে পানি ঢালুন, যেন কোথাও শুকনা না থাকে।', 'Pour water over the whole body so that no part stays dry.'), source: t('সহীহ বুখারী ২৪৮', 'Sahih al-Bukhari 248') },
    ],
    notes: [
      { title: t('কখন ফরজ হয়', 'When it is required'), items: [t('স্বামী-স্ত্রীর মিলনের পর বা বীর্যপাত হলে', 'After marital relations or a discharge of semen'), t('হায়েয শেষ হলে', 'When menstruation ends'), t('নিফাস শেষ হলে', 'When bleeding after childbirth ends')], source: t('সূরা আল-মায়িদা ৫:৬; সহীহ বুখারী ৩২০', 'Quran 5:6; Sahih al-Bukhari 320') },
    ],
    verses: [[5, 6]],
  },
  {
    id: 'tayammum',
    group: 'before',
    title: t('তায়াম্মুম', 'Tayammum'),
    short: t('পানি না পেলে বা ক্ষতি হলে', 'When water is missing or harmful'),
    steps: [
      { title: t('নিয়ত', 'Intention'), body: t('পবিত্র হওয়ার নিয়ত করে বিসমিল্লাহ বলুন।', 'Intend to become pure and say Bismillah.'), phrases: ['bismillah'] },
      { title: t('মাটিতে হাত রাখা', 'Touch clean earth'), body: t('পবিত্র মাটি বা মাটিজাতীয় জিনিসে দুই হাতের তালু হালকা চাপুন, তারপর বাড়তি ধুলা ঝেড়ে ফেলুন।', 'Press both palms lightly on clean earth, then blow or shake off the extra dust.'), source: t('সহীহ বুখারী ৩৩৮', 'Sahih al-Bukhari 338') },
      { title: t('মুখ ও হাত মাসেহ', 'Wipe the face and hands'), body: t('পুরো মুখ একবার মাসেহ করুন, তারপর দুই হাত মাসেহ করুন।', 'Wipe the whole face once, then wipe both hands.'), source: t('সূরা আল-মায়িদা ৫:৬; সহীহ বুখারী ৩৩৮', 'Quran 5:6; Sahih al-Bukhari 338') },
    ],
    notes: [
      { title: t('কখন করা যায়', 'When it is allowed'), items: [t('পানি পাওয়া না গেলে', 'When no water can be found'), t('পানি ব্যবহারে অসুখ হওয়ার বা বাড়ার ভয় থাকলে', 'When water would cause or worsen an illness')], source: t('সূরা আন-নিসা ৪:৪৩', 'Quran 4:43') },
      { title: t('মাযহাবভেদে পার্থক্য', 'Where the schools differ'), differ: true, items: [t('হানাফি ও শাফিঈ মাযহাবে মাটিতে দুইবার হাত মেরে দ্বিতীয়বার কনুইসহ হাত মাসেহ করা হয়। হাম্বলি মাযহাবে একবার হাত মেরে কবজি পর্যন্ত যথেষ্ট।', "Hanafis and Shafi'is strike the earth twice and wipe the arms to the elbows the second time. Hanbalis strike once and wipe the hands to the wrists.")] },
      { title: t('যাতে তায়াম্মুম ভাঙে', 'What ends it'), items: [t('যাতে ওযু ভাঙে, তাতে তায়াম্মুমও ভাঙে।', 'Whatever breaks wudu.'), t('পানি পাওয়া গেলে বা ব্যবহার করতে পারলে।', 'Finding water or being able to use it again.')] },
    ],
    verses: [[4, 43], [5, 6]],
  },
  {
    id: 'adhan',
    group: 'before',
    title: t('আযান ও ইকামত', 'Adhan and iqamah'),
    short: t('শব্দ, অর্থ ও জবাব', 'Words, meaning and reply'),
    steps: [],
    notes: [
      { title: t('ফজরের আযানে', 'In the adhan for Fajr'), items: [t('“হাইয়্যা আলাল ফালাহ” এর পরে দুইবার বলা হয়: আসসালাতু খাইরুম মিনান নাউম। অর্থ: ঘুমের চেয়ে নামাজ উত্তম।', "After “Hayya 'alal-falah” this is said twice: As-salatu khayrum minan-nawm. It means: prayer is better than sleep.")], source: t('সুনান আবু দাউদ ৫০০', 'Sunan Abi Dawud 500') },
      { title: t('ইকামত', 'Iqamah'), items: [t('জামাত শুরুর ঠিক আগে দেওয়া হয়। “হাইয়্যা আলাল ফালাহ” এর পরে দুইবার বলা হয়: কাদ কামাতিস সালাহ। অর্থ: নামাজ শুরু হয়ে গেছে।', "It is given just before the congregation begins. After “Hayya 'alal-falah” this is said twice: Qad qamatis-salah. It means: the prayer has begun."), t('হানাফি মাযহাবে ইকামতের বাক্য আযানের মতো দুইবার করে, অন্যদের কাছে একবার করে বলা হয়।', 'Hanafis repeat the phrases of the iqamah as in the adhan. Others say most of them once.')], source: t('সুনান আবু দাউদ ৪৯৯; সহীহ বুখারী ৬০৫', 'Sunan Abi Dawud 499; Sahih al-Bukhari 605') },
    ],
  },
  {
    id: 'salah',
    group: 'prayer',
    title: t('নামাজ পড়ার নিয়ম', 'How to pray'),
    short: t('দুই রাকাত নামাজ, ধাপে ধাপে', "Two rak'ahs, step by step"),
    steps: [
      { title: t('প্রস্তুতি', 'Get ready'), body: t('ওযু করুন। শরীর, কাপড় ও জায়গা যেন পবিত্র থাকে। শালীন পোশাক পরুন, ওয়াক্ত হয়েছে কি না দেখুন এবং কিবলার দিকে মুখ করুন।', 'Make wudu. Your body, clothes and place should be clean. Dress modestly, check that the time has begun and face the qibla.'), source: t('সূরা আল-বাকারা ২:১৪৪; সূরা আন-নিসা ৪:১০৩; সহীহ মুসলিম ২২৪', 'Quran 2:144, 4:103; Sahih Muslim 224') },
      { title: t('দাঁড়ানো ও নিয়ত', 'Stand and intend'), body: t('সোজা হয়ে দাঁড়ান। কোন নামাজ পড়ছেন তা মনে মনে ঠিক করুন। মুখে বলা জরুরি নয়।', 'Stand upright. Know in your heart which prayer you are about to pray. You do not have to say it aloud.'), posture: 'stand', source: t('সহীহ বুখারী ১', 'Sahih al-Bukhari 1') },
      { title: t('তাকবীরে তাহরীমা', 'Opening takbir'), body: t('দুই হাত কাঁধ বা কান বরাবর তুলে “আল্লাহু আকবার” বলুন। এতে নামাজ শুরু হয়।', 'Raise both hands to the shoulders or ears and say Allahu akbar. The prayer has begun.'), posture: 'takbir', phrases: ['takbir'], source: t('সহীহ বুখারী ৭৩৫; সহীহ মুসলিম ৩৯১', 'Sahih al-Bukhari 735; Sahih Muslim 391') },
      { title: t('হাত বাঁধা ও সানা', 'Fold the hands and open'), body: t('বাম হাতের ওপর ডান হাত রেখে সিজদার জায়গায় তাকান এবং সানা পড়ুন।', 'Place the right hand over the left, look at the place of prostration and recite the opening dua.'), posture: 'stand', phrases: ['sana'], source: t('সহীহ বুখারী ৭৪০', 'Sahih al-Bukhari 740') },
      { title: t('সূরা আল-ফাতিহা', 'Surah Al-Fatihah'), body: t('আঊযু বিল্লাহ ও বিসমিল্লাহর পর সূরা আল-ফাতিহা পড়ুন, শেষে “আমীন” বলুন।', "Say A'udhu billah and Bismillah, recite Surah Al-Fatihah and end with Amin."), posture: 'stand', phrases: ['refuge'], fatihah: true, source: t('সহীহ বুখারী ৭৫৬, ৭৮০', 'Sahih al-Bukhari 756, 780') },
      { title: t('আরেকটি সূরা', 'Another surah'), body: t('প্রথম দুই রাকাতে ফাতিহার পর যেকোনো সূরা বা কয়েকটি আয়াত পড়ুন।', "In the first two rak'ahs, recite any other surah or some verses after Al-Fatihah."), posture: 'stand', source: t('সহীহ বুখারী ৭৭৬', 'Sahih al-Bukhari 776') },
      { title: t('রুকু', 'Bow'), body: t('“আল্লাহু আকবার” বলে ঝুঁকে দুই হাত হাঁটুতে রাখুন। পিঠ সোজা রাখুন এবং স্থির হয়ে অন্তত তিনবার পড়ুন।', 'Say Allahu akbar and bow with your hands on your knees. Keep your back straight, stay still and say this at least three times.'), posture: 'bow', phrases: ['ruku'], source: t('সহীহ বুখারী ৭৫৭, ৮২৮', 'Sahih al-Bukhari 757, 828') },
      { title: t('রুকু থেকে ওঠা', 'Rise from bowing'), body: t('উঠতে উঠতে প্রথমটি পড়ুন, সোজা হয়ে দাঁড়িয়ে দ্বিতীয়টি। ইমামের পেছনে শুধু দ্বিতীয়টি পড়ুন।', 'Say the first line as you rise and the second once you stand straight. Behind an imam, say only the second.'), posture: 'stand', phrases: ['rising', 'praise'], source: t('সহীহ বুখারী ৭৩৫, ৬৮৯', 'Sahih al-Bukhari 735, 689') },
      { title: t('সিজদা', 'Prostrate'), body: t('“আল্লাহু আকবার” বলে সিজদায় যান। কপাল ও নাক, দুই হাতের তালু, দুই হাঁটু ও দুই পায়ের আঙুল মাটিতে থাকবে। কনুই মাটিতে বিছাবেন না। অন্তত তিনবার পড়ুন।', 'Say Allahu akbar and go down. The forehead and nose, both palms, both knees and the toes of both feet touch the ground. Do not lay your forearms flat. Say this at least three times.'), posture: 'prostrate', phrases: ['sujud'], source: t('সহীহ বুখারী ৮১২, ৮২২', 'Sahih al-Bukhari 812, 822') },
      { title: t('দুই সিজদার মাঝে বসা', 'Sit between the two'), body: t('“আল্লাহু আকবার” বলে উঠে স্থির হয়ে বসুন।', 'Say Allahu akbar, sit up and stay still for a moment.'), posture: 'sit', phrases: ['between'], source: t('সহীহ বুখারী ৭৫৭', 'Sahih al-Bukhari 757') },
      { title: t('দ্বিতীয় সিজদা ও দ্বিতীয় রাকাত', "Second prostration and second rak'ah"), body: t('আগের মতো আরেকটি সিজদা করুন। এতে এক রাকাত পূর্ণ হলো। “আল্লাহু আকবার” বলে দাঁড়িয়ে ফাতিহা থেকে একইভাবে দ্বিতীয় রাকাত পড়ুন।', "Prostrate again in the same way. That completes one rak'ah. Say Allahu akbar, stand and pray the second rak'ah in the same way, starting from Al-Fatihah."), posture: 'prostrate', phrases: ['sujud'], source: t('সহীহ বুখারী ৭৫৭', 'Sahih al-Bukhari 757') },
      { title: t('তাশাহহুদ', 'Tashahhud'), body: t('দ্বিতীয় রাকাতের দুই সিজদার পর বসে তাশাহহুদ পড়ুন। শাহাদাতের সময় ডান হাতের তর্জনী দিয়ে ইশারা করা হয়।', "After both prostrations of the second rak'ah, sit and recite the tashahhud. The right index finger is pointed at the testimony."), posture: 'sit', phrases: ['tashahhud'], source: t('সহীহ বুখারী ৮৩১', 'Sahih al-Bukhari 831') },
      { title: t('দরূদ ও দোয়া', 'Durood and dua'), body: t('শেষ বৈঠকে তাশাহহুদের পর দরূদ ও একটি দোয়া পড়ুন।', 'In the last sitting, follow the tashahhud with the durood and a dua.'), posture: 'sit', phrases: ['durood', 'closing'], source: t('সহীহ বুখারী ৩৩৭০, ৮৩৪', 'Sahih al-Bukhari 3370, 834') },
      { title: t('সালাম', 'Salam'), body: t('ডানে মুখ ফিরিয়ে সালাম দিন, তারপর বামে। এতে নামাজ শেষ।', 'Turn your face to the right and give salam, then to the left. The prayer is complete.'), posture: 'salam', phrases: ['salam'], source: t('সহীহ মুসলিম ৫৮২', 'Sahih Muslim 582') },
      { title: t('নামাজের পরের যিকির', 'Dhikr after prayer'), body: t('ইস্তিগফার করুন, তারপর সুবহানাল্লাহ, আলহামদুলিল্লাহ ও আল্লাহু আকবার ৩৩ বার করে পড়ুন।', 'Ask forgiveness, then say Subhanallah, Alhamdulillah and Allahu akbar 33 times each.'), duas: [{ key: 'h:66', title: t('ইস্তিগফার ও দোয়া', 'Istighfar and dua') }, { key: 'h:69', title: t('তাসবীহ ৩৩ বার', 'Tasbih, 33 times') }], source: t('সহীহ মুসলিম ৫৯৭', 'Sahih Muslim 597') },
    ],
    notes: [
      { title: t('তিন ও চার রাকাত হলে', "For three or four rak'ahs"), items: [t('দ্বিতীয় রাকাতে শুধু তাশাহহুদ পড়ে “আল্লাহু আকবার” বলে উঠে দাঁড়ান।', "In the second rak'ah recite only the tashahhud, then stand up with Allahu akbar."), t('ফরজ নামাজের তৃতীয় ও চতুর্থ রাকাতে শুধু সূরা আল-ফাতিহা পড়ুন।', "In the third and fourth rak'ahs of an obligatory prayer recite only Al-Fatihah."), t('শেষ রাকাতে তাশাহহুদ, দরূদ, দোয়া ও সালাম।', "In the last rak'ah recite the tashahhud, durood and dua, then give salam.")], source: t('সহীহ বুখারী ৭৭৬', 'Sahih al-Bukhari 776') },
      { title: t('ধীরে ও স্থির হয়ে পড়ুন', 'Take your time'), items: [t('এক ব্যক্তি তাড়াহুড়া করে নামাজ পড়লে নবীজি ﷺ তাকে আবার পড়তে বলেন এবং প্রতিটি অবস্থায় স্থির হতে শেখান।', 'When a man rushed his prayer, the Prophet ﷺ told him to pray again and taught him to be still in every position.')], source: t('সহীহ বুখারী ৭৫৭', 'Sahih al-Bukhari 757') },
      { title: t('যাতে নামাজ ভাঙে', 'What breaks the prayer'), items: [t('ওযু ভেঙে যাওয়া', 'Losing wudu'), t('ইচ্ছা করে কথা বলা', 'Talking on purpose'), t('খাওয়া বা পান করা', 'Eating or drinking'), t('কিবলা থেকে বুক ঘুরিয়ে ফেলা', 'Turning the chest away from the qibla'), t('কোনো রুকন বাদ দেওয়া, যেমন রুকু বা সিজদা', 'Leaving out an essential part, such as bowing or prostration')], source: t('সহীহ বুখারী ১৩৫, ১২০০', 'Sahih al-Bukhari 135, 1200') },
      {
        title: t('মাযহাবভেদে পার্থক্য', 'Where the schools differ'),
        differ: true,
        items: [
          t('হাত রাখা: হানাফিরা নাভির নিচে, শাফিঈরা বুকের নিচে রাখেন। কেউ কেউ বুকের ওপর রাখেন।', "Hands: Hanafis place them below the navel, Shafi'is below the chest, and some on the chest."),
          t('রুকুর আগে ও পরে হাত তোলা: শাফিঈ ও হাম্বলি মাযহাবে তোলা হয়, হানাফি মাযহাবে শুধু শুরুতে।', "Raising the hands around bowing: Shafi'is and Hanbalis do so, Hanafis raise them only at the start."),
          t('ইমামের পেছনে ফাতিহা: শাফিঈ মাযহাবে পড়তে হয়, হানাফি মাযহাবে চুপ থেকে শোনা হয়।', "Al-Fatihah behind an imam: Shafi'is recite it, Hanafis stay silent."),
          t('আমীন: কেউ জোরে, কেউ আস্তে বলেন।', 'Amin: some say it aloud and some quietly.'),
          t('নারীদের ভঙ্গি: হানাফি মাযহাবে নারীরা রুকু ও সিজদায় শরীর গুটিয়ে রাখেন। অন্য অনেকে একই নিয়ম বলেন।', 'Women: in the Hanafi school they keep the body closer together when bowing and prostrating. Many others teach the same form for all.'),
        ],
      },
    ],
    verses: [[2, 238], [4, 103]],
    links: [{ href: '/qibla', title: t('কিবলার দিক', 'Qibla direction') }, { href: '/prayer', title: t('আজকের নামাজের সময়', "Today's prayer times") }],
  },
  {
    id: 'rakats',
    group: 'prayer',
    title: t('কোন নামাজ কত রাকাত', "How many rak'ahs"),
    short: t('ফরজ, সুন্নত ও বিতর', 'Obligatory, sunnah and witr'),
    steps: [],
    notes: [
      { title: t('বারো রাকাত সুন্নত', "Twelve sunnah rak'ahs"), items: [t('যে দিনে-রাতে বারো রাকাত সুন্নত পড়ে, তার জন্য জান্নাতে একটি ঘর তৈরি হয়: যোহরের আগে ৪, পরে ২, মাগরিবের পরে ২, এশার পরে ২ ও ফজরের আগে ২।', 'A house in Paradise is built for whoever prays twelve in a day and night: 4 before Dhuhr and 2 after, 2 after Maghrib, 2 after Isha and 2 before Fajr.')], source: t('হাদীসের ভাবার্থ। জামে তিরমিযী ৪১৫', "Meaning of the hadith. Jami' at-Tirmidhi 415") },
      { title: t('মাযহাবভেদে পার্থক্য', 'Where the schools differ'), differ: true, items: [t('বিতর হানাফি মাযহাবে ওয়াজিব ও তিন রাকাত। অন্য মাযহাবে সুন্নত এবং এক রাকাতও পড়া যায়।', "Witr is wajib and three rak'ahs for Hanafis. Others call it sunnah and allow one rak'ah."), t('অনেকে আসর ও এশার আগেও চার রাকাত নফল পড়েন। তা এই তালিকায় নেই।', "Many also pray four extra rak'ahs before Asr and Isha. They are not in this table."), t('জুমার আগের চার রাকাত হানাফি মাযহাবের নিয়মে দেওয়া।', "The four rak'ahs before Jumu'ah follow the Hanafi school.")] },
    ],
  },
  {
    id: 'witr',
    group: 'prayer',
    title: t('বিতর নামাজ', 'Witr'),
    short: t('রাতের শেষ নামাজ', 'The last prayer of the night'),
    steps: [
      { title: t('সময়', 'When'), body: t('এশার পর থেকে ফজরের আগ পর্যন্ত। রাতের শেষ নামাজ হিসেবে বিতর পড়ুন।', 'Any time after Isha and before Fajr. Make it your last prayer of the night.'), source: t('সহীহ বুখারী ৯৯৮', 'Sahih al-Bukhari 998') },
      { title: t('তিন রাকাত পড়া', "Three rak'ahs"), body: t('হানাফি নিয়মে মাগরিবের মতো তিন রাকাত পড়ুন, তবে তৃতীয় রাকাতেও ফাতিহার পর আরেকটি সূরা পড়ুন।', "In the Hanafi way, pray three rak'ahs like Maghrib, but recite another surah after Al-Fatihah in the third as well."), posture: 'stand' },
      { title: t('দোয়া কুনূত', 'Dua Qunut'), body: t('হানাফি নিয়মে তৃতীয় রাকাতে সূরার পর “আল্লাহু আকবার” বলে হাত তুলে আবার বাঁধুন, দোয়া কুনূত পড়ুন, তারপর রুকু করুন।', "In the Hanafi way, after the surah in the third rak'ah say Allahu akbar, raise and fold the hands again, recite the qunut and then bow."), posture: 'takbir', duas: [{ key: 'h:118', title: t('দোয়া কুনূত', 'Dua Qunut') }, { key: 'h:116', title: t('আরেকটি দোয়া কুনূত', 'Another Qunut dua') }], source: t('সুনান আবু দাউদ ১৪২৫', 'Sunan Abi Dawud 1425') },
    ],
    notes: [{ title: t('মাযহাবভেদে পার্থক্য', 'Where the schools differ'), differ: true, items: [t('অন্য মাযহাবে দুই রাকাতের পর সালাম দিয়ে এক রাকাত আলাদা পড়া যায়।', "In other schools you may give salam after two rak'ahs and pray one separately."), t('কুনূত কেউ রুকুর আগে, কেউ রুকুর পরে পড়েন।', 'Some recite the qunut before bowing and some after.')], source: t('সহীহ বুখারী ৯৯০', 'Sahih al-Bukhari 990') }],
  },
  {
    id: 'jamaah',
    group: 'prayer',
    title: t('জামাতে নামাজ', 'Praying in congregation'),
    short: t('ইমামের পেছনে ও দেরিতে এলে', 'Behind an imam, or joining late'),
    steps: [
      { title: t('শান্তভাবে যান', 'Walk calmly'), body: t('নামাজ শুরু হয়ে গেলেও দৌড়াবেন না। যতটুকু পান পড়ুন, যা ছুটেছে তা পরে পূর্ণ করুন।', 'Do not run, even if the prayer has begun. Pray what you catch and complete what you missed.'), source: t('সহীহ বুখারী ৯০৮', 'Sahih al-Bukhari 908') },
      { title: t('ইমামকে অনুসরণ', 'Follow the imam'), body: t('ইমামের আগে রুকু বা সিজদায় যাবেন না। তিনি যাওয়ার পর যান।', 'Do not bow or prostrate before the imam. Move after he does.'), source: t('সহীহ বুখারী ৬৮৯', 'Sahih al-Bukhari 689') },
      { title: t('দেরিতে এলে', 'If you arrive late'), body: t('দাঁড়িয়ে তাকবীর বলে ইমাম যে অবস্থায় আছেন তাতে যোগ দিন। বেশির ভাগ আলেমের মতে রুকু পেলে সেই রাকাত পাওয়া হয়।', "Say the opening takbir standing, then join the imam in whatever position he is in. Most scholars hold that if you catch the bowing, you have caught that rak'ah."), posture: 'bow' },
      { title: t('ছুটে যাওয়া রাকাত', "Rak'ahs you missed"), body: t('ইমাম দুই দিকে সালাম দেওয়ার পর সালাম না দিয়ে উঠে দাঁড়ান এবং বাকি রাকাত নিজে পূর্ণ করুন।', "After the imam's salam, stand up without giving salam and complete the rest on your own."), source: t('সহীহ মুসলিম ৬০২', 'Sahih Muslim 602') },
    ],
    notes: [{ title: t('ফজিলত', 'Its reward'), items: [t('জামাতে নামাজ একা পড়ার চেয়ে সাতাশ গুণ বেশি মর্যাদার।', 'Prayer in congregation is twenty-seven times better than praying alone.')], source: t('হাদীসের ভাবার্থ। সহীহ বুখারী ৬৪৫', 'Meaning of the hadith. Sahih al-Bukhari 645') }],
    links: [{ href: '/mosques', title: t('কাছের মসজিদ খুঁজুন', 'Find a mosque nearby') }],
  },
  {
    id: 'jumuah',
    group: 'special',
    title: t('জুমার নামাজ', "Jumu'ah"),
    short: t('শুক্রবারের প্রস্তুতি ও নিয়ম', 'Getting ready and praying on Friday'),
    steps: [
      { title: t('গোসল ও প্রস্তুতি', 'Bathe and get ready'), body: t('গোসল করুন, পরিষ্কার পোশাক পরুন এবং আগে আগে মসজিদে যান।', 'Take a bath, wear clean clothes and go early.'), source: t('সহীহ বুখারী ৮৭৭', 'Sahih al-Bukhari 877') },
      { title: t('দুই রাকাত পড়ে বসা', "Pray two rak'ahs"), body: t('মসজিদে ঢুকে বসার আগে দুই রাকাত পড়ুন। খুতবা চলার সময় এসে এটি পড়া নিয়ে মতভেদ আছে।', "Pray two rak'ahs before you sit. Scholars differ on doing so while the khutbah is under way."), source: t('সহীহ মুসলিম ৮৭৫', 'Sahih Muslim 875') },
      { title: t('চুপ থেকে খুতবা শোনা', 'Listen to the khutbah'), body: t('খুতবার সময় কথা বলবেন না, অন্যকে চুপ করতেও বলবেন না।', 'Do not talk during the khutbah, not even to tell someone else to be quiet.'), source: t('সহীহ বুখারী ৯৩৪; সহীহ মুসলিম ৮৫৭', 'Sahih al-Bukhari 934; Sahih Muslim 857') },
      { title: t('দুই রাকাত ফরজ', "Two obligatory rak'ahs"), body: t('ইমামের পেছনে দুই রাকাত পড়ুন। এটি যোহরের বদলে।', "Pray two rak'ahs behind the imam. They take the place of Dhuhr."), posture: 'stand' },
      { title: t('পরের সুন্নত', 'Sunnah afterwards'), body: t('জুমার পর চার রাকাত সুন্নত পড়ুন। কেউ ঘরে গিয়ে দুই রাকাত পড়েন।', "Pray four rak'ahs of sunnah afterwards. Some pray two at home."), source: t('সহীহ মুসলিম ৮৮১; সহীহ বুখারী ৯৩৭', 'Sahih Muslim 881; Sahih al-Bukhari 937') },
    ],
    notes: [{ title: t('মনে রাখুন', 'Good to know'), items: [t('নারী, শিশু ও অসুস্থ ব্যক্তির ওপর জুমা ফরজ নয়। তাঁরা পড়লে আদায় হয়ে যায়।', "Jumu'ah is not obligatory for women, children or the sick. If they attend, it counts."), t('জুমা ছুটে গেলে চার রাকাত যোহর পড়ুন।', "If you miss Jumu'ah, pray four rak'ahs of Dhuhr.")], source: t('সুনান আবু দাউদ ১০৬৭', 'Sunan Abi Dawud 1067') }],
    verses: [[62, 9]],
  },
  {
    id: 'travel',
    group: 'special',
    title: t('সফরের নামাজ', 'Prayer on a journey'),
    short: t('কসর ও জমা', 'Shortening and combining'),
    steps: [
      { title: t('চার রাকাত দুই হয়', 'Four becomes two'), body: t('সফরে যোহর, আসর ও এশার ফরজ দুই রাকাত পড়ুন। ফজর ও মাগরিব আগের মতোই থাকে।', "On a journey, pray two rak'ahs for Dhuhr, Asr and Isha. Fajr and Maghrib stay the same."), source: t('সূরা আন-নিসা ৪:১০১; সহীহ বুখারী ১১০২; সহীহ মুসলিম ৬৮৬', 'Quran 4:101; Sahih al-Bukhari 1102; Sahih Muslim 686') },
      { title: t('স্থানীয় ইমামের পেছনে', 'Behind a local imam'), body: t('ইমাম মুসাফির না হলে তাঁর সঙ্গে পুরো চার রাকাত পড়ুন।', "If the imam is not travelling, pray the full four rak'ahs with him.") },
    ],
    notes: [{ title: t('মাযহাবভেদে পার্থক্য', 'Where the schools differ'), differ: true, items: [t('দূরত্ব: সাধারণত নিজের এলাকা থেকে প্রায় ৮০ কিলোমিটার বা তার বেশি। হিসাবে সামান্য পার্থক্য আছে।', 'Distance: usually about 80 km or more from home. The exact figure varies a little.'), t('কত দিন: হানাফি মাযহাবে এক জায়গায় ১৫ দিনের কম থাকার নিয়ত থাকলে কসর। অন্য অনেকের কাছে ৪ দিনের কম।', 'Length of stay: Hanafis shorten if they plan to stay under 15 days in one place. For many others it is under 4 days.'), t('দুই ওয়াক্ত একত্রে পড়া: অনেক মাযহাবে সফরে যোহর-আসর ও মাগরিব-এশা একত্রে পড়া যায়। হানাফি মাযহাবে তা শুধু হজের সময়।', 'Combining: many schools allow Dhuhr with Asr, and Maghrib with Isha, on a journey. Hanafis do so only during Hajj.')], source: t('সহীহ বুখারী ১১০৭', 'Sahih al-Bukhari 1107') }],
    verses: [[4, 101]],
  },
  {
    id: 'sick',
    group: 'special',
    title: t('অসুস্থ অবস্থায় নামাজ', 'Prayer when ill'),
    short: t('বসে, শুয়ে বা ইশারায়', 'Sitting, lying down or by gesture'),
    steps: [
      { title: t('দাঁড়াতে না পারলে বসে', 'If you cannot stand, sit'), body: t('মেঝেতে বা চেয়ারে বসে পড়ুন। পারলে রুকু ও সিজদা স্বাভাবিকভাবে করুন।', 'Sit on the floor or a chair. Bow and prostrate normally if you can.'), posture: 'sit', source: t('সহীহ বুখারী ১১১৭', 'Sahih al-Bukhari 1117') },
      { title: t('বসতে না পারলে শুয়ে', 'If you cannot sit, lie down'), body: t('কাত হয়ে কিবলামুখী হয়ে পড়ুন।', 'Lie on your side facing the qibla.'), source: t('সহীহ বুখারী ১১১৭', 'Sahih al-Bukhari 1117') },
      { title: t('মাথার ইশারায়', 'Use your head'), body: t('রুকু-সিজদা করতে না পারলে মাথা ঝুঁকিয়ে ইশারা করুন। সিজদার ইশারা রুকুর চেয়ে একটু নিচু হবে।', 'If you cannot bow or prostrate, lower your head instead. Lower it a little more for prostration than for bowing.') },
    ],
    notes: [{ title: t('ওযু করতে না পারলে', 'If you cannot make wudu'), items: [t('পানি ক্ষতি করলে তায়াম্মুম করুন।', 'If water would harm you, make tayammum.')], source: t('সূরা আন-নিসা ৪:৪৩', 'Quran 4:43') }],
    links: [{ href: '/prayer-guide/tayammum', title: t('তায়াম্মুমের নিয়ম', 'How to make tayammum') }],
  },
  {
    id: 'sahw',
    group: 'special',
    title: t('সাহু সিজদা', 'Prostration for forgetfulness'),
    short: t('নামাজে ভুল হলে', 'When you make a mistake in prayer'),
    steps: [
      { title: t('রাকাত নিয়ে সন্দেহ হলে', "If you doubt the number of rak'ahs"), body: t('যেটুকু নিশ্চিত, সেটুকু ধরুন। তিন না চার মনে না থাকলে তিন ধরে আরেক রাকাত পড়ুন।', "Go by what you are sure of. If you cannot remember whether it was three or four, count three and pray one more."), source: t('সহীহ মুসলিম ৫৭১', 'Sahih Muslim 571') },
      { title: t('দুটি সিজদা দিন', 'Make two prostrations'), body: t('শেষ বৈঠকে দুটি বাড়তি সিজদা দিয়ে সালাম ফিরিয়ে নামাজ শেষ করুন।', 'In the last sitting make two extra prostrations and end with salam.'), posture: 'prostrate', phrases: ['sujud'], source: t('সহীহ মুসলিম ৫৭১; সহীহ বুখারী ১২২৯', 'Sahih Muslim 571; Sahih al-Bukhari 1229') },
    ],
    notes: [
      { title: t('কখন দিতে হয়', 'When it is needed'), items: [t('ভুলে ওয়াজিব বাদ গেলে, যেমন প্রথম বৈঠক', 'When you forget a required act, such as the first sitting'), t('ভুলে বাড়তি কিছু করলে, যেমন একটি বেশি রুকু', 'When you add something by mistake, such as an extra bow'), t('রাকাতের সংখ্যা নিয়ে সন্দেহ হলে', "When you doubt the number of rak'ahs")] },
      { title: t('মাযহাবভেদে পার্থক্য', 'Where the schools differ'), differ: true, items: [t('হানাফি নিয়মে তাশাহহুদের পর ডানে এক সালাম দিয়ে দুই সিজদা, তারপর আবার তাশাহহুদ, দরূদ, দোয়া ও সালাম। শাফিঈ মাযহাবে সালামের আগে।', "Hanafis give one salam to the right after the tashahhud, make the two prostrations, then recite the tashahhud, durood and dua again and give salam. Shafi'is prostrate before the salam.")] },
    ],
  },
  {
    id: 'missed',
    group: 'special',
    title: t('কাযা নামাজ', 'Missed prayers'),
    short: t('সময়মতো পড়তে না পারলে', 'When you could not pray on time'),
    steps: [
      { title: t('মনে পড়লেই পড়ুন', 'Pray when you remember'), body: t('ঘুমিয়ে গেলে বা ভুলে গেলে মনে পড়ার সঙ্গে সঙ্গে নামাজটি পড়ুন।', 'If you slept through a prayer or forgot it, pray it as soon as you remember.'), source: t('সহীহ বুখারী ৫৯৭', 'Sahih al-Bukhari 597') },
      { title: t('একই নিয়মে পড়া', 'Pray it the same way'), body: t('যত রাকাত ফরজ ছুটেছে, তত রাকাতই পড়ুন। হানাফি মাযহাবে বিতরেরও কাযা আছে।', "Pray the same number of obligatory rak'ahs that you missed. Hanafis also make up witr.") },
    ],
    notes: [],
    links: [{ href: '/qaza', title: t('কাযার হিসাব রাখুন', 'Keep count of missed prayers') }],
  },
  {
    id: 'janazah',
    group: 'special',
    title: t('জানাযার নামাজ', 'Funeral prayer'),
    short: t('দাঁড়িয়ে চার তাকবীরে', 'Four takbirs, standing'),
    steps: [
      { title: t('প্রথম তাকবীর', 'First takbir'), body: t('হাত তুলে “আল্লাহু আকবার” বলে হাত বাঁধুন। হানাফি নিয়মে সানা, অন্যদের কাছে সূরা আল-ফাতিহা পড়া হয়।', 'Raise the hands, say Allahu akbar and fold them. Hanafis recite the opening dua, others recite Al-Fatihah.'), posture: 'takbir', phrases: ['takbir', 'sana'], source: t('সহীহ বুখারী ১২৪৫, ১৩৩৫', 'Sahih al-Bukhari 1245, 1335') },
      { title: t('দ্বিতীয় তাকবীর', 'Second takbir'), body: t('“আল্লাহু আকবার” বলে দরূদ পড়ুন।', 'Say Allahu akbar and recite the durood.'), posture: 'stand', phrases: ['durood'] },
      { title: t('তৃতীয় তাকবীর', 'Third takbir'), body: t('“আল্লাহু আকবার” বলে মৃত ব্যক্তির জন্য দোয়া পড়ুন।', 'Say Allahu akbar and make dua for the person who has died.'), posture: 'stand', duas: [{ key: 'h:157', title: t('জানাযার দোয়া', 'Funeral dua') }, { key: 'h:156', title: t('আরেকটি দোয়া', 'Another dua') }, { key: 'h:160', title: t('শিশুর জানাযায়', 'For a child') }], source: t('সুনান আবু দাউদ ৩২০১; সহীহ মুসলিম ৯৬৩', 'Sunan Abi Dawud 3201; Sahih Muslim 963') },
      { title: t('চতুর্থ তাকবীর ও সালাম', 'Fourth takbir and salam'), body: t('“আল্লাহু আকবার” বলে সালাম দিন।', 'Say Allahu akbar and give salam.'), posture: 'stand', phrases: ['salam'], source: t('সহীহ মুসলিম ৯৫১', 'Sahih Muslim 951') },
    ],
    notes: [{ title: t('মনে রাখুন', 'Good to know'), items: [t('এই নামাজে রুকু ও সিজদা নেই।', 'There is no bowing or prostration in this prayer.'), t('এটি ফরজে কিফায়া। কিছু মানুষ পড়লে সবার পক্ষ থেকে আদায় হয়।', 'It is a shared duty. When some people pray it, the duty is met for everyone.')] }],
  },
];

export const getTopic = (id: string | undefined) => TOPICS.find((x) => x.id === id);

/** Sunnah before, obligatory, sunnah after, witr. */
export const RAKATS: { prayer: PrayerName | 'jumuah'; before: number; fard: number; after: number; witr?: number }[] = [
  { prayer: 'fajr', before: 2, fard: 2, after: 0 },
  { prayer: 'dhuhr', before: 4, fard: 4, after: 2 },
  { prayer: 'asr', before: 0, fard: 4, after: 0 },
  { prayer: 'maghrib', before: 0, fard: 3, after: 2 },
  { prayer: 'isha', before: 0, fard: 4, after: 2, witr: 3 },
  { prayer: 'jumuah', before: 4, fard: 2, after: 4 },
];
