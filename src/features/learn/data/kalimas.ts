import type { Language } from '@/features/settings/slice';

export interface Kalima {
  id: number;
  ar: string;
  name: Record<Language, string>;
  say: Record<Language, string>;
  meaning: Record<Language, string>;
  /** How closely the wording follows the Quran and hadith. */
  basis: Record<Language, string>;
  /** Bundled dua with the nearest hadith wording. */
  related?: string;
}

/** The wording taught in South Asia. Each Arabic text was compared with at least two published copies. */
export const KALIMAS: Kalima[] = [
  {
    id: 1,
    ar: 'لَا إِلٰهَ إِلَّا اللّٰهُ مُحَمَّدٌ رَسُولُ اللّٰهِ',
    name: { bn: 'কালেমা তাইয়্যেবা', en: 'Kalima Tayyibah' },
    say: { bn: 'লা ইলাহা ইল্লাল্লাহু মুহাম্মাদুর রাসূলুল্লাহ।', en: 'La ilaha illallahu Muhammadur Rasulullah.' },
    meaning: { bn: 'আল্লাহ ছাড়া কোনো উপাস্য নেই, মুহাম্মাদ ﷺ আল্লাহর রাসূল।', en: 'There is no god but Allah. Muhammad ﷺ is the Messenger of Allah.' },
    basis: { bn: 'দুই অংশই কুরআনে আছে: সূরা আস-সাফফাত ৩৭:৩৫ ও সূরা আল-ফাতহ ৪৮:২৯।', en: 'Both halves are in the Quran: 37:35 and 48:29.' },
  },
  {
    id: 2,
    ar: 'أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    name: { bn: 'কালেমা শাহাদাত', en: 'Kalima Shahadah' },
    say: {
      bn: 'আশহাদু আল্লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারীকা লাহু, ওয়া আশহাদু আন্না মুহাম্মাদান আবদুহু ওয়া রাসূলুহু।',
      en: "Ash-hadu alla ilaha illallahu wahdahu la sharika lahu, wa ash-hadu anna Muhammadan 'abduhu wa rasuluhu.",
    },
    meaning: {
      bn: 'আমি সাক্ষ্য দিচ্ছি, আল্লাহ ছাড়া কোনো উপাস্য নেই, তিনি এক, তাঁর কোনো শরীক নেই। আমি আরও সাক্ষ্য দিচ্ছি, মুহাম্মাদ ﷺ তাঁর বান্দা ও রাসূল।',
      en: 'I bear witness that there is no god but Allah, alone, without any partner, and I bear witness that Muhammad ﷺ is His servant and Messenger.',
    },
    basis: { bn: 'ওযুর পরের দোয়া হিসেবে এই শব্দেই হাদীসে এসেছে।', en: 'A hadith teaches these same words as the dua after wudu.' },
    related: 'h:13',
  },
  {
    id: 3,
    ar: 'سُبْحَانَ اللّٰهِ وَالْحَمْدُ لِلّٰهِ وَلَا إِلٰهَ إِلَّا اللّٰهُ وَاللّٰهُ أَكْبَرُ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ الْعَلِيِّ الْعَظِيمِ',
    name: { bn: 'কালেমা তামজীদ', en: 'Kalima Tamjid' },
    say: {
      bn: 'সুবহানাল্লাহি ওয়ালহামদু লিল্লাহি ওয়া লা ইলাহা ইল্লাল্লাহু ওয়াল্লাহু আকবার, ওয়া লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহিল আলিয়্যিল আযীম।',
      en: "Subhanallahi walhamdu lillahi wa la ilaha illallahu wallahu akbar, wa la hawla wa la quwwata illa billahil 'aliyyil 'azim.",
    },
    meaning: {
      bn: 'আল্লাহ পবিত্র, সকল প্রশংসা আল্লাহর, আল্লাহ ছাড়া কোনো উপাস্য নেই, আল্লাহ সবচেয়ে মহান। সর্বোচ্চ ও মহান আল্লাহর সাহায্য ছাড়া কোনো উপায় ও শক্তি নেই।',
      en: 'Glory be to Allah, all praise is for Allah, there is no god but Allah, and Allah is the greatest. There is no power and no strength except with Allah, the Most High, the Magnificent.',
    },
    basis: { bn: 'সুনান আবু দাউদ ৮৩২ নম্বর হাদীসে প্রায় একই শব্দে আছে, শেষের “আল-আলিয়্যিল আযীম” ছাড়া।', en: 'Sunan Abi Dawud 832 has almost the same words, without the closing “al-aliyyil azim”.' },
  },
  {
    id: 4,
    ar: 'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِي وَيُمِيتُ وَهُوَ حَيٌّ لَا يَمُوتُ أَبَدًا أَبَدًا ذُو الْجَلَالِ وَالْإِكْرَامِ بِيَدِهِ الْخَيْرُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    name: { bn: 'কালেমা তাওহীদ', en: 'Kalima Tawhid' },
    say: {
      bn: 'লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারীকা লাহু, লাহুল মুলকু ওয়া লাহুল হামদু, ইউহয়ী ওয়া ইউমীতু, ওয়া হুয়া হাইয়্যুল লা ইয়ামূতু আবাদান আবাদা, যুল জালালি ওয়াল ইকরাম, বিইয়াদিহিল খাইর, ওয়া হুয়া আলা কুল্লি শাইয়িন কাদীর।',
      en: "La ilaha illallahu wahdahu la sharika lah, lahul mulku wa lahul hamdu, yuhyi wa yumitu, wa huwa hayyul la yamutu abadan abada, dhul jalali wal ikram, biyadihil khayr, wa huwa 'ala kulli shay'in qadir.",
    },
    meaning: {
      bn: 'আল্লাহ ছাড়া কোনো উপাস্য নেই, তিনি এক, তাঁর কোনো শরীক নেই। রাজত্ব তাঁরই, প্রশংসাও তাঁরই। তিনি জীবন দেন ও মৃত্যু দেন। তিনি চিরঞ্জীব, কখনো মরবেন না। তিনি মহিমা ও সম্মানের অধিকারী। সকল কল্যাণ তাঁর হাতে এবং তিনি সবকিছুর ওপর ক্ষমতাবান।',
      en: 'There is no god but Allah, alone, without any partner. His is the dominion and His is the praise. He gives life and causes death, and He is living and never dies. He is the Possessor of majesty and honour. All good is in His hand, and He has power over all things.',
    },
    basis: { bn: 'জামে তিরমিযী ৩৪২৮ নম্বর হাদীসের কাছাকাছি। “আবাদান আবাদা, যুল জালালি ওয়াল ইকরাম” অংশটি সেখানে নেই।', en: "Close to Jami' at-Tirmidhi 3428, which does not have “abadan abada, dhul jalali wal ikram”." },
    related: 'h:209',
  },
  {
    id: 5,
    ar: 'أَسْتَغْفِرُ اللّٰهَ رَبِّي مِنْ كُلِّ ذَنْبٍ أَذْنَبْتُهُ عَمْدًا أَوْ خَطَأً سِرًّا أَوْ عَلَانِيَةً وَأَتُوبُ إِلَيْهِ مِنَ الذَّنْبِ الَّذِي أَعْلَمُ وَمِنَ الذَّنْبِ الَّذِي لَا أَعْلَمُ إِنَّكَ أَنْتَ عَلَّامُ الْغُيُوبِ وَسَتَّارُ الْعُيُوبِ وَغَفَّارُ الذُّنُوبِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ الْعَلِيِّ الْعَظِيمِ',
    name: { bn: 'কালেমা ইস্তিগফার', en: 'Kalima Istighfar' },
    say: {
      bn: 'আস্তাগফিরুল্লাহা রাব্বী মিন কুল্লি যাম্বিন আযনাবতুহু আমদান আও খাতাআন সিররান আও আলানিয়াতান, ওয়া আতূবু ইলাইহি মিনায যাম্বিল্লাযী আলামু ওয়া মিনায যাম্বিল্লাযী লা আলামু, ইন্নাকা আনতা আল্লামুল গুয়ূবি ওয়া সাত্তারুল উয়ূবি ওয়া গাফফারুয যুনূবি, ওয়া লা হাওলা ওয়া লা কুওয়াতা ইল্লা বিল্লাহিল আলিয়্যিল আযীম।',
      en: "Astaghfirullaha rabbi min kulli dhambin adhnabtuhu 'amdan aw khata'an sirran aw 'alaniyatan, wa atubu ilayhi minadh-dhambil-ladhi a'lamu wa minadh-dhambil-ladhi la a'lamu, innaka anta 'allamul ghuyubi wa sattarul 'uyubi wa ghaffarudh dhunubi, wa la hawla wa la quwwata illa billahil 'aliyyil 'azim.",
    },
    meaning: {
      bn: 'আমি আমার রব আল্লাহর কাছে সব গুনাহের ক্ষমা চাই, যা জেনে বা ভুলে, গোপনে বা প্রকাশ্যে করেছি। যে গুনাহ আমি জানি এবং যা জানি না, তা থেকে তাঁর দিকে ফিরে আসি। নিশ্চয় আপনি অদৃশ্যের জ্ঞানী, দোষ গোপনকারী ও গুনাহ ক্ষমাকারী। সর্বোচ্চ ও মহান আল্লাহর সাহায্য ছাড়া কোনো উপায় ও শক্তি নেই।',
      en: 'I ask Allah, my Lord, to forgive every sin I committed, on purpose or by mistake, in secret or openly. I turn to Him from the sins I know and those I do not know. You are the Knower of the unseen, the One who covers faults and forgives sins. There is no power and no strength except with Allah, the Most High, the Magnificent.',
    },
    basis: { bn: 'এই পুরো বাক্য কোনো একটি হাদীসে নেই। অর্থ কুরআন ও হাদীসের ইস্তিগফার থেকে নেওয়া।', en: 'No single hadith has this full wording. Its meaning is drawn from the prayers for forgiveness in the Quran and hadith.' },
  },
  {
    id: 6,
    ar: 'اللّٰهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ أَنْ أُشْرِكَ بِكَ شَيْئًا وَأَنَا أَعْلَمُ بِهِ وَأَسْتَغْفِرُكَ لِمَا لَا أَعْلَمُ بِهِ تُبْتُ عَنْهُ وَتَبَرَّأْتُ مِنَ الْكُفْرِ وَالشِّرْكِ وَالْكَذِبِ وَالْغِيبَةِ وَالْبِدْعَةِ وَالنَّمِيمَةِ وَالْفَوَاحِشِ وَالْبُهْتَانِ وَالْمَعَاصِي كُلِّهَا وَأَسْلَمْتُ وَأَقُولُ لَا إِلٰهَ إِلَّا اللّٰهُ مُحَمَّدٌ رَسُولُ اللّٰهِ',
    name: { bn: 'কালেমা রদ্দে কুফর', en: 'Kalima Radd-e-Kufr' },
    say: {
      bn: 'আল্লাহুম্মা ইন্নী আঊযু বিকা মিন আন উশরিকা বিকা শাইআন ওয়া আনা আলামু বিহি, ওয়া আস্তাগফিরুকা লিমা লা আলামু বিহি, তুবতু আনহু, ওয়া তাবাররাতু মিনাল কুফরি ওয়াশ শিরকি ওয়াল কাযিবি ওয়াল গীবাতি ওয়াল বিদআতি ওয়ান নামীমাতি ওয়াল ফাওয়াহিশি ওয়াল বুহতানি ওয়াল মাআসী কুল্লিহা, ওয়া আসলামতু ওয়া আকূলু লা ইলাহা ইল্লাল্লাহু মুহাম্মাদুর রাসূলুল্লাহ।',
      en: "Allahumma inni a'udhu bika min an ushrika bika shay'an wa ana a'lamu bihi, wa astaghfiruka lima la a'lamu bihi, tubtu 'anhu, wa tabarra'tu minal kufri wash-shirki wal-kadhibi wal-ghibati wal-bid'ati wan-namimati wal-fawahishi wal-buhtani wal-ma'asi kulliha, wa aslamtu wa aqulu la ilaha illallahu Muhammadur Rasulullah.",
    },
    meaning: {
      bn: 'হে আল্লাহ, জেনেশুনে আপনার সঙ্গে কাউকে শরীক করা থেকে আপনার আশ্রয় চাই, আর যা না জেনে করেছি তার জন্য ক্ষমা চাই। আমি তা থেকে তওবা করলাম এবং কুফর, শিরক, মিথ্যা, গীবত, বিদআত, চোগলখোরি, অশ্লীলতা, অপবাদ ও সব গুনাহ থেকে সম্পর্ক ছিন্ন করলাম। আমি আত্মসমর্পণ করলাম এবং বলছি, আল্লাহ ছাড়া কোনো উপাস্য নেই, মুহাম্মাদ ﷺ আল্লাহর রাসূল।',
      en: 'O Allah, I seek refuge in You from knowingly associating anything with You, and I ask Your forgiveness for what I do not know. I repent of it and turn away from disbelief, shirk, lying, backbiting, innovation, tale-bearing, indecency, slander and every sin. I submit to You and say: there is no god but Allah, and Muhammad ﷺ is the Messenger of Allah.',
    },
    basis: { bn: 'শুরুর অংশ হাদীসের দোয়ার কাছাকাছি। বাকি অংশ শেখানোর জন্য পরে যোগ করা।', en: 'The opening is close to a dua from the hadith. The rest was added later for teaching.' },
    related: 'h:203',
  },
];
